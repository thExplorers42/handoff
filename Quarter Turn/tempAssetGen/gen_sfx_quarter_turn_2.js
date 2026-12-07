// Quarter Turn sound set 2: room tone loop, arrive, finale, record start/stop, lock-in.
// CLAD build-sfx engine (ls-clad 1.1.0). Fully algorithmic, deterministic seeds, mono 16-bit 44.1 kHz.
const path = require('path');
const fs = require('fs');
const ENGINE = '/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools';
const audio = require(ENGINE);
const OUT = '/Users/saurabh/.t3/worktrees/ar-with-specs/specs-training-d5c81b1c6c393fad/Quarter Turn/Assets/GeneratedSFX';
fs.mkdirSync(OUT, { recursive: true });

const SR = 44100;
const TAU = Math.PI * 2;
const rngOf = audio.humanize.mulberry32;
const db = (d) => Math.pow(10, d / 20);
const len = (s) => Math.round(s * SR);

function monoOf(b) { return b && b.left ? audio.monoFromStereo(b) : b; }
function peakOf(b) { let m = 0; for (let i = 0; i < b.length; i++) { if (!Number.isFinite(b[i])) throw new Error('non-finite sample at ' + i); m = Math.max(m, Math.abs(b[i])); } return m; }
function scaleToPeak(b, dbfs) { const p = peakOf(b); const g = p > 0 ? db(dbfs) / p : 1; for (let i = 0; i < b.length; i++) b[i] *= g; }
function exact(b, n) { const o = new Float32Array(n); o.set(b.subarray(0, Math.min(n, b.length))); return o; }
// finish a one-shot: fit length, clean DC, de-click edges, peak at -3 dBFS
function finishOneShot(b, seconds, peakDb = -3) {
  let o = exact(monoOf(b), len(seconds));
  audio.removeDC(o);
  audio.fadeIn(o, 0.0008);
  audio.fadeOut(o, 0.012);
  scaleToPeak(o, peakDb);
  return o;
}
function save(name, buf) { audio.WavBuilder.write(buf, path.join(OUT, name + '.wav')); }
function env(buf, fn) { for (let i = 0; i < buf.length; i++) buf[i] *= fn(i / SR); return buf; }

// Bell: sine + partials at 2.76x and 5.4x, each with its own decay.
function bellTone(freq, dur, decay = 4.0, amp = 1) {
  const n = len(dur), o = new Float32Array(n);
  const parts = [[1, 1.0, decay], [2.76, 0.45, decay * 1.7], [5.4, 0.2, decay * 3.0]];
  for (const [r, a, d] of parts) {
    const f = freq * r; if (f > 18000) continue;
    for (let i = 0; i < n; i++) { const t = i / SR; o[i] += a * Math.sin(TAU * f * t) * Math.exp(-d * t); }
  }
  for (let i = 0; i < n; i++) o[i] *= amp * Math.min(1, (i / SR) / 0.002); // 2 ms attack
  return o;
}
function softTone(freq, dur, attack, decay, amp = 1) { // sine + quiet 2nd/3rd harmonic, soft attack
  const n = len(dur), o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = Math.sin(TAU * freq * t) + 0.25 * Math.sin(TAU * 2 * freq * t + 0.4) + 0.08 * Math.sin(TAU * 3 * freq * t);
    o[i] = amp * s * Math.min(1, t / attack) * Math.exp(-decay * t);
  }
  return o;
}
function blip(freq, dur, amp = 1) { // short rounded blip: sine + triangle-ish 2nd harmonic
  const n = len(dur), o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = Math.sin(TAU * freq * t) + 0.3 * Math.sin(TAU * 2 * freq * t);
    o[i] = amp * s * Math.min(1, t / 0.003) * Math.exp(-16 * t);
  }
  return o;
}

