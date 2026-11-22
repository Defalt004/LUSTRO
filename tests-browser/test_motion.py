"""Movimento global. Requer `npm run build` e o servidor em http://127.0.0.1:4179/ (reiniciado após o build).
Rodar: python -P tests-browser/test_motion.py"""
import sys
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4179/"
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
failures = []

OPACIDADES = """() => [...document.querySelectorAll('[data-reveal]')].map(
  (el) => ({ t: (el.textContent || '').trim().slice(0, 30), o: getComputedStyle(el).opacity }))"""


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (f" {detail}" if detail and not ok else ""))
    if not ok:
        failures.append(name)


def novo_contexto(browser, **kwargs):
    context = browser.new_context(**kwargs)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    return context, page, errors


def test_movimento_reduzido(browser):
    context, page, errors = novo_contexto(browser, viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1000)
    itens = page.evaluate(OPACIDADES)
    check("reduzido: existem elementos [data-reveal]", len(itens) > 0)
    ocultos = [i for i in itens if i["o"] == "0"]
    check("reduzido: nenhum [data-reveal] com opacity 0", not ocultos, str(ocultos))
    check(
        "reduzido: html sem data-motion",
        not page.evaluate("document.documentElement.hasAttribute('data-motion')"),
    )
    check("reduzido: sem erro de página", not errors, str(errors))
    context.close()


def test_sem_javascript(browser):
    context, page, errors = novo_contexto(browser, viewport={"width": 1440, "height": 900}, java_script_enabled=False)
    page.goto(URL, wait_until="load")
    page.wait_for_timeout(500)
    itens = page.evaluate(OPACIDADES)
    check("sem JS: existem elementos [data-reveal]", len(itens) > 0)
    ocultos = [i for i in itens if i["o"] != "1"]
    check("sem JS: todos os [data-reveal] com opacity 1", not ocultos, str(ocultos))
    check("sem JS: sem erro de página", not errors, str(errors))
    context.close()


def test_revelacao_normal(browser):
    context, page, errors = novo_contexto(browser, viewport={"width": 1440, "height": 900})
    page.goto(URL + "?tier=leve", wait_until="networkidle")
    page.wait_for_timeout(1500)
    check("normal: html ganha data-motion", page.evaluate("document.documentElement.hasAttribute('data-motion')"))
    page.evaluate(
        """() => { const s = document.querySelector('#servicos');
                   window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY); }"""
    )
    page.wait_for_timeout(800)
    page.evaluate(
        """() => { const s = document.querySelector('#servicos');
                   window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY + s.offsetHeight - window.innerHeight); }"""
    )
    try:
        page.wait_for_function(
            "document.querySelectorAll('#servicos [data-reveal]:not(.is-revealed)').length === 0", timeout=12000
        )
    except Exception:
        pass
    page.wait_for_timeout(2500)
    estado = page.evaluate(
        """() => [...document.querySelectorAll('#servicos [data-reveal]')].map(
          (el) => ({ t: (el.textContent || '').trim().slice(0, 30),
                     r: el.classList.contains('is-revealed'),
                     v: el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().bottom <= window.innerHeight,
                     o: getComputedStyle(el).opacity }))"""
    )
    check("normal: #servicos tem elementos [data-reveal]", len(estado) > 0)
    # Só cobra o que está na janela: o que um salto de rolagem deixou acima da tela revela ao voltar.
    pendentes = [e for e in estado if e["v"] and (not e["r"] or e["o"] != "1")]
    check("normal: [data-reveal] de #servicos revelados com opacity 1", not pendentes, str(pendentes))
    check("normal: sem erro de página", not errors, str(errors))
    context.close()


CASOS = [test_movimento_reduzido, test_sem_javascript, test_revelacao_normal]


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for caso in CASOS:
            caso(browser)
        browser.close()
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
