"""
Generates high-resolution atmospheric procedural artwork (PNG) on Drive D
as an offline / zero-key fallback when AI image providers are unavailable.
Uses Pillow inside the workspace `.venv`.
"""
import hashlib
import math
import sys
from PIL import Image, ImageDraw, ImageFilter

PALETTES = {
    "cinematic": [
        ((12, 20, 38), (38, 58, 92), (245, 166, 66), (18, 28, 48)),
        ((24, 16, 36), (76, 42, 82), (249, 115, 22), (16, 12, 26)),
    ],
    "anime": [
        ((28, 62, 128), (112, 168, 232), (255, 208, 134), (24, 38, 72)),
        ((52, 34, 96), (156, 86, 152), (255, 178, 124), (28, 22, 54)),
    ],
    "pixar-3d": [
        ((18, 84, 136), (62, 168, 212), (255, 214, 92), (22, 58, 92)),
        ((74, 42, 118), (146, 84, 188), (251, 191, 36), (38, 24, 68)),
    ],
    "watercolor": [
        ((245, 235, 216), (226, 198, 164), (224, 112, 68), (82, 62, 52)),
        ((232, 242, 238), (168, 204, 194), (217, 119, 6), (44, 68, 66)),
    ],
    "noir": [
        ((10, 12, 16), (34, 40, 52), (226, 186, 102), (6, 8, 12)),
    ],
    "cyberpunk": [
        ((10, 10, 30), (38, 16, 78), (56, 189, 248), (18, 8, 36)),
    ],
}


def lerp(a, b, t):
    return int(a + (b - a) * t)


def draw_gradient(width: int, height: int, top_rgb, bot_rgb) -> Image.Image:
    img = Image.new("RGB", (width, height), top_rgb)
    draw = ImageDraw.Draw(img)
    for y in range(height):
        t = y / max(1, height - 1)
        c = (
            lerp(top_rgb[0], bot_rgb[0], t),
            lerp(top_rgb[1], bot_rgb[1], t),
            lerp(top_rgb[2], bot_rgb[2], t),
        )
        draw.line([(0, y), (width, y)], fill=c)
    return img


def generate(out_path: str, prompt: str, style: str, width: int, height: int):
    h = int(hashlib.sha256(f"{style}:{prompt}".encode("utf-8")).hexdigest()[:8], 16)
    group = PALETTES.get(style.lower(), PALETTES["cinematic"])
    top_c, mid_c, accent_c, fg_c = group[h % len(group)]

    base = draw_gradient(width, height, top_c, mid_c).convert("RGBA")

    # Radiant sun / light bloom
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    cx = int(width * (0.28 + ((h >> 3) % 44) / 100.0))
    cy = int(height * (0.26 + ((h >> 7) % 24) / 100.0))
    radius = int(min(width, height) * 0.34)
    for step in range(12, 0, -1):
        r = int(radius * (step / 12.0))
        alpha = int(28 * (1.2 - step / 14.0))
        gdraw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(*accent_c, alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=max(12, width // 40)))
    base = Image.alpha_composite(base, glow)

    # Layered atmospheric horizon silhouettes
    sil = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(sil)
    for layer in range(3):
        base_y = int(height * (0.60 + layer * 0.11))
        pts = [(0, height)]
        freq = 0.0032 + layer * 0.0014
        phase = ((h >> (layer * 5)) % 100) * 0.1
        amp = int(height * (0.075 - layer * 0.015))
        for x in range(0, width + 32, 32):
            y = base_y - int(
                math.sin(x * freq + phase) * amp
                + math.cos(x * freq * 2.1 - phase) * (amp * 0.45)
            )
            pts.append((x, y))
        pts.append((width, height))
        shade_t = 0.35 + layer * 0.32
        col = (
            lerp(mid_c[0], fg_c[0], shade_t),
            lerp(mid_c[1], fg_c[1], shade_t),
            lerp(mid_c[2], fg_c[2], shade_t),
            215 + layer * 13,
        )
        sdraw.polygon(pts, fill=col)
    base = Image.alpha_composite(base, sil)

    # Soft bokeh light orbs
    bokeh = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(bokeh)
    for i in range(22):
        seed = (h + i * 7919) & 0xFFFFFFFF
        bx = seed % width
        by = (seed >> 11) % int(height * 0.78)
        br = 6 + (seed % 26)
        ba = 36 + (seed % 75)
        bdraw.ellipse((bx - br, by - br, bx + br, by + br), fill=(*accent_c, ba))
    bokeh = bokeh.filter(ImageFilter.GaussianBlur(radius=4))
    base = Image.alpha_composite(base, bokeh)

    base.convert("RGB").save(out_path, format="PNG", optimize=True)


if __name__ == "__main__":
    if len(sys.argv) < 6:
        print("Usage: make_procedural_art.py <out.png> <prompt> <style> <width> <height>", file=sys.stderr)
        sys.exit(1)
    generate(sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]))
