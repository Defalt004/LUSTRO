"""Sequência do carro. Requer `npm run build` e o servidor em http://127.0.0.1:4179/ (reiniciado após o build).
Rodar: python -P tests-browser/test_sequence.py"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4179/?tier=completo"
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
failures = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def act(page, expected=None):
    if expected is not None:
        try:
            page.wait_for_function("(e) => document.body.dataset.act === e", arg=expected, timeout=8000)
        except Exception:
            pass
    return page.evaluate("document.body.dataset.act")


def scroll_to_progress(page, p):
    page.evaluate(
        """(p) => {
          const hero = document.querySelector('[data-hero]');
          const distance = hero.offsetHeight - hero.firstElementChild.offsetHeight;
          window.scrollTo(0, hero.offsetTop + p * distance);
        }""",
        p,
    )
    page.wait_for_timeout(500)


def run(browser, label, width, height, touch):
    context = browser.new_context(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=touch)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL, wait_until="networkidle")
    page.get_by_role("link", name="Ver transformação").click()
    page.locator(".hero-poster[data-ready]").wait_for(state="attached", timeout=30000)
    page.wait_for_function("() => document.body.dataset.act === '1'")

    check(f"{label}: começa no ato 1", act(page) == "1", act(page))
    scroll_to_progress(page, 0.7)
    check(f"{label}: 70% é o ato 4", act(page, "4") == "4", act(page))
    scroll_to_progress(page, 0.0)
    check(f"{label}: voltar a 0% é o ato 1", act(page, "1") == "1", act(page))
    scroll_to_progress(page, 1.0)
    check(f"{label}: salto direto a 100% é o ato 5", act(page, "5") == "5", act(page))

    scroll_to_progress(page, 0.4)
    before = act(page, "3")
    page.set_viewport_size({"width": height, "height": width})
    page.wait_for_timeout(700)
    check(f"{label}: girar o aparelho mantém o ato", act(page, before) == before, f"{before} -> {act(page)}")
    check(f"{label}: sem erro de página", not errors, str(errors))
    context.close()


def test_mobile_sequence(browser, context_options):
    context = browser.new_context(**context_options)
    page = context.new_page()
    requests = []
    errors = []
    page.on("request", lambda req: requests.append(req.url))
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(URL.split("?")[0], wait_until="domcontentloaded")
    check("abertura móvel: sem folhas de quadros antes de abrir a transformação",
          not any('/mobile-v2/quadros-' in url for url in requests))
    page.get_by_role("link", name="Ver transformação").click()
    selector = '[data-variant="sequencia"]'
    page.locator(f'{selector} canvas[data-frame="0"]').wait_for()
    height = page.locator(selector).evaluate("el => el.offsetHeight / innerHeight")
    check("sequência móvel: abertura com aproximadamente 2,5 telas", 2.3 < height < 2.7)
    check("sequência móvel: sem cortina de abertura", page.locator('[data-intro]').count() == 0)

    page.locator(f'{selector} .hero-acts button').nth(2).click()
    check("sequência móvel: botão abre o ato 3", act(page, "3") == "3")
    page.locator(f'{selector} .hero-acts button').last.click()
    page.locator(f'{selector} canvas[data-frame="79"]').wait_for()
    check("sequência móvel: último quadro mostra o orçamento", page.locator(f'{selector} .hero-cta').is_visible())

    page.locator(f'{selector} .hero-acts button').first.click()
    page.locator(f'{selector} canvas[data-frame="0"]').wait_for()
    check("sequência móvel: volta ao primeiro quadro", act(page, "1") == "1")
    page.locator(f'{selector} .hero-skip').click()
    page.wait_for_function("() => document.querySelector('#servicos').getBoundingClientRect().top < innerHeight")
    check("sequência móvel: abre os serviços", page.evaluate("location.hash") == "#servicos")
    check("sequência móvel: sem modelo, HDR ou cena WebGL", not any('/models/' in url or '/hdr/' in url for url in requests)
          and page.locator('[data-car-scene]').count() == 0)
    check("sequência móvel: sem erro de página", not errors, str(errors))
    context.close()


with sync_playwright() as p:
    browser = p.chromium.launch(args=ARGS)
    run(browser, "1440px", 1440, 900, False)
    run(browser, "390px toque", 390, 844, True)
    test_mobile_sequence(browser, p.devices["Pixel 7"])
    browser.close()

sys.exit(1 if failures else 0)
