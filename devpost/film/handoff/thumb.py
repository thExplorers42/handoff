# Thumbnail: two real Preview frames (expert left, learner right) + wordmark. 1280x720.
# uv run --with pillow python thumb.py left.png right.png out.png   (frames already cropped to the Preview panel)
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
L, R, OUT = sys.argv[1:4]
W, H = 1280, 720
AV = '/System/Library/Fonts/Avenir Next.ttc'
f = lambda s, i: ImageFont.truetype(AV, s, index=i)
img = Image.open(__file__.rsplit('/', 1)[0] + '/cards/bg.png').convert('RGBA').resize((W, H))
for path, cx in ((L, 320), (R, 960)):
    im = Image.open(path).convert('RGBA'); s = min(600 / im.width, 640 / im.height)
    im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    img.alpha_composite(im, (cx - im.width // 2, H - im.height - 10))
d = ImageDraw.Draw(img)
band = Image.new('RGBA', (W, 230), (0, 0, 0, 0)); bd = ImageDraw.Draw(band)
for y in range(230): bd.line((0, y, W, y), fill=(21, 22, 26, int(235 * (1 - y / 230) ** 0.6)))
img.alpha_composite(band, (0, 0))
txt = Image.new('RGBA', (W, H), (0, 0, 0, 0)); td = ImageDraw.Draw(txt)
t = 'HANDOFF'; tw = td.textlength(t, font=f(118, 8)); td.text(((W - tw) / 2, 8), t, font=f(118, 8), fill=(246, 240, 230))
t = 'Skills, passed hand to hand.'; tw = td.textlength(t, font=f(44, 2)); td.text(((W - tw) / 2, 150), t, font=f(44, 2), fill=(242, 184, 75))
for x, t, c in ((320, 'EXPERT', (242, 184, 75)), (960, 'LEARNER', (120, 214, 205))):
    tw = td.textlength(t, font=f(34, 8)); td.rounded_rectangle((x - tw / 2 - 18, H - 64, x + tw / 2 + 18, H - 16), radius=24, fill=(21, 22, 26, 220))
    td.text((x - tw / 2, H - 62), t, font=f(34, 8), fill=c)
sh = txt.split()[3].filter(ImageFilter.GaussianBlur(8)); shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); shadow.putalpha(sh.point(lambda v: int(v * .6)))
img.alpha_composite(shadow, (3, 5)); img.alpha_composite(txt)
d.line((W // 2, 200, W // 2, H - 20), fill=(255, 255, 255, 60), width=2)
img.convert('RGB').save(OUT); print(OUT)
