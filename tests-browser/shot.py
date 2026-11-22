"""Captura de tela de apoio: python -P tests-browser/shot.py <saida.png> [largura] [altura] [rolagem_px] [espera_s]"""
import sys
from playwright.sync_api import sync_playwright

out = sys.argv[1]
width = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
height = int(sys.argv[3]) if len(sys.argv) > 3 else 900
scroll = int(sys.argv[4]) if len(sys.argv) > 4 else 0
wait = float(sys.argv[5]) if len(sys.argv) > 5 else 6

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    context = browser.new_context(viewport={"width": width, "height": height}, has_touch=width < 700, is_mobile=width < 700)
    page = context.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto("http://127.0.0.1:4179/?tier=completo", wait_until="networkidle")
    if scroll:
        page.evaluate(f"window.scrollTo(0, {scroll})")
    page.wait_for_timeout(int(wait * 1000))
    page.screenshot(path=out)
    for line in logs:
        print(line)
    browser.close()