// ---------- 1. qt_hum: 8 s seamless workshop room tone (seed 4201) ----------
(function hum() {
  const N = len(8), C = len(0.5), PRE = len(0.5), TOTAL = PRE + N + C;
  const rng = rngOf(4201);
  const tot = TOTAL / SR;
  // soft filtered air + low body
  const pink = audio.pinkNoise(tot, 1, rngOf(4201 + 1));
  const brown = audio.brownNoise(tot, 1, rngOf(4201 + 2));
  const air = audio.whiteNoise(tot, 1, rngOf(4201 + 3));
  audio.lowPass2(pink, 900, 0.707); audio.lowPass2(pink, 900, 0.707);
  audio.lowPass2(brown, 300, 0.707);
  audio.highPass2(air, 2500, 0.707); audio.lowPass2(air, 8000, 0.707);
  const buf = new Float32Array(TOTAL);
  for (let i = 0; i < TOTAL; i++) {
    const t = i / SR;
    // 50 Hz mains hum and 100 Hz second harmonic (+ faint 150 Hz); LFOs are whole cycles per 8 s
    const hum = 0.55 * Math.sin(TAU * 50 * t) + 0.38 * Math.sin(TAU * 100 * t + 0.7) + 0.08 * Math.sin(TAU * 150 * t + 1.3);
    const swell = 1 + 0.08 * Math.sin(TAU * 0.125 * t) + 0.04 * Math.sin(TAU * 0.375 * t + 1.1);
    buf[i] = hum * swell + 0.9 * pink[i] * 0.35 + 0.5 * brown[i] * 0.35 + 0.02 * air[i];
  }
  audio.highPass2(buf, 35, 0.707);
  // drop pre-roll (filter settling), then equal-power crossfade tail into head for a seamless loop
  const body = buf.subarray(PRE);              // length N + C
  const out = new Float32Array(N);
  out.set(body.subarray(0, N));
  for (let i = 0; i < C; i++) {
    const x = i / C, wIn = Math.sin(x * Math.PI / 2), wOut = Math.cos(x * Math.PI / 2);
    out[i] = body[i] * wIn + body[N + i] * wOut;   // out[N-1] flows straight into out[0]
  }
  audio.removeDC(out);
  scaleToPeak(out, -19);                       // peak at or below -18 dBFS
  save('qt_hum', out);
})();

// ---------- 2. qt_arrive: ~1.2 s materialise (seed 4202) ----------
(function arrive() {
  const n = len(1.4), o = new Float32Array(n);
  // rising shimmer: noise through a rising band-pass, swelling to 0.75 s
  const noise = audio.whiteNoise(1.4, 1, rngOf(4202));
  const sh = new Float32Array(n);
  const q = 2.2; let lp = 0, bp = 0; // Chamberlin state-variable band-pass with moving centre
  for (let i = 0; i < n; i++) {
    const t = i / SR, fc = 600 * Math.pow(5200 / 600, Math.min(1, t / 0.8));
    const f = 2 * Math.sin(Math.PI * fc / SR);
    lp += f * bp; const hp = (noise[i] || 0) - lp - bp / q; bp += f * hp;
    sh[i] = bp;
  }
  scaleToPeak(sh, -6);
  env(sh, (t) => (t < 0.8 ? Math.pow(t / 0.8, 2.0) : Math.exp(-14 * (t - 0.8))));
  // rising glass-like tone shimmer with gentle tremolo
  const rise = new Float32Array(n);
  let ph1 = 0, ph2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f1 = 520 * Math.pow(1560 / 520, Math.min(1, t / 0.8));
    ph1 += TAU * f1 / SR; ph2 += TAU * f1 * 1.5 / SR;
    rise[i] = (Math.sin(ph1) + 0.4 * Math.sin(ph2)) * (0.7 + 0.3 * Math.sin(TAU * 9 * t));
  }
  env(rise, (t) => (t < 0.8 ? Math.pow(t / 0.8, 1.6) * 0.35 : 0.35 * Math.exp(-18 * (t - 0.8))));
  // tonal settle at ~0.8 s: C5 + G5 + C6, soft attack, gentle decay
  const settle = new Float32Array(n);
  [[523.25, 1.0], [783.99, 0.7], [1046.5, 0.45]].forEach(([f, a]) => audio.addInto(settle, softTone(f, 0.6, 0.012, 5.5, a), len(0.72), 0.4));
  for (let i = 0; i < n; i++) o[i] = sh[i] * 0.6 + rise[i] + settle[i];
  const wet = audio.mix_bus.applyFx(o, { hpf: 150, reverb: 'smallRoom', gain: 1 });
  save('qt_arrive', finishOneShot(wet, 1.2));
})();

