# Handoff film: background, kinetic type overlays, CLAD montage cards, end card.
# Run: uv run --with pillow python gen_cards.py [--band 560]   (light; seconds on the Mac)
# Type overlays are full-frame 1920x1080 RGBA PNGs; build.py fades/slides them in.
import os, sys, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(HERE, 'cards'); os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080
BAND = int(sys.argv[sys.argv.index('--band') + 1]) if '--band' in sys.argv else 560   # width of each side band in full shots

AV = '/System/Library/Fonts/Avenir Next.ttc'
def font(size, face='heavy'):
    return ImageFont.truetype(AV, size, index={'bold': 0, 'demi': 2, 'medium': 5, 'regular': 7, 'heavy': 8, 'ultralight': 10}[face])
MONO = lambda s: ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', s, index=0)

BG = (21, 22, 26); CREAM = (246, 240, 230); GOLD = (242, 184, 75); CORAL = (255, 122, 107); DIM = (150, 150, 158); TEAL = (120, 214, 205)

def save(img, name): img.save(os.path.join(OUT, name)); print(name)

def shadowed(layer):
    """Soft drop shadow under the text layer so type reads on any frame."""
    a = layer.split()[3].filter(ImageFilter.GaussianBlur(10))
    sh = Image.new('RGBA', layer.size, (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: int(v * 0.7)))
    out = Image.new('RGBA', layer.size, (0, 0, 0, 0)); out.alpha_composite(sh, (4, 6)); out.alpha_composite(layer)
    return out

def text_block(lines, cx, cy, align='center'):
    """lines: [(text, size, face, colour)] stacked, centred on (cx, cy)."""
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    boxes = [d.textbbox((0, 0), t, font=font(s, f)) for t, s, f, c in lines]
    gaps = [int(s * 0.28) for t, s, f, c in lines]
    total = sum(b[3] - b[1] for b in boxes) + sum(gaps[:-1])
    y = cy - total // 2
    for (t, s, f, c), b, g in zip(lines, boxes, gaps):
        w = b[2] - b[0]
        x = cx - w // 2 if align == 'center' else cx
        d.text((x - b[0], y - b[1]), t, font=font(s, f), fill=c)
        y += (b[3] - b[1]) + g
    return shadowed(img)

# Background: warm charcoal with a soft vignette and a faint bench-light glow.
bg = Image.new('RGB', (W, H), BG)
glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).ellipse((W * 0.18, H * 0.05, W * 0.82, H * 1.1), fill=60)
glow = glow.filter(ImageFilter.GaussianBlur(220))
bg = Image.composite(Image.new('RGB', (W, H), (52, 44, 34)), bg, glow)
save(bg, 'bg.png')

