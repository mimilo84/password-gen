"""Draw the app icons (a white padlock on blue) into ../icons/.

Run: python3 tools/make-icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

BG = (30, 58, 138)
FG = (255, 255, 255)
OUT = Path(__file__).resolve().parent.parent / "icons"
SCALE = 4  # Draw large, then shrink, for smooth edges.


def draw_icon(size, lock_ratio):
    """lock_ratio is the lock height as a share of the icon size."""
    s = size * SCALE
    img = Image.new("RGB", (s, s), BG)
    d = ImageDraw.Draw(img)

    h = s * lock_ratio
    w = h * 0.8
    cx, top = s / 2, (s - h) / 2

    # Shackle: a thick ring whose lower half the body covers.
    shackle_w = w * 0.62
    stroke = w * 0.13
    shackle_top = top
    shackle_bottom = top + h * 0.55
    d.rounded_rectangle(
        (cx - shackle_w / 2, shackle_top, cx + shackle_w / 2, shackle_bottom + shackle_w / 2),
        radius=shackle_w / 2,
        outline=FG,
        width=round(stroke),
    )

    # Body.
    body_top = top + h * 0.42
    d.rounded_rectangle(
        (cx - w / 2, body_top, cx + w / 2, top + h),
        radius=w * 0.12,
        fill=FG,
    )

    # Keyhole.
    kh_r = w * 0.09
    kh_cy = body_top + (top + h - body_top) * 0.42
    d.ellipse((cx - kh_r, kh_cy - kh_r, cx + kh_r, kh_cy + kh_r), fill=BG)
    d.rectangle((cx - kh_r * 0.45, kh_cy, cx + kh_r * 0.45, kh_cy + kh_r * 2.4), fill=BG)

    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    draw_icon(192, 0.6).save(OUT / "icon-192.png")
    draw_icon(512, 0.6).save(OUT / "icon-512.png")
    draw_icon(180, 0.6).save(OUT / "apple-touch-icon.png")
    # Maskable icons get cropped to a circle or other shape; keep the lock inside the middle 80%.
    draw_icon(512, 0.45).save(OUT / "icon-maskable-512.png")


if __name__ == "__main__":
    main()
