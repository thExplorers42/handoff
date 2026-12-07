# v3 cards in the Skills Atlas "conductor" craft: a research bench. Paper ground with a faint grid, ink, a lime marker,
# coral for the trail, Source Serif 4 + IBM Plex Mono, framed artefacts with corner marks, a dotted trail linking stops.
import os, re, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
H_ = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(H_, '..', '..', '..'))
OUT = os.path.join(H_, 'cards'); F = os.path.join(H_, 'fonts'); W, H = 1920, 1080
def SERIF(s, w=600):
    f = ImageFont.truetype(f'{F}/SourceSerif4.ttf', s)
    try: f.set_variation_by_axes([w, min(60, max(8, s // 2))])
    except Exception: pass
    return f
def SERIF_I(s):
    f = ImageFont.truetype(f'{F}/SourceSerif4-Italic.ttf', s)
    try: f.set_variation_by_axes([400, min(60, max(8, s // 2))])
    except Exception: pass
    return f
MONO = lambda s: ImageFont.truetype(f'{F}/IBMPlexMono-Regular.ttf', s); MONO_M = lambda s: ImageFont.truetype(f'{F}/IBMPlexMono-Medium.ttf', s)
PAPER = (242, 243, 238); PAPER2 = (252, 252, 249); INK = (58, 63, 60); INK2 = (69, 75, 71); RULE = (217, 219, 212); LIME = (212, 255, 79); CORAL = (255, 156, 128); DIM = (128, 134, 128)

def bench():
    img = Image.new('RGBA', (W, H), PAPER + (255,)); d = ImageDraw.Draw(img)
    for x in range(0, W, 48): d.line((x, 0, x, H), fill=(232, 234, 229, 255))
    for y in range(0, H, 48): d.line((0, y, W, y), fill=(232, 234, 229, 255))
    return img
def corners(d, box, c=INK, L=22, w=3):
    x0, y0, x1, y1 = box
    for (x, y, dx, dy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
        d.line((x, y, x + dx * L, y), fill=c, width=w); d.line((x, y, x, y + dy * L), fill=c, width=w)
def frame(img, im, box, label=None):
    x0, y0, x1, y1 = box; s = min((x1 - x0) / im.width, (y1 - y0) / im.height); im = im.convert('RGBA').resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    x = x0 + ((x1 - x0) - im.width) // 2; y = y0 + ((y1 - y0) - im.height) // 2
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle((x + 6, y + 14, x + im.width + 6, y + im.height + 18), fill=(40, 44, 42, 60))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18))); d = ImageDraw.Draw(img)
    d.rectangle((x - 12, y - 12, x + im.width + 12, y + im.height + 12), fill=PAPER2 + (255,), outline=RULE + (255,))
    img.paste(im, (x, y)); corners(d, (x - 24, y - 24, x + im.width + 24, y + im.height + 24))
    if label: d.text((x - 12, y + im.height + 30), label, font=MONO(22), fill=INK2)
    return (x, y, x + im.width, y + im.height)
def dotted(d, pts, c=CORAL, r=4, gap=18):
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, int(((bx - ax) ** 2 + (by - ay) ** 2) ** .5 / gap))
        for i in range(n + 1): t = i / n; d.ellipse((ax + (bx - ax) * t - r, ay + (by - ay) * t - r, ax + (bx - ax) * t + r, ay + (by - ay) * t + r), fill=c)
def marker(d, text, f, x, y, pad=8):
    w = d.textlength(text, font=f); b = d.textbbox((x, y), text, font=f); d.rectangle((x - pad, b[1] + (b[3] - b[1]) * 0.45, x + w + pad, b[3] + 6), fill=LIME); d.text((x, y), text, font=f, fill=INK)
def head(d, n, title, sub):
    d.text((120, 96), f'STOP {n:02d} / 04', font=MONO_M(24), fill=INK2)
    d.rectangle((120, 136, 220, 140), fill=CORAL)
    d.text((120, 156), title, font=SERIF(84, 600), fill=INK); d.text((122, 262), sub, font=MONO(24), fill=DIM)
def save(img, n, rgba=False): (img if rgba else img.convert('RGB')).save(os.path.join(OUT, n)); print(n)

# 01 brief
img = bench(); d = ImageDraw.Draw(img); head(d, 1, 'It began as a brief.', 'devpost/design-brief.md · plan-lens')
page = Image.new('RGB', (900, 760), PAPER2); pd = ImageDraw.Draw(page); y = 60
txt = [l for l in open(f'{REPO}/devpost/design-brief.md').read().split('\n') if l.strip() and not l.startswith(('---', 'status'))][:12]
for l in txt:
    h = l.startswith('#'); l = re.sub(r'\*\*|`', '', l.lstrip('# ').strip())
    f = SERIF(52 if y < 90 else 36, 600) if h else SERIF(22, 400); line = ''
    for w_ in l.split():
        if pd.textlength(line + ' ' + w_, font=f) > 780: pd.text((60, y), line.strip(), font=f, fill=INK); y += int(f.size * 1.45); line = ''
        line += ' ' + w_
    pd.text((60, y), line.strip(), font=f, fill=INK); y += int(f.size * 1.5) + 10
    if y > 700: break
b = frame(img, page, (980, 120, 1800, 940), 'design-brief.md')
dotted(d, [(140, 980), (700, 980), (b[0] - 30, b[3] - 40)])
marker(d, 'Learn it from a ghost hand.', SERIF_I(44), 120, 400); d.text((120, 480), 'Teach it by doing it once.', font=SERIF_I(44), fill=INK)
save(img, 'v3_m1.png')
# 02 build
img = bench(); d = ImageDraw.Draw(img); head(d, 2, 'Built through the Lens Studio MCP.', 'a Blender-baked rig · before → after')
a = frame(img, Image.open(f'{REPO}/evidence/visual-upgrade/before-02-ghost-step1.png'), (140, 380, 700, 960), 'before')
b = frame(img, Image.open(f'{REPO}/tools/blender/out/preview.png'), (860, 360, 1780, 960), 'after')
dotted(d, [(a[2] + 30, (a[1] + a[3]) // 2), (b[0] - 30, (b[1] + b[3]) // 2)]); save(img, 'v3_m2.png')
# 03 LEAF
img = bench(); d = ImageDraw.Draw(img); head(d, 3, 'Tested with LEAF.', 'quarter_turn_lesson · 12 checkpoints')
log = [l for l in open(f'{REPO}/evidence/rig/leaf-final-runs.log').read().split('\n') if 'Scenario' in l or 'Running' in l][-8:]
term = Image.new('RGB', (1300, 520), PAPER2); td = ImageDraw.Draw(term); y = 40
for l in log:
    m = re.search(r'(\d\d:\d\d:\d\d)\.\d+ .*?\] (.*)$', l); t = m.group(2).replace('[LeafPlugin][PluginViewModel] ', '').replace('✅ ', '') if m else l
    ok = 'completed' in t; td.text((40, y), m.group(1) if m else '', font=MONO(26), fill=DIM)
    if ok: td.rectangle((228, y + 6, 306, y + 36), fill=LIME)
    td.text((236, y), 'PASS' if ok else 'RUN', font=MONO_M(26), fill=INK); td.text((340, y), t, font=MONO(26), fill=INK); y += 58
frame(img, term, (300, 360, 1620, 900), 'evidence/rig/leaf-final-runs.log')
marker(d, '3 passes in a row', SERIF(46, 600), 1340, 160); save(img, 'v3_m3.png')
# 04 eval
img = bench(); d = ImageDraw.Draw(img); head(d, 4, 'Evaluated, then polished.', 'CLAD lens-evaluation · hand and rim pass')
a = frame(img, Image.open(f'{REPO}/evidence/lens-eval/overview.png'), (140, 360, 860, 970), 'lens-eval overview')
b = frame(img, Image.open(f'{REPO}/evidence/visual-upgrade/after-hand-rim-debug.png'), (1000, 360, 1780, 970), 'after: crafted hands')
dotted(d, [(a[2] + 30, (a[1] + a[3]) // 2), (b[0] - 30, (b[1] + b[3]) // 2)]); save(img, 'v3_m4.png')
# Stat card on the bench.
img = bench(); d = ImageDraw.Draw(img)
d.text((160, 150), 'THE GAP · 2024 → 2033', font=MONO_M(26), fill=INK2); d.rectangle((160, 194, 260, 198), fill=CORAL)
d.text((150, 240), '3.8 million', font=SERIF(210, 600), fill=INK)
d.text((160, 520), 'US manufacturing jobs to fill by 2033.', font=SERIF_I(60), fill=INK)
marker(d, 'About half could go unfilled.', SERIF_I(60), 160, 610)
d.text((160, 900), 'Deloitte & The Manufacturing Institute, 2024', font=MONO(24), fill=DIM)
for i in range(20):   # 20 seats, 10 empty: the half that goes unfilled
    x = 1300 + (i % 5) * 92; y = 300 + (i // 5) * 120
    if i < 10: d.ellipse((x, y, x + 56, y + 56), fill=INK)
    else: d.ellipse((x, y, x + 56, y + 56), outline=CORAL, width=4)
save(img, 'v3_stat.png')
# Vision type chips (alpha) over the library wall.
def chip(lines, name):
    t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    ws = [d.textlength(s, font=f) for s, f, _ in lines]; bw = max(ws) + 120; bh = sum(int(f.size * 1.35) for _, f, _ in lines) + 70
    x0 = (W - bw) // 2; y0 = H - bh - 70
    d.rectangle((x0, y0, x0 + bw, y0 + bh), fill=PAPER + (246,)); corners(d, (x0 - 12, y0 - 12, x0 + bw + 12, y0 + bh + 12))
    y = y0 + 36
    for (s, f, hl), w_ in zip(lines, ws):
        x = (W - w_) / 2
        if hl: marker(d, s, f, x, y)
        else: d.text((x, y), s, font=f, fill=INK)
        y += int(f.size * 1.35)
    save(t, name, rgba=True)
chip([('A living library of expert hands.', SERIF(64, 600), False), ('water pumps · solar panels · the next trade', MONO(28), False)], 'v3_library.png')
chip([('Skills, passed hand to hand.', SERIF(64, 600), False), ('so anyone, anywhere, can learn a trade by looking at the machine', SERIF_I(40), True)], 'v3_mission.png')
# End card (alpha panel over a held finale frame).
t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
x0, y0, x1, y1 = 460, 250, 1460, 830; d.rectangle((x0, y0, x1, y1), fill=PAPER + (248,)); corners(d, (x0 - 14, y0 - 14, x1 + 14, y1 + 14))
for s, f, y, hl in (('HANDOFF', SERIF(150, 700), 320, False), ('Skills, passed hand to hand.', SERIF_I(54), 530, False), ('pass it on.', SERIF(70, 600), 650, True)):
    w_ = d.textlength(s, font=f); x = (W - w_) / 2
    marker(d, s, f, x, y) if hl else d.text((x, y), s, font=f, fill=INK)
dotted(d, [(x0 + 60, y1 - 40), (x1 - 60, y1 - 40)]); save(t, 'v3_end.png', rgba=True)
