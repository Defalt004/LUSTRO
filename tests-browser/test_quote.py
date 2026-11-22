"""Orçamento pelo WhatsApp. Requer `npm run build` e o servidor em http://127.0.0.1:4179/ (reiniciado após o build).
Rodar: python -P tests-browser/test_quote.py"""
import sys
from urllib.parse import urlparse, parse_qs, unquote
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4179/"
NAME = "João & Maria #1 Conceição"
failures = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL, wait_until="networkidle")
    start_url = page.url

    section = page.locator("#orcamento")
    section.scroll_into_view_if_needed()
    page.wait_for_timeout(500)

    # envio vazio mostra erros em PT-BR e não gera resumo
    section.locator("button[type=submit]").tap()
    check("erro de nome aparece", section.locator("#q-name-err").count() == 1)
    check("sem resumo com campos vazios", section.locator("[data-whatsapp]").count() == 0)

    section.locator("#q-name").fill(NAME)
    section.locator("#q-car").fill("Civic 2019 preto")
    section.locator(".quote__check").first.tap()
    section.locator("button[type=submit]").tap()

    link = section.locator("[data-whatsapp]")
    link.wait_for(timeout=5000)
    summary = section.locator("#quote-summary").inner_text()
    check("resumo mostra o nome", NAME in summary, summary)

    href = link.get_attribute("href") or ""
    check("href começa com wa.me", href.startswith("https://wa.me/"), href)
    text = parse_qs(urlparse(href).query).get("text", [""])[0]
    check("texto codificado contém o nome exato", NAME in unquote(text) and NAME in text, text)
    check("link abre em nova aba com noopener", link.get_attribute("target") == "_blank" and "noopener" in (link.get_attribute("rel") or ""))
    check("URL da página sem query string", page.url == start_url and "?" not in page.url, page.url)
    check("sem erro de página", not errors, str(errors))

    context.close()
    browser.close()

sys.exit(1 if failures else 0)
