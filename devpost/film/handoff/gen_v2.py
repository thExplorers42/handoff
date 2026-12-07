# v2 cards: one design system. Warm black, off-white, amber, ghost-cyan. Instrument Serif + IBM Plex Mono.
import os, re, glob, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
H_ = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(H_, '..', '..', '..'))
OUT = os.path.join(H_, 'cards'); F = os.path.join(H_, 'fonts'); W, H = 1920, 1080
SERIF = lambda s: ImageFont.truetype(f'{F}/InstrumentSerif-Regular.ttf', s); SERIF_I = lambda s: ImageFont.truetype(f'{F}/InstrumentSerif-Italic.ttf', s)
MONO = lambda s: ImageFont.truetype(f'{F}/IBMPlexMono-Regular.ttf', s); MONO_M = lambda s: ImageFont.truetype(f'{F}/IBMPlexMono-Medium.ttf', s)
INK = (18, 15, 12); PAPER = (243, 236, 225); AMBER = (232, 169, 72); GHOST = (143, 216, 210); DIM = (150, 140, 128)
def ground(w=W, h=H):
    g = Image.new('RGB', (w, h), INK); m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).ellipse((w * .1, -h * .2, w * .9, h * 1.1), fill=90); m = m.filter(ImageFilter.GaussianBlur(260))
    return Image.composite(Image.new('RGB', (w, h), (44, 36, 28)), g, m).convert('RGBA')
def frame(img, im, box, r=10):
    x0, y0, x1, y1 = box; s = min((x1 - x0) / im.width, (y1 - y0) / im.height); im = im.convert('RGBA').resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    x = x0 + ((x1 - x0) - im.width) // 2; y = y0 + ((y1 - y0) - im.height) // 2
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x - 4, y + 18, x + im.width + 4, y + im.height + 30), radius=r, fill=(0, 0, 0, 170))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(26)))
    ImageDraw.Draw(img).rounded_rectangle((x - 14, y - 14, x + im.width + 14, y + im.height + 14), radius=r + 6, fill=(36, 31, 26, 255), outline=(70, 60, 50, 255), width=1)
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width, im.height), radius=r, fill=255); img.paste(im, (x, y), m)
    return (x, y, x + im.width, y + im.height)
def head(d, n, title, sub):
    d.text((140, 120), f'{n:02d} / 04', font=MONO_M(24), fill=AMBER); d.text((140, 160), title, font=SERIF(92), fill=PAPER)
    d.text((140, 272), sub, font=MONO(26), fill=DIM)
def save(img, n): (img if n in ('v2_stat.png','v2_mission.png','v2_library.png') else img.convert('RGB')).save(os.path.join(OUT, n)); print(n)
# 1 brief: render the doc page.
img = ground(); d = ImageDraw.Draw(img); head(d, 1, 'It began as a brief.', 'devpost/design-brief.md  ·  plan-lens')
page = Image.new('RGB', (900, 1100), (247, 242, 233)); pd = ImageDraw.Draw(page); y = 70
txt = [l for l in open(f'{REPO}/devpost/design-brief.md').read().split('\n') if l.strip() and not l.startswith(('---', 'status'))][:16]
for l in txt:
    h = l.startswith('#'); l = re.sub(r'\*\*|`', '', l.lstrip('# ').strip())
    f = SERIF(58 if y < 100 else 40) if h else MONO(19); col = (120, 78, 20) if h else (40, 36, 32); words = l.split(); line = ''
    for w_ in words:
        if pd.textlength(line + ' ' + w_, font=f) > 760: pd.text((70, y), line.strip(), font=f, fill=col); y += int(f.size * 1.5); line = ''
        line += ' ' + w_
    pd.text((70, y), line.strip(), font=f, fill=col); y += int(f.size * (1.4 if h else 1.5)) + (14 if h else 8)
    if y > 1000: break
frame(img, page.crop((0, 0, 900, 700)), (900, 120, 1780, 960)); save(img, 'v2_m1.png')
# 2 build: Blender before/after
img = ground(); d = ImageDraw.Draw(img); head(d, 2, 'Built through the Lens Studio MCP.', 'Blender-baked rig  ·  before  →  after')
b = frame(img, Image.open(f'{REPO}/evidence/visual-upgrade/before-02-ghost-step1.png'), (140, 360, 760, 960))
a = frame(img, Image.open(f'{REPO}/tools/blender/out/preview.png'), (840, 360, 1780, 960))
d.text((b[0], b[3] + 28), 'before', font=MONO(24), fill=DIM); d.text((a[0], a[3] + 28), 'after', font=MONO(24), fill=AMBER); save(img, 'v2_m2.png')
# 3 LEAF pass log
img = ground(); d = ImageDraw.Draw(img); head(d, 3, 'Tested with LEAF.', 'quarter_turn_lesson  ·  12 checkpoints  ·  3 passes in a row')
log = [l for l in open(f'{REPO}/evidence/rig/leaf-final-runs.log').read().split('\n') if 'Scenario' in l or 'Running' in l][-8:]
term = Image.new('RGB', (1500, 560), (14, 12, 10)); td = ImageDraw.Draw(term); y = 50
for l in log:
    m = re.search(r'(\d\d:\d\d:\d\d)\.\d+ .*?\] (.*)$', l); t = m.group(2).replace('[LeafPlugin][PluginViewModel] ', '').replace('✅ ', '') if m else l
    ok = 'completed' in t; td.text((50, y), m.group(1) if m else '', font=MONO(26), fill=DIM)
    td.text((260, y), ('PASS  ' if ok else 'RUN   ') + t, font=MONO_M(26) if ok else MONO(26), fill=GHOST if ok else (200, 190, 178)); y += 60
