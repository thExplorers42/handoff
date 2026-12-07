# Renders the closing caption as a transparent 1920x1080 PNG (no drawtext/font dependency at assembly time).
# Usage: uv run --with pillow python make_caption.py
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1920, 1080
TITLE, LINE = "Quarter Turn", "learn it from a ghost hand, teach it by doing it once"
font = "/System/Library/Fonts/Avenir Next.ttc"
big, small = ImageFont.truetype(font, 76, index=2), ImageFont.truetype(font, 40, index=7)  # Demi Bold, Regular
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
tw = d.textlength(TITLE, font=big); lw = d.textlength(LINE, font=small)
ty, ly = 830, 925
shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); s = ImageDraw.Draw(shadow)
s.text(((W - tw) / 2, ty + 3), TITLE, font=big, fill=(0, 0, 0, 200))
s.text(((W - lw) / 2, ly + 3), LINE, font=small, fill=(0, 0, 0, 200))
img = Image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(8)), img)
d = ImageDraw.Draw(img)
d.text(((W - tw) / 2, ty), TITLE, font=big, fill=(255, 255, 255, 255))
d.text(((W - lw) / 2, ly), LINE, font=small, fill=(225, 238, 255, 235))
img.save("caption.png")
