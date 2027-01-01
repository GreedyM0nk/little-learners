#!/usr/bin/env python3
"""
Resizes rendered Kalpika master PNGs from .kalpika-render-tmp/ into every
PWA, Android, and iOS icon & splash slot while preserving exact platform dimensions.
"""
import glob
import shutil
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
TMP = ROOT / ".kalpika-render-tmp"


def fit_splash(master: Image.Image, size: tuple[int, int]) -> Image.Image:
    w, h = size
    # Smooth full-bleed Kalpika pastel sky gradient
    stops = [(0.0, (234, 227, 250)), (0.52, (234, 248, 250)), (1.0, (255, 249, 239))]
    canvas = Image.new("RGB", (w, h), (255, 249, 239))
    draw = ImageDraw.Draw(canvas)
    for y in range(h):
        t = y / max(1, h - 1)
        if t <= 0.52:
            lt = t / 0.52
            c0, c1 = stops[0][1], stops[1][1]
        else:
            lt = (t - 0.52) / 0.48
            c0, c1 = stops[1][1], stops[2][1]
        r = int(c0[0] * (1 - lt) + c1[0] * lt)
        g = int(c0[1] * (1 - lt) + c1[1] * lt)
        b = int(c0[2] * (1 - lt) + c1[2] * lt)
        draw.line((0, y, w, y), fill=(r, g, b))
    side = int(round(min(w, h) * 0.78))
    resized = master.resize((side, side), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((w - side) // 2, (h - side) // 2), resized)
    return canvas


def main() -> None:
    master_icon = Image.open(TMP / "icon-master-1024.png").convert("RGBA")
    master_fg = Image.open(TMP / "icon-fg-1024.png").convert("RGBA")
    master_mask = Image.open(TMP / "icon-maskable-1024.png").convert("RGBA")
    master_splash = Image.open(TMP / "splash-master-1600.png").convert("RGBA")

    count = 0

    # PWA icons
    master_icon.resize((192, 192), Image.Resampling.LANCZOS).save(ROOT / "public/icons/icon-192.png", "PNG")
    master_icon.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "public/icons/icon-512.png", "PNG")
    master_mask.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "public/icons/icon-maskable-512.png", "PNG")
    count += 3

    # Android mipmap launcher icons
    for p_str in sorted(glob.glob(str(ROOT / "android/app/src/main/res/mipmap-*/*.png"))):
        p = Path(p_str)
        size = Image.open(p).size[0]
        if "foreground" in p.name:
            master_fg.resize((size, size), Image.Resampling.LANCZOS).save(p, "PNG")
        elif "round" in p.name:
            sq = master_mask.resize((size, size), Image.Resampling.LANCZOS)
            mask = Image.new("L", (size, size), 0)
            ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
            out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            out.paste(sq, (0, 0), mask)
            out.save(p, "PNG")
        else:
            master_mask.resize((size, size), Image.Resampling.LANCZOS).save(p, "PNG")
        count += 1

    # Android splash drawables
    for p_str in sorted(glob.glob(str(ROOT / "android/app/src/main/res/drawable*/splash.png"))):
        p = Path(p_str)
        dims = Image.open(p).size
        fit_splash(master_splash, dims).save(p, "PNG")
        count += 1

    # iOS AppIcon (opaque RGB per Apple App Store requirement)
    for p_str in sorted(glob.glob(str(ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png"))):
        p = Path(p_str)
        size = Image.open(p).size[0]
        master_mask.convert("RGB").resize((size, size), Image.Resampling.LANCZOS).save(p, "PNG")
        count += 1

    # iOS Splash imageset
    for p_str in sorted(glob.glob(str(ROOT / "ios/App/App/Assets.xcassets/Splash.imageset/*.png"))):
        p = Path(p_str)
        dims = Image.open(p).size
        fit_splash(master_splash, dims).save(p, "PNG")
        count += 1

    shutil.rmtree(TMP, ignore_errors=True)
    print(f"Updated {count} Kalpika icon & splash PNG assets across PWA, Android, and iOS.")


if __name__ == "__main__":
    main()
