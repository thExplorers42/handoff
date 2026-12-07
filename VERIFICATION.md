# Quarter Turn verification

Build checked on 8 Dec 2026 in Lens Studio 5.25.1, using Spectacles Interactive Preview with the built-in "Evening Room" simulated room. **The build hasn't been tested on Spectacles hardware.** Everything below comes from Preview, LEAF's simulated hand, or the CLAD lens-evaluation.

Older evidence from the earlier build (the procedural rig, the street scene, a 4-step-only flow and a screen-region recording) has moved to `evidence/superseded/` and `evidence/rig/superseded/`. That evidence no longer describes this build.

## Criterion map

| Criterion | Evidence |
|---|---|
| A labeled stand-in: "SIMULATED PRACTICE RIG · Generic steps · not for real equipment" | LEAF C1; `evidence/rig/shots/framing.png` |
| Arrival, then title, greeting and lesson intro | LEAF C1 (waits for the arrival, then checks the intro text) |
| Lesson library: Lesson 2 reskins the same rig from data (VALVE / HOSE / SHUT) | LEAF C2 |
| Trace: the ghost hand turns the real part, fades and hands over ("Your turn") | LEAF C3; `evidence/rig/shots/crafted-hands.png` (ghost hand pose check) |
| Out-of-order move is blocked in place with a reason, and nothing moves | LEAF C4 |
| A partial move leaves the part in place, with a hint | LEAF C5 |
| Show me again replays the ghost | LEAF C6 |
| Follow: the ghost leads on the right part, and a slip is blocked | LEAF C8 |
| From memory: no ghost; a slip gets a block and a whisper of the ghost | LEAF C9 |
| Summary at the rig, the finale burst, and Start over back to the intro | LEAF C10 |
| Record a lesson: an expert performs moves once; pips light; Save adds "Lesson 3 of 3" | LEAF C11 |
| The ghost teaches the recording back with the recorded timing; a block uses the recorded order | LEAF C12 |
| Crafted 3D rig: Blender build, bevels, baked lighting and AO, CC0 PBR textures | `tools/blender/build_rig.py`; `evidence/visual-upgrade/after-blender-rig-bake.png`; in Lens: `evidence/rig/shots/framing.png` |
| Before and after | `evidence/visual-upgrade/before-*.png` vs `after-*.png` |
| Sound: hum, arrival, tick, lock, block, record start/stop, finale (spatial per part) | `evidence/audio/SOUNDS.md`; wired as script inputs. Audible playback is checked by ear in the recording only. |

## LEAF runs (final build)

Scenario `quarter_turn_lesson` (`lens-source/QuarterTurnScenario.ts`, 12 checkpoints C1–C12) ran in Preview through LEAF's simulated hand:

| Run | Start | End | Result |
|---|---|---|---|
| 1 | 00:40:19 | 00:41:09 | passed |
| 2 | 00:41:25 | 00:42:14 | passed |
| 3 | 00:42:20 | 00:43:09 | passed |
| 4 (after moving the rig back for framing) | 00:55:45 | 00:56:39 | passed |

Runs 1–3 are the three-in-a-row sign-off. Run 4 re-checked the build after the framing change.
- **Logs:** `evidence/rig/leaf-final-runs.log`; run results in `evidence/rig/leaf-run-{1..4}.json`.
- **Known LEAF quirk:** a simulated drag delivers a variable number of updates (2–11 observed). The scenario repeats a drag, up to 3 times, until the part reaches its mark, the way a learner would keep pushing. It logs when a retry was needed.

## CLAD lens-evaluation (medium)

`evidence/lens-eval/` holds `internal_report.md`, `evaluation_summary.json`, `judges.json`, `overview.png` and `evaluation_improvements.md`.

- **Panel:** 6.0 from one numeric judge (critic 6). The scientist withheld a score because the single overview frame was taken after the ghost had handed over, which left interaction fidelity unassessed.
- **No major Lens blockers** were found within that coverage.

Findings and what was done:
- **F-3, rig too wide and close:** fixed by moving the rig back (z −128 → −146). See `framing.png`; LEAF run 4 passed after the change.
- **F-4, see-through layers over the bench:** partly an effect of the preview's additive-display simulation. The light rig surfaces and labels were kept bright for the additive display.
- **F-5, buttons inactive during the 4.2 s arrival:** by design. The buttons are hidden, not shown disabled, until the arrival ends.
- **F-1 and F-2** (ghost and later stages not captured) are coverage limits of a medium run. LEAF C3–C12 and the film recording cover them.

## Recording

- **Method:** window-only recording with ScreenCaptureKit's `desktopIndependentWindow` filter on this project's Lens Studio window only (`tools/wincap/winrec.swift`). Nothing else on screen can enter the capture.
- **Main take:** `evidence/recording/handoff-raw-2.mov` (98 s), with beat timecodes in `handoff-raw-2-events.md`. It covers arrival, Record a lesson, Save, the ghost teaching the recording back (Trace), Follow ("The ghost is letting go"), From memory with one slip (block and whisper), and the summary with the finale.
- **Input:** LEAF film take `QuarterTurnFilmB` (`lens-source/QuarterTurnFilmB.ts`), driven by LEAF's simulated hand and paced for viewing. LEAF's own HUD line is visible at the top of the Preview, and the take ended "PASSED".
- **Earlier partial take:** `handoff-raw.mov`. Its Preview stopped repainting after 47 s, so only 0–46 s are usable.
- **Frame check:** contact sheets at 1 frame per 3 s and 1 frame per 1 s showed only Lens Studio content. Stills are in `evidence/recording/stills/`.

## Tool notes

- **MCP:** helper scripts drive this project's Lens Studio instance only (compile, refresh, scene and asset GraphQL, LEAF runs, panel screenshots).
- **Build:** the Blender build runs headless (`nice`, 4 threads, 64 samples, 1k bakes). The GLBs are imported once.
- **Materials:** the crafted meshes are drawn with an unlit material and their baked lighting texture. They are authored in metres and scaled ×100 in the rig.