LX, RX = BAND // 2, W - BAND // 2   # centres of the side bands in full (single-preview) shots
# Kinetic words for full shots: left band = the moment, right band = the turn.
save(text_block([('DAY', 120, 'heavy', CREAM), ('ONE.', 120, 'heavy', GOLD)], LX, H // 2), 't_dayone.png')
save(text_block([('NOT THAT', 92, 'heavy', CREAM), ('ONE.', 92, 'heavy', CORAL)], LX, H // 2), 't_notthat.png')
save(text_block([('NOT', 110, 'heavy', CREAM), ('YET.', 110, 'heavy', CORAL)], RX, H // 2), 't_notyet.png')
save(text_block([('YOUR', 110, 'heavy', CREAM), ('TURN.', 110, 'heavy', GOLD)], RX, H // 2), 't_yourturn.png')
save(text_block([('THE', 64, 'demi', DIM), ('EXPERT', 104, 'heavy', CREAM)], LX, H // 2), 't_expert.png')
save(text_block([('DO IT', 110, 'heavy', CREAM), ('ONCE.', 110, 'heavy', GOLD)], RX, H // 2), 't_once.png')
save(text_block([('IT', 110, 'heavy', CREAM), ('LEADS.', 110, 'heavy', GOLD)], LX, H // 2), 't_leads.png')
save(text_block([('IT', 110, 'heavy', CREAM), ('FADES.', 110, 'heavy', TEAL)], RX, H // 2), 't_fades.png')
save(text_block([('NO', 120, 'heavy', CREAM), ('GHOST.', 120, 'heavy', TEAL)], LX, H // 2), 't_noghost.png')
save(text_block([('ALL', 110, 'heavy', CREAM), ('YOURS.', 110, 'heavy', GOLD)], RX, H // 2), 't_yours.png')

# Split-screen chrome: a label over each half and a centre spine.
def split_labels():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for cx, k, v, col in ((W // 4, 'EXPERT', 'records the lesson', GOLD), (3 * W // 4, 'LEARNER', 'follows the ghost', TEAL)):
        f1, f2 = font(46, 'heavy'), font(34, 'medium')
        t1 = k + '  '; w1 = d.textlength(t1, font=f1); w2 = d.textlength(v, font=f2)
        x = cx - (w1 + w2) / 2
        d.text((x, 22), t1, font=f1, fill=col); d.text((x + w1, 32), v, font=f2, fill=CREAM)
    d.rectangle((W // 2 - 2, 90, W // 2 + 1, H - 30), fill=(255, 255, 255, 40))
    return shadowed(img)
save(split_labels(), 's_labels.png')
# Per-step tag on the spine: the same move on both sides.
for n, (name, col) in enumerate((('OFF', CORAL), ('OUT', CREAM), ('IN', CREAM), ('ON', GOLD)), 1):
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rounded_rectangle((W // 2 - 120, H - 150, W // 2 + 120, H - 50), radius=50, fill=(21, 22, 26, 235), outline=col + (255,), width=4)
    f = font(54, 'heavy'); t = f'{n}  {name}'; tw = d.textlength(t, font=f)
    d.text((W // 2 - tw / 2, H - 140), t, font=f, fill=col)
    save(img, f's_step{n}.png')
save(text_block([('Same moves.', 64, 'heavy', CREAM), ('Their hands. Your hands.', 44, 'medium', GOLD)], W // 2, H - 120), 's_samemoves.png')

# ---------------------------------------------------------------- CLAD montage cards (opaque 1920x1080)
def card_frame(title, kicker):
    img = bg.copy().convert('RGBA'); d = ImageDraw.Draw(img)
    d.text((110, 70), kicker, font=font(34, 'demi'), fill=GOLD)
    d.text((110, 112), title, font=font(66, 'heavy'), fill=CREAM)
    return img, d

def paste_fit(img, path, box, radius=18):
    im = Image.open(path).convert('RGBA'); x0, y0, x1, y1 = box
    s = min((x1 - x0) / im.width, (y1 - y0) / im.height); im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width, im.height), radius=radius, fill=255)
    x = x0 + ((x1 - x0) - im.width) // 2; y = y0 + ((y1 - y0) - im.height) // 2
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x + 8, y + 12, x + im.width + 8, y + im.height + 12), radius=radius, fill=(0, 0, 0, 150))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14))); img.paste(im, (x, y), m)

# 1. Design brief as a document card (real text from devpost/design-brief.md).
img, d = card_frame('1 · Planned: the design brief', 'BUILT WITH CLAD')
brief = open(os.path.join(REPO, 'devpost', 'design-brief.md')).read().split('\n')
brief = [l for l in brief if l.strip() and not l.startswith('---') and not l.startswith('status:')]
px0, py0, px1, py1 = 260, 230, 1660, 1030
d.rounded_rectangle((px0, py0, px1, py1), radius=16, fill=(250, 248, 243))
y = py0 + 40
for l in brief[:40]:
    head = l.startswith('#'); l = re.sub(r'\*\*|`', '', l.lstrip('# ').strip()); l = re.sub(r'^\d+\.\s*', '• ', l)
    f = font(44 if l and head and brief.index(next(b for b in brief if b)) == 0 and y < py0 + 60 else (34 if head else 24), 'heavy' if head else 'regular')
    words, line = l.split(), ''
    for w_ in words:
        if d.textlength(line + ' ' + w_, font=f) > px1 - px0 - 100: d.text((px0 + 50, y), line.strip(), font=f, fill=(30, 30, 34)); y += int(f.size * 1.35); line = ''
        line += ' ' + w_
        if y > py1 - 60: break
    if y > py1 - 60: break
    d.text((px0 + 50, y), line.strip(), font=f, fill=(30, 30, 34) if not head else (150, 95, 20)); y += int(f.size * (1.7 if head else 1.45))
fade = Image.new('RGBA', (px1 - px0, 140), (0, 0, 0, 0)); fd = ImageDraw.Draw(fade)
for i in range(140): fd.line((0, i, px1 - px0, i), fill=(250, 248, 243, int(255 * i / 140)))
img.alpha_composite(fade, (px0, py1 - 140))
d.text((px0, py1 + 8), 'devpost/design-brief.md', font=MONO(22), fill=DIM)
save(img.convert('RGB'), 'm1_brief.png')

# 2. Built through the Lens Studio MCP: the baked Blender rig + before/after.
img, d = card_frame('2 · Built through the Lens Studio MCP', 'BUILT WITH CLAD')
paste_fit(img, os.path.join(REPO, 'evidence/visual-upgrade/before-02-ghost-step1.png'), (110, 250, 930, 900))
paste_fit(img, os.path.join(REPO, 'tools/blender/out/preview.png'), (990, 250, 1810, 900))
for x, t, c in ((520, 'before', DIM), (1400, 'after: baked Blender rig', GOLD)):
    tw = d.textlength(t, font=font(36, 'demi')); d.text((x - tw / 2, 930), t, font=font(36, 'demi'), fill=c)
save(img.convert('RGB'), 'm2_build.png')

# 3. Tested with LEAF: the real final-run log lines + result.
img, d = card_frame('3 · Tested with LEAF', 'BUILT WITH CLAD')
log = [l for l in open(os.path.join(REPO, 'evidence/rig/leaf-final-runs.log')).read().split('\n') if 'Scenario' in l or 'Running' in l]
d.rounded_rectangle((110, 240, 1810, 760), radius=16, fill=(12, 13, 16))
y = 270
for l in log[-8:]:
    m = re.search(r'(\d\d:\d\d:\d\d)\.\d+ .*?\] (.*)$', l); t = (m.group(1) + '  ' + m.group(2).replace('[LeafPlugin][PluginViewModel] ', '').replace('✅ ', 'PASS  ')) if m else l
    d.text((150, y), t[:92], font=MONO(30), fill=(130, 220, 140) if 'completed' in t else (200, 200, 205)); y += 58
d.text((110, 800), 'quarter_turn_lesson', font=font(48, 'heavy'), fill=CREAM)
d.text((110, 870), '4 / 4 final runs passed (3 in a row to sign off)  ·  12 checkpoints, C1–C12', font=font(40, 'demi'), fill=GOLD)
d.text((110, 990), 'evidence/rig/leaf-final-runs.log · VERIFICATION.md', font=MONO(22), fill=DIM)
save(img.convert('RGB'), 'm3_leaf.png')

# 4. Evaluated: CLAD lens-evaluation overview + the Blender preview.
img, d = card_frame('4 · Evaluated, then polished', 'BUILT WITH CLAD')
paste_fit(img, os.path.join(REPO, 'evidence/lens-eval/overview.png'), (110, 250, 830, 960))
paste_fit(img, os.path.join(REPO, 'evidence/visual-upgrade/after-hand-rim-debug.png'), (900, 250, 1810, 960))
save(img.convert('RGB'), 'm4_eval.png')

# End card (alpha, over a held finale frame).
img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
d.rectangle((0, 0, W, H), fill=(21, 22, 26, 205))
endt = text_block([('HANDOFF', 170, 'heavy', CREAM), ('Skills, passed hand to hand.', 58, 'medium', CREAM), (' ', 30, 'regular', CREAM), ('pass it on.', 80, 'heavy', GOLD)], W // 2, H // 2)
img.alpha_composite(endt); save(img, 'end.png')
