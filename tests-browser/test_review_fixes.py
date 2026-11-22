"""Regressões achadas na revisão final. Requer `npm run build` e o servidor em http://127.0.0.1:4179/.
Rodar: python -P tests-browser/test_review_fixes.py"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4179/"
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
failures = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def novo(browser, width=1440, height=900, **kwargs):
    context = browser.new_context(viewport={"width": width, "height": height}, **kwargs)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    return context, page, errors


def scroll_to_selector(page, selector):
    page.evaluate(f"document.querySelector('{selector}').scrollIntoView()")
    page.wait_for_timeout(600)


def test_resize_fora_do_hero(browser):
    context, page, errors = novo(browser)
    page.goto(URL + "?tier=leve", wait_until="networkidle")
    page.wait_for_timeout(1500)
    scroll_to_selector(page, "#duvidas")
    page.wait_for_function("() => document.body.dataset.act === '5'", timeout=15000)
    page.set_viewport_size({"width": 1440, "height": 700})
    page.wait_for_timeout(2000)
    depois = page.evaluate("window.scrollY")
    hero = page.evaluate("document.querySelector('[data-hero]').offsetHeight")
    check("C1: redimensionar fora do hero não puxa a pessoa de volta ao hero nem ao topo", depois > hero, f"scrollY={depois} hero={hero}")
    check("C1: sem erro de página", not errors, str(errors))
    context.close()


def test_foco_no_erro(browser):
    context, page, errors = novo(browser, width=390, height=844, has_touch=True, is_mobile=True)
    page.goto(URL + "?tier=leve", wait_until="networkidle")
    page.wait_for_timeout(1200)
    scroll_to_selector(page, "#orcamento")
    page.click("form button[type=submit]")
    page.wait_for_timeout(500)
    primeiro = page.evaluate("document.activeElement && document.activeElement.id")
    check("I1: 1º envio vazio foca o nome", primeiro == "q-name", str(primeiro))
    page.fill("#q-name", "Ana")
    page.click("form button[type=submit]")
    page.wait_for_timeout(500)
    segundo = page.evaluate("document.activeElement && document.activeElement.id")
    check("I1: com o nome certo, o foco vai para o carro", segundo == "q-car", str(segundo))
    check("I1: sem erro de página", not errors, str(errors))
    context.close()


def test_contexto_perdido_no_meio(browser):
    context, page, errors = novo(browser)
    page.goto(URL + "?tier=completo", wait_until="networkidle")
    page.wait_for_selector("[data-car-scene] canvas", timeout=15000)
    page.wait_for_timeout(1500)
    page.evaluate(
        """() => { const h = document.querySelector('[data-hero]');
                   window.scrollTo(0, h.offsetTop + 0.6 * (h.offsetHeight - window.innerHeight)); }"""
    )
    page.wait_for_timeout(800)
    page.evaluate("document.querySelector('[data-car-scene] canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true }))")
    page.wait_for_timeout(2500)
    medidas = page.evaluate("() => [Math.round(window.scrollY), Math.round(document.querySelector('#servicos').getBoundingClientRect().top)]")
    check("I2: perder o contexto no ato 4 não joga a pessoa para serviços", medidas[1] >= 0, f"scrollY={medidas[0]} topo de serviços={medidas[1]}")
    check("I2: sem erro de página", not errors, str(errors))
    context.close()

    context, page, errors = novo(browser)
    page.goto(URL + "?tier=completo", wait_until="networkidle")
    page.wait_for_selector("[data-car-scene] canvas", timeout=15000)
    page.wait_for_timeout(1500)
    scroll_to_selector(page, "#orcamento")
    page.wait_for_timeout(800)
    page.evaluate("document.querySelector('[data-car-scene] canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true }))")
    page.wait_for_timeout(2500)
    visivel = page.evaluate(
        "(() => { const r = document.querySelector('#orcamento').getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; })()"
    )
    check("I2: perder o contexto em outra seção mantém a pessoa nela", visivel, str(page.evaluate("window.scrollY")))
    context.close()


def test_sem_js(browser):
    context, page, errors = novo(browser, java_script_enabled=False)
    page.goto(URL, wait_until="load")
    page.wait_for_timeout(500)
    altura = page.evaluate("document.querySelector('[data-hero]').offsetHeight / window.innerHeight")
    check("I3: sem JS o hero não ocupa 500vh", altura <= 1.3, f"{altura:.2f} telas")
    acts = page.evaluate("getComputedStyle(document.querySelector('.hero-acts')).display")
    check("I3: sem JS os botões de ato somem", acts == "none", acts)
    context.close()


with sync_playwright() as p:
    browser = p.chromium.launch(args=GL)
    test_resize_fora_do_hero(browser)
    test_foco_no_erro(browser)
    test_contexto_perdido_no_meio(browser)
    test_sem_js(browser)
    browser.close()

sys.exit(1 if failures else 0)
