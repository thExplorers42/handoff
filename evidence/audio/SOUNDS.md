# Quarter Turn: sounds (Assets/GeneratedSFX)

Generated offline with CLAD build-sfx (ls-clad 1.1.0); no third-party audio.

All files are mono, 16-bit, 44.1 kHz. Generators live in `Quarter Turn/tempAssetGen/`:
`gen_sfx_quarter_turn.js` (the original four) and `gen_sfx_quarter_turn_2.js` (the new six).

| File | Dur s | Peak dBFS | Purpose | Generator | Preset / recipe | Seed |
|---|---|---|---|---|---|---|
| qt_tick.wav | 0.080 | -3.54 | Soft tick as the ghost's move lands on its mark | gen_sfx_quarter_turn.js | `sfx_presets.uiClick({character:'soft', pitch:-3})`, x0.7 | 4101 |
| qt_confirm.wav | 0.090 | -2.94 | Confirm blip when the learner completes a step | gen_sfx_quarter_turn.js | `sfx_presets.uiBlip({pitch:2})`, x0.75 | 4102 |
| qt_block.wav | 0.945 | -2.42 | Low, soft thud for an out-of-order block (firm, not alarming) | gen_sfx_quarter_turn.js | `sfx_presets.impact({material:'soft', size:0.7})`, x0.8 | 4103 |
| qt_complete.wav | 1.745 | -3.55 | Completion phrase for the summary | gen_sfx_quarter_turn.js | `sfx_presets.uiSuccess()`, x0.8 | 4104 |
| qt_hum.wav | 8.000 | -19.00 | Quiet warm workshop room-tone loop, plays under everything. First/last sample differ by 5 LSB (median adjacent step 12 LSB), so it loops seamlessly | gen_sfx_quarter_turn_2.js | 50 Hz + 100 Hz (+faint 150 Hz) hum with whole-cycle slow swell, plus low-passed pink/brown noise and faint filtered air (`pinkNoise`, `brownNoise`, `whiteNoise`, `lowPass2`/`highPass2`); 0.5 s equal-power tail-into-head crossfade | 4201 |
| qt_arrive.wav | 1.200 | -3.00 | Gentle "materialise" when the ghost rig appears: rising shimmer, then light tonal settle | gen_sfx_quarter_turn_2.js | Rising band-pass noise swell (600 to 5200 Hz) + rising glass tone with tremolo, then soft C5/G5/C6 settle at 0.72 s; `applyFx` hpf + smallRoom reverb | 4202 |
| qt_finale.wav | 2.200 | -3.00 | "You did it from memory" reward | gen_sfx_quarter_turn_2.js | 4 bell chimes G5 B5 D6 G6 at 0.28 s spacing (sine + partials 2.76x and 5.4x, ~1.6 s decay), ending on a warm soft-attack Gmaj add9 chord from 0.84 s; plate reverb | 4203 (timing jitter) |
| qt_rec_start.wav | 0.350 | -3.00 | "Record a lesson" start: two quick rising blips | gen_sfx_quarter_turn_2.js | Rounded blips 660 Hz then 990 Hz, 0.13 s apart; smallRoom reverb | none (deterministic synthesis) |
| qt_rec_stop.wav | 0.400 | -3.00 | "Record a lesson" saved: two falling blips | gen_sfx_quarter_turn_2.js | Rounded blips 990 Hz then 620 Hz, 0.16 s apart; smallRoom reverb | none (deterministic synthesis) |
| qt_lock.wav | 0.500 | -3.00 | Lock-in click when the learner's part snaps home in time with the ghost | gen_sfx_quarter_turn_2.js | 5 ms band-passed noise click + inharmonic metal snap partials (2.3/3.65/5.1 kHz) + 170 Hz thock, then a bright bell ding (2093 Hz) at 28 ms; smallRoom reverb | 4205 |

Notes
- New one-shots: peak normalised to -3.00 dBFS after DC removal and 0.8 ms fade-in / 12 ms fade-out; mean DC below 0.0002 FS. The hum has no fades (it loops).
- The original four were left untouched.
- Re-run: `node "Quarter Turn/tempAssetGen/gen_sfx_quarter_turn_2.js"` reproduces the six new files byte-for-byte (all randomness is seeded).

Generated offline with CLAD build-sfx (ls-clad 1.1.0); no third-party audio.