frame(img, term, (140, 360, 1780, 960)); save(img, 'v2_m3.png')
# 4 eval
img = ground(); d = ImageDraw.Draw(img); head(d, 4, 'Evaluated, then polished.', 'CLAD lens-evaluation  ·  hand and rim pass')
frame(img, Image.open(f'{REPO}/evidence/lens-eval/overview.png'), (140, 360, 900, 980)); frame(img, Image.open(f'{REPO}/evidence/visual-upgrade/after-hand-rim-debug.png'), (980, 360, 1780, 980)); save(img, 'v2_m4.png')
# pain: graded still of the real rig, large.
st = Image.open(os.path.join(H_, 'wallframes/f001.png')).convert('RGB')
st = ImageEnhance.Color(st).enhance(0.55); st = ImageEnhance.Brightness(st).enhance(0.8)
img = ground(); s = H * 1.02 / st.height; st2 = st.resize((int(st.width * s), int(st.height * s)), Image.LANCZOS)
m = Image.new('L', st2.size, 0); ImageDraw.Draw(m).ellipse((-st2.width * .25, -st2.height * .1, st2.width * 1.25, st2.height * 1.1), fill=255); m = m.filter(ImageFilter.GaussianBlur(120))
img.paste(st2, ((W - st2.width) // 2, (H - st2.height) // 2), m); save(img, 'v2_pain.png')
# stat type (alpha)
t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
for txt_, f, c, y in (('3.8 million', SERIF(150), PAPER, 330), ('US manufacturing jobs to fill by 2033.', SERIF_I(64), PAPER, 520), ('About half could go unfilled.', SERIF_I(64), AMBER, 610), ('Deloitte & The Manufacturing Institute, 2024', MONO(24), DIM, 740)):
    w_ = d.textlength(txt_, font=f); d.text(((W - w_) / 2, y), txt_, font=f, fill=c)
bg = Image.new('RGBA', (W, H), (18, 15, 12, 170)); bg.alpha_composite(t); save(bg, 'v2_stat.png')
# vision: library wall of real Preview frames, two rows, wide for a drift.
ims = sorted(glob.glob(os.path.join(H_, 'wallframes/*.png'))) + sorted(glob.glob('/tmp/_none'))
ims = ims + ims[:4]; tw, th = 380, 438; cols = (len(ims) + 1) // 2; wall = ground(140 + cols * (tw + 40) + 140, H); wd = ImageDraw.Draw(wall)
for i, p in enumerate(ims):
    im = Image.open(p).convert('RGB'); s = max(tw / im.width, th / im.height); im = im.resize((int(im.width * s), int(im.height * s))).crop((0, 0, tw, th))
    x = 140 + (i // 2) * (tw + 40) + (0 if i % 2 == 0 else 200); y = 70 + (i % 2) * (th + 60)
    im = ImageEnhance.Color(im).enhance(0.8); wall.paste(im, (x, y)); wd.text((x, y + th + 10), f'LESSON {i + 1:03d}', font=MONO(18), fill=DIM)
save(wall, 'v2_wall.png')
t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t); d.rectangle((0, 760, W, H), fill=(18, 15, 12, 200))
for txt_, f, c, y in (('Skills, passed hand to hand.', SERIF(76), PAPER, 800), ('anyone, anywhere, can learn a trade by looking at the machine', SERIF_I(46), AMBER, 905)):
    w_ = d.textlength(txt_, font=f); d.text(((W - w_) / 2, y), txt_, font=f, fill=c)
save(t, 'v2_mission.png')
t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t); d.rectangle((0, 760, W, H), fill=(18, 15, 12, 200))
for txt_, f, c, y in (('A living library of expert hands.', SERIF(76), PAPER, 800), ('water pumps  ·  solar panels  ·  the next trade', MONO(30), GHOST, 915)):
    w_ = d.textlength(txt_, font=f); d.text(((W - w_) / 2, y), txt_, font=f, fill=c)
save(t, 'v2_library.png')