// ---------- 3. qt_finale: ~2.2 s four rising bell chimes, then warm chord (seed 4203) ----------
(function finale() {
  const n = len(2.6), o = new Float32Array(n);
  const rng = rngOf(4203);
  const notes = [783.99, 987.77, 1174.66, 1567.98];   // G5 B5 D6 G6, ~0.28 s apart
  notes.forEach((f, k) => {
    const jit = (rng() - 0.5) * 0.004;                // tiny seeded timing jitter
    audio.addInto(o, bellTone(f, 1.7, 3.3, 1), len(0.28 * k + jit + 0.005), 0.55 + 0.1 * k);
  });
  // warm chord (Gmaj add9 voicing) blooms under the last chime, soft attack, long fade
  [196.0, 293.66, 392.0, 493.88, 587.33, 783.99].forEach((f, k) =>
    audio.addInto(o, softTone(f, 1.9, 0.09, 1.7, 1), len(0.84), 0.2 - 0.015 * k));
  const wet = audio.mix_bus.applyFx(o, { hpf: 120, reverb: 'plate', gain: 1 });
  const out = finishOneShot(wet, 2.2);
  save('qt_finale', out);
})();

// ---------- 4. qt_rec_start / qt_rec_stop ----------
(function rec() {
  const mk = (f1, f2, gap, dur) => {
    const o = new Float32Array(len(dur + 0.05));
    audio.addInto(o, blip(f1, 0.18), 0, 1);
    audio.addInto(o, blip(f2, 0.2), len(gap), 1);
    return o;
  };
  save('qt_rec_start', finishOneShot(audio.mix_bus.applyFx(mk(660, 990, 0.13, 0.35), { hpf: 200, reverb: 'smallRoom', gain: 1 }), 0.35));
  save('qt_rec_stop', finishOneShot(audio.mix_bus.applyFx(mk(990, 620, 0.16, 0.4), { hpf: 200, reverb: 'smallRoom', gain: 1 }), 0.4));
})();

// ---------- 5. qt_lock: mechanical click + short bright ding (seed 4205) ----------
(function lock() {
  const n = len(0.6), o = new Float32Array(n);
  // crisp click: 5 ms band-passed noise burst
  const nz = audio.whiteNoise(0.02, 1, rngOf(4205));
  audio.highPass2(nz, 1500, 0.9); audio.lowPass2(nz, 7000, 0.9);
  env(nz, (t) => Math.exp(-700 * t));
  audio.addInto(o, nz, 0, 1.0);
  // metal latch snap: short inharmonic ring
  for (const [f, a, d] of [[2300, 0.35, 260], [3650, 0.22, 340], [5100, 0.12, 420]]) {
    audio.addInto(o, env(audio.sine(f, 0.04, 1), (t) => Math.exp(-d * t)), 0, a);
  }
  // body thock
  audio.addInto(o, env(audio.sine(170, 0.08, 1), (t) => Math.exp(-48 * t)), 0, 0.6);
  // bright ding (E7-ish with bell partials), starts 28 ms later
  audio.addInto(o, bellTone(2093.0, 0.5, 9.0, 1), len(0.028), 0.45);
  const wet = audio.mix_bus.applyFx(o, { hpf: 100, reverb: 'smallRoom', gain: 1 });
  save('qt_lock', finishOneShot(wet, 0.5));
})();
console.log('done');
