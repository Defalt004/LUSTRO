"""Gera quadros da própria cena 3D: sujo, explodido, limpo (hero estático), antes/depois (comparador) e share.jpg.
Requer `npm run build` e o servidor em http://127.0.0.1:4179/ reiniciado após o build.
Rodar: python -P scripts/capture-frames.py"""
import io
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FRAMES = ROOT / "public" / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)
ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
HIDE = ".hero-ui, header, .cursor, [data-intro], [data-curtain] { display: none !important; }"


def grab(page, progress):
    page.evaluate(
        """(p) => {
          const hero = document.querySelector('[data-hero]');
          window.scrollTo(0, hero.offsetTop + p * (hero.offsetHeight - window.innerHeight));
        }""",
        progress,
    )
    page.wait_for_timeout(4500)
    return Image.open(io.BytesIO(page.screenshot())).convert("RGB")


def save_webp(image, name):
    image.save(FRAMES / name, "WEBP", quality=82, method=6)
    print("ok", name, image.size, (FRAMES / name).stat().st_size // 1024, "KB")


def share_image(clean):
    w, h = clean.size
    left = (w - 1200) // 2
    top = max(0, (h - 630) // 2)
    card = clean.crop((left, top, left + 1200, top + 630))
    shade = Image.new("RGBA", card.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(shade)
    for x in range(560):
        draw.line([(x, 0), (x, 630)], fill=(10, 10, 10, int(235 * (1 - x / 560))))
    card = Image.alpha_composite(card.convert("RGBA"), shade).convert("RGB")
    draw = ImageDraw.Draw(card)
    try:
        big = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 92)
        small = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 30)
    except OSError:
        big = small = ImageFont.load_default()
    draw.rectangle([56, 70, 66, 200], fill=(225, 6, 0))
    draw.text((92, 66), "LUSTRO", font=big, fill=(244, 241, 234))
    draw.text((94, 176), "Estética automotiva", font=small, fill=(255, 204, 0))
    draw.text((94, 560), "Projeto conceitual de portfólio", font=small, fill=(190, 190, 190))
    card.save(ROOT / "public" / "share.jpg", "JPEG", quality=88)
    print("ok share.jpg", card.size, (ROOT / "public" / "share.jpg").stat().st_size // 1024, "KB")


with sync_playwright() as p:
    browser = p.chromium.launch(args=ARGS)
    context = browser.new_context(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    page = context.new_page()
    page.goto("http://127.0.0.1:4179/?tier=completo", wait_until="networkidle")
    page.add_style_tag(content=HIDE)
    page.wait_for_timeout(3000)
    dirty = grab(page, 0.0)
    exploded = grab(page, 0.42)
    clean = grab(page, 1.0)
    browser.close()

save_webp(dirty, "sujo.webp")
save_webp(exploded, "explodido.webp")
save_webp(clean, "limpo.webp")
save_webp(dirty, "antes.webp")
save_webp(clean, "depois.webp")
share_image(clean)
