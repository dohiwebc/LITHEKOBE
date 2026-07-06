#!/usr/bin/env python3
"""PNG偽装WebPを本物WebPに変換し、faviconを生成、寸法JSONを出力する"""
import json
import os
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "images"
DIMS_OUT = ROOT / "js" / "image-dims.js"
MAX_WIDTH = 1600
WEBP_QUALITY = 82


def convert_to_webp(path: Path) -> tuple[int, int]:
    with Image.open(path) as im:
        w, h = im.size
        if w > MAX_WIDTH:
            ratio = MAX_WIDTH / w
            im = im.resize((MAX_WIDTH, int(h * ratio)), Image.Resampling.LANCZOS)
            w, h = im.size
        tmp = path.with_suffix(".webp.tmp")
        if im.mode in ("RGBA", "LA"):
            im.save(tmp, "WEBP", quality=WEBP_QUALITY, method=6)
        else:
            im.convert("RGB").save(tmp, "WEBP", quality=WEBP_QUALITY, method=6)
        tmp.replace(path)
        return w, h


def main():
    dims = {}
    skip = {".gitkeep", ".DS_Store"}

    # logo-lithe-hair.svg は実体PNG → PNGにリネーム
    fake_svg = IMG_DIR / "logo-lithe-hair.svg"
    logo_png = IMG_DIR / "logo-lithe-hair.png"
    if fake_svg.exists():
        with Image.open(fake_svg) as im:
            im.save(logo_png, "PNG", optimize=True)
        fake_svg.unlink()
        w, h = Image.open(logo_png).size
        dims["logo-lithe-hair.png"] = [w, h]

    for path in sorted(IMG_DIR.iterdir()):
        if path.name in skip or path.suffix.lower() not in {".webp", ".png"}:
            continue
        if path.name.startswith("favicon"):
            continue

        if path.suffix.lower() == ".webp":
            w, h = convert_to_webp(path)
            dims[path.name] = [w, h]
        elif path.suffix.lower() == ".png" and path.name != "favicon.png":
            w, h = Image.open(path).size
            dims[path.name] = [w, h]

    # favicon 系
    src = IMG_DIR / "favicon.png"
    if src.exists():
        with Image.open(src) as im:
            im = im.convert("RGBA")
            for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "favicon-192.png")]:
                out = IMG_DIR / name
                resized = im.copy()
                resized.thumbnail((size, size), Image.Resampling.LANCZOS)
                resized.save(out, "PNG", optimize=True)
                dims[name] = [resized.size[0], resized.size[1]]
            im.thumbnail((32, 32), Image.Resampling.LANCZOS)
            im.save(IMG_DIR / "favicon.png", "PNG", optimize=True)
            dims["favicon.png"] = [32, 32]

    DIMS_OUT.write_text(
        "window.IMAGE_DIMS=" + json.dumps(dims, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(f"Optimized {len(dims)} images → {DIMS_OUT}")


if __name__ == "__main__":
    main()
