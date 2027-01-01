#!/usr/bin/env python3
"""
Generates Little Learners branded icons and splash screens for Android and iOS
from public/icons/icon-maskable-512.png onto the brand cream background (#FFF8EB).
"""
import glob
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC_ICON = ROOT / "public" / "icons" / "icon-maskable-512.png"
SRC_PLAIN = ROOT / "public" / "icons" / "icon-512.png"
CREAM = (255, 248, 235, 255)  # #FFF8EB
CREAM_RGB = (255, 248, 235)


def make_square_icon(src: Image.Image, size: int, scale: float = 0.88, round_mask: bool = False) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), CREAM if not round_mask else (0, 0, 0, 0))
    if round_mask:
        bg = Image.new("RGBA", (size, size), CREAM)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        canvas.paste(bg, (0, 0), mask)
    inner = max(1, int(round(size * scale)))
    resized = src.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = ((size - inner) // 2, (size - inner) // 2)
    if round_mask:
        layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        layer.paste(resized, offset, resized)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        canvas = Image.composite(layer, canvas, mask)
    else:
        canvas.paste(resized, offset, resized)
    return canvas


def make_splash(src: Image.Image, size: tuple[int, int]) -> Image.Image:
    w, h = size
    canvas = Image.new("RGB", (w, h), CREAM_RGB)
    logo_size = max(96, int(round(min(w, h) * 0.28)))
    resized = src.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    offset = ((w - logo_size) // 2, (h - logo_size) // 2)
    canvas.paste(resized, offset, resized)
    return canvas


def main() -> None:
    maskable = Image.open(SRC_ICON).convert("RGBA")
    plain = Image.open(SRC_PLAIN).convert("RGBA")

    updated = 0

    # Android mipmap icons (overwrite matching Capacitor generated dimensions)
    for path_str in sorted(glob.glob(str(ROOT / "android/app/src/main/res/mipmap-*/*.png"))):
        path = Path(path_str)
        size = Image.open(path).size[0]
        if "foreground" in path.name:
            # Keep icon comfortably inside adaptive icon safe zone (66% center)
            img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            inner = max(1, int(round(size * 0.62)))
            resized = plain.resize((inner, inner), Image.Resampling.LANCZOS)
            offset = ((size - inner) // 2, (size - inner) // 2)
            img.paste(resized, offset, resized)
            img.save(path, "PNG")
        elif "round" in path.name:
            make_square_icon(maskable, size, scale=0.84, round_mask=True).save(path, "PNG")
        else:
            make_square_icon(maskable, size, scale=0.86, round_mask=False).save(path, "PNG")
        updated += 1

    # Android splash drawables
    for path_str in sorted(glob.glob(str(ROOT / "android/app/src/main/res/drawable*/splash.png"))):
        path = Path(path_str)
        dims = Image.open(path).size
        make_splash(plain, dims).save(path, "PNG")
        updated += 1

    # iOS AppIcon (must be opaque RGB per Apple App Store rules)
    for path_str in sorted(glob.glob(str(ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png"))):
        path = Path(path_str)
        size = Image.open(path).size[0]
        make_square_icon(maskable, size, scale=0.86, round_mask=False).convert("RGB").save(path, "PNG")
        updated += 1

    # iOS Splash imageset
    for path_str in sorted(glob.glob(str(ROOT / "ios/App/App/Assets.xcassets/Splash.imageset/*.png"))):
        path = Path(path_str)
        dims = Image.open(path).size
        make_splash(plain, dims).save(path, "PNG")
        updated += 1

    print(f"Generated {updated} branded Android & iOS icon/splash assets.")


if __name__ == "__main__":
    main()
