# Handoff music bed: an original, algorithmically synthesised "workshop" groove (no samples, no AI model, licence-clean).
# 112 bpm, D major, I–V–vi–IV. Marimba-ish plucks, round bass, soft kick, shaker, a light clap from bar 9.
# Run: uv run --with numpy python music.py [seconds] -> music_bed.wav (48 kHz stereo)
import sys, wave, numpy as np
SR = 48000; BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 170.0
N = int(DUR * SR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a, d):
    t = np.arange(n) / SR; e = np.exp(-t / d); k = int(a * SR); e[:k] *= np.linspace(0, 1, k) if k else 1; return e

def mallet(f, dur=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.04) + 0.12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t / 0.01)
    return s * env(n, 0.002, 0.22)

def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)))
    e = np.minimum(1, t / 0.01) * np.exp(-t / (dur * 0.9)); e[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR)); return s * e

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)

def hat(dur=0.05):
    n = int(dur * SR); x = rng.standard_normal(n); x = np.diff(np.concatenate([[0], x]))  # crude high-pass
    return x * env(n, 0.001, dur / 3)

def clap():
    n = int(0.2 * SR); x = rng.standard_normal(n); x = np.diff(np.concatenate([[0], x])); e = np.zeros(n)
    for o in (0, 0.012, 0.024): k = int(o * SR); e[k:] += np.exp(-np.arange(n - k) / SR / 0.05)
    return x * e * 0.5

def hz(m): return 440 * 2 ** ((m - 69) / 12)
# D major: D=62. Chords (root midi, triad offsets)
CH = [(62, (0, 4, 7)), (69, (0, 4, 7)), (71, (0, 3, 7)), (67, (0, 4, 7))]   # D A Bm G
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR; root, tri = CH[b % 4]
    sec = 0 if b < 4 else (1 if b < 8 else 2)       # intro, groove, full
    if b * BAR > DUR - 2 * BAR: sec = 0              # thin out the last two bars
    # Arpeggio: 8ths, pattern climbs then turns; up an octave every other bar for lift.
    notes = [root + o for o in tri] + [root + 12]
    pat = [0, 1, 2, 3, 2, 1, 2, 3] if b % 2 == 0 else [0, 2, 1, 3, 2, 3, 1, 2]
    for k, p in enumerate(pat):
        if sec == 0 and k % 2: continue
        add(mallet(hz(notes[p])), t0 + k * BEAT / 2 + (0.012 if k % 2 else 0), pan=-0.35 + 0.1 * (k % 3), gain=0.22)
    if sec >= 1:   # bass on 1 and the "and" of 2, 3
        for o, d in ((0, 1.2), (1.5, 0.45), (2, 1.0), (3.5, 0.4)):
            add(bass(hz(root - 24 if root < 66 else root - 36)), t0 + o * BEAT, gain=0.32) if False else add(bass(hz((root % 12) + 38), d * BEAT), t0 + o * BEAT, gain=0.30)
        for o in (0, 2): add(kick(), t0 + o * BEAT, gain=0.55)
        for k in range(8): add(hat(), t0 + k * BEAT / 2 + 0.01, pan=0.4, gain=0.05 if k % 2 == 0 else 0.09)
    if sec == 2:
        for o in (1, 3): add(clap(), t0 + o * BEAT, pan=0.1, gain=0.18)
        # a high counter-line, one note per beat, sparse
        for k in (0, 3):
            add(mallet(hz(notes[(b + k) % 4] + 12), 0.5), t0 + k * BEAT + BEAT / 4, pan=0.45, gain=0.10)

# Gentle stereo room: short cross-feed echoes.
for d_, g in ((0.11, 0.18), (0.23, 0.10)):
    k = int(d_ * SR); L[k:] += g * R[:-k]; R[k:] += g * L[:-k]
x = np.stack([L, R], 1); x /= np.max(np.abs(x)) + 1e-9; x *= 0.89
fi, fo = int(1.5 * SR), int(4 * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[-fo:] *= np.linspace(1, 0, fo)[:, None]
with wave.open('music_bed.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
print('music_bed.wav', DUR, 's')
