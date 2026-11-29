"""
Creates a crisp tiled contact sheet JPG from a list of image files using Pillow.
Used for both Remotion QA previews (`preview-sheet.jpg`) and reference video
style extraction (`sheet.jpg`).
"""
import argparse
import json
import math
import os
from PIL import Image, ImageDraw


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True, help="JSON file with images, output, cols, tileWidth")
    args = parser.parse_args()

    with open(args.manifest, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    images = [p for p in cfg.get("images", []) if os.path.exists(p)]
    if not images:
        raise SystemExit("No input images found")

    out_path = cfg["output"]
    cols = max(1, int(cfg.get("cols", min(4, len(images)))))
    tile_w = max(80, int(cfg.get("tileWidth", 320)))
    pad = int(cfg.get("padding", 10))
    margin = int(cfg.get("margin", 14))
    bg_color = tuple(cfg.get("bgColor", [18, 21, 28]))

    loaded = []
    tile_h = 0
    for idx, p in enumerate(images):
        im = Image.open(p).convert("RGB")
        w, h = im.size
        scaled_h = max(1, round(h * (tile_w / max(1, w))))
        im = im.resize((tile_w, scaled_h), Image.Resampling.LANCZOS)
        tile_h = max(tile_h, scaled_h)
        loaded.append((idx + 1, im))

    rows = math.ceil(len(loaded) / cols)
    sheet_w = margin * 2 + cols * tile_w + (cols - 1) * pad
    sheet_h = margin * 2 + rows * tile_h + (rows - 1) * pad

    sheet = Image.new("RGB", (sheet_w, sheet_h), bg_color)
    draw = ImageDraw.Draw(sheet)

    for i, (num, im) in enumerate(loaded):
        r = i // cols
        c = i % cols
        x = margin + c * (tile_w + pad)
        y = margin + r * (tile_h + pad)
        sheet.paste(im, (x, y))
        # Subtle corner index badge so AI & humans can cite exact frame numbers
        label = f"#{num:02d}"
        draw.rounded_rectangle([x + 6, y + 6, x + 40, y + 24], radius=5, fill=(11, 13, 17))
        draw.text((x + 11, y + 9), label, fill=(245, 158, 11))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    sheet.save(out_path, format="JPEG", quality=88, optimize=True)


if __name__ == "__main__":
    main()
