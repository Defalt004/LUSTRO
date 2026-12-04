"""Níveis por aparelho e hero estático. Requer `npm run build` e o servidor em http://127.0.0.1:4179/ (reiniciado após o build).
Rodar: python -P tests-browser/test_hero_static.py"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4179/"
GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
NO_GL = ["--disable-gpu", "--disable-webgl", "--disable-3d-apis", "--disable-software-rasterizer"]
failures = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def estado(page):
    return page.evaluate(
        """() => ({
          canvas: document.querySelectorAll('[data-car-scene] canvas').length,
          estatico: document.querySelectorAll('[data-hero-static]').length,
          figuras: document.querySelectorAll('[data-hero-static] img').length,
          carregadas: [...document.querySelectorAll('[data-hero-static] img')].filter((i) => i.naturalWidth > 0).length,
          fixo: !!document.querySelector('[data-hero]'),
          h1: document.querySelectorAll('h1').length,
        })"""
    )


def novo(browser, **kwargs):
    context = browser.new_context(viewport={"width": 1440, "height": 900}, **kwargs)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    return context, page, errors


def test_movimento_reduzido(browser):
    context, page, errors = novo(browser, reduced_motion="reduce")
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1500)
    e = estado(page)
    check("reduzido: sem canvas", e["canvas"] == 0, str(e))
    check("reduzido: hero estático com 3 quadros carregados", e["estatico"] == 1 and e["figuras"] == 3 and e["carregadas"] == 3, str(e))
    check("reduzido: sem seção travada", not e["fixo"], str(e))
    check("reduzido: um h1", e["h1"] == 1, str(e))
    check("reduzido: sem erro de página", not errors, str(errors))
    context.close()


def test_sem_webgl(browser_sem_gl):
    context, page, errors = novo(browser_sem_gl)
    page.goto(URL, wait_until="networkidle")
    page.get_by_role("link", name="Ver transformação").click()
    page.wait_for_function("() => [...document.querySelectorAll('[data-hero-static] img')].filter(i => i.naturalWidth).length === 3")
    e = estado(page)
    check("sem WebGL: sem canvas", e["canvas"] == 0, str(e))
    check("sem WebGL: hero estático com 3 quadros carregados", e["estatico"] == 1 and e["carregadas"] == 3, str(e))
    check("sem WebGL: sem erro de página", not errors, str(errors))
    context.close()


def test_contexto_perdido(browser):
    context, page, errors = novo(browser)
    page.goto(URL + "?tier=completo", wait_until="networkidle")
    page.wait_for_selector("[data-car-scene] canvas", timeout=15000)
    page.wait_for_timeout(1500)
    check("contexto perdido: começa com canvas e sem hero estático", estado(page)["canvas"] >= 1 and estado(page)["estatico"] == 0)
    page.evaluate("document.querySelector('[data-car-scene] canvas').dispatchEvent(new Event('webglcontextlost', { cancelable: true }))")
    try:
        page.wait_for_function(
            "[...document.querySelectorAll('[data-hero-static] img')].filter((i) => i.naturalWidth > 0).length === 3",
            timeout=10000,
        )
    except Exception:
        pass
    e = estado(page)
    check("contexto perdido: troca para os quadros estáticos", e["estatico"] == 1 and e["carregadas"] == 3, str(e))
    check("contexto perdido: sem erro de página", not errors, str(errors))
    context.close()


def test_normal(browser):
    context, page, errors = novo(browser)
    page.goto(URL + "?tier=completo", wait_until="networkidle")
    page.wait_for_selector("[data-car-scene] canvas", timeout=15000)
    e = estado(page)
    check("normal: canvas presente e seção travada", e["canvas"] >= 1 and e["fixo"], str(e))
    check("normal: sem hero estático", e["estatico"] == 0, str(e))
    check("normal: um h1", e["h1"] == 1, str(e))
    check("normal: sem erro de página", not errors, str(errors))
    context.close()


with sync_playwright() as p:
    browser = p.chromium.launch(args=GL)
    test_movimento_reduzido(browser)
    test_contexto_perdido(browser)
    test_normal(browser)
    browser.close()
    sem_gl = p.chromium.launch(args=NO_GL)
    test_sem_webgl(sem_gl)
    sem_gl.close()

sys.exit(1 if failures else 0)
