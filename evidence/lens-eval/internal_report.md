# Lens Under Evaluation

> Quarter Turn: a Snap Spectacles Lens for the Learn AR with SPECS hackathon. A translucent ghost hand demonstrates a short generic procedure (isolate, unplug, reseat, restore) on a labeled simulated practice rig, right on the parts; the learner then does each move by grabbing and dragging the real part. Three stages: Trace (ghost shows, then hands over), Follow (ghost leads and fades as the learner keeps up), From memory (no ghost; a faint whisper only after a slip). Out-of-order moves are blocked in place with a reason. A small lesson library reuses the same rig, and Record a lesson lets an expert perform the steps once so the ghost can teach them back. Polished look: crafted 3D rig, realistic ghost hand, sound, arrival and finale.

- **Project:** /Users/saurabh/.t3/worktrees/ar-with-specs/specs-training-d5c81b1c6c393fad/Quarter Turn (Lens Studio instance pid 23321, via the caller's MCP wrapper)
- **Evaluation time:** 2026-12-08 (local), run `medium-20261208T0115`
- **Level:** medium (phases A, B, D, E; LEAF skipped)
- **Status:** complete (within medium coverage)
- **Lens Studio version:** not queried (the instance accepted the Editor API and PreviewInteractTool calls used here)
- **Frames directory:** /Users/saurabh/.t3/worktrees/ar-with-specs/specs-training-d5c81b1c6c393fad/Quarter Turn/eval_frames/medium-20261208T0115
- **Preview environment:** Lens Studio Specs preview ("Headless Preview" panel) with its default simulated living-room background; default camera pose.
- **Device-only verification needed:** real hand grab and drag of parts, audio playback, see-through translucency on the Spectacles display, comfort of rig scale and distance.
- **Limitations:** one still only. The ghost hand demonstration had already finished when the frame was taken. Runtime logs were not available through the wrapper. Motion, audio, the later stages, block reasons, the lesson library, Record a lesson and the finale were not exercised.

### Phase A expectations (from the prompt only, recorded before inspection)

**Intended experience.** A hands-on procedural-training Lens: a labeled simulated practice rig appears in front of the learner. A translucent ghost hand performs each step of a four-step procedure (isolate, unplug, reseat, restore) directly on the rig's parts, and the learner repeats each move by grabbing and dragging the real (virtual) part. Guidance fades across three stages, from watching to doing from memory. The payoff is the learner completing the procedure on their own, closed by a finale. It should feel calm, tactile and confidence-building.

**Explicit visual and audio elements.** A crafted 3D practice rig with labeled parts (an isolator and a plug or coupler implied by "isolate, unplug, reseat"); a translucent, realistic ghost hand acting on the parts; in-place block feedback with a reason; stage indication (Trace, Follow, From memory); a lesson library UI; a Record a lesson control; sound; an arrival animation; a finale.

**Expected inputs and outcomes.** Grab and drag each part (turn the isolator, pull out or push in the plug). Button presses for start, lesson selection and recording. Outcomes: step advance on a correct move; out-of-order moves blocked with a reason; the ghost fades in Follow; a whisper appears only after a slip in From memory; a recorded lesson plays back through the ghost.

**Success criteria.**
1. The rig arrives in front of the user, with readable part labels.
2. In Trace, a translucent hand visibly demonstrates the move on the correct part and then hands over.
3. The learner can complete each move by grabbing and dragging the part; the step advances.
4. An out-of-order move is refused in place with a visible reason.
5. All three stages run, with the stated guidance behaviour (ghost leads and fades; whisper only after a slip).
6. More than one lesson can be chosen, and Record a lesson captures expert moves that the ghost then replays.

**Ambiguities and assumptions.**
- "Realistic ghost hand": a rigged hand mesh rather than primitives is assumed.
- "Grabbing and dragging the real part": on Spectacles this means hand-tracked pinch and drag on the virtual part, not a physical object.
- "Whisper" may be visual (a faint hand) or audio; either reading is acceptable.
- The size of the lesson library is unspecified; "small" is taken as two or more lessons.

## Lens description and current state

### A.1 Visual and audio observations

**Scene as the viewer sees it** (`overview.png`, t=+68 s from the run start, ~10 s after Start Practice, default viewpoint). A large wall-panel-style practice rig sits straight ahead on top of a waist-high, wood-topped bench with white legs. The panel fills most of the view's width. The rig's grey-white enclosure has a top lip and a pale, translucent front face. Through this face you can see the wood bench top and the room behind it. As a result the rig reads partly as glass and partly as solid. This is a deliberate translucent style, but it makes the enclosure look washed out against the room.

On the left is a square **ISOLATOR** module. Its white faceplate has four corner screws, a perforated grid pattern, and "0" and "ON" (green) and "OFF" (amber) position markers. It holds a large red rotary handle on a yellow collar. The handle is detailed and reads clearly as an industrial isolator switch. On the right is a **COUPLER** module, labeled in blue. It holds a blue-white cylindrical plug body with a ribbed white end and a grey tip, seated in a bracket, with a small green/amber indicator and an amber-tipped rod labeled **OUT**. A small cluster of four grey circular indicators sits on the top edge of the rig. To its right a stage strip reads **TRACE** (highlighted blue), **FOLLOW** and **FROM MEMORY**.

Above the rig, floating text reads "Trace · step 1 of 4" (cyan, small) and "Turn the isolator OFF" (white, larger). Both are legible. On the isolator, a dashed brown/gold guide arc rings the handle, a row of small teal dots traces an arc from the top toward the OFF marker, and a small dark circular badge sits at the isolator's top-left corner (likely the step badge). "Your turn" appears in green below the isolator. Across the front of the bench, a wide pale-blue translucent panel reads "SIMULATED PRACTICE RIG" and "Generic steps - not for real equipment", with one large rounded button, **Show me again**. In the probe (not retained), this same panel held "Next lesson", "Start practice" and "Record a lesson", and the header read "Lesson 1 of 2 · Isolate & reseat" with the title "Isolate, unplug, reseat, restore".

Lighting is soft and even, with mostly flat, baked-looking shading on the rig and a slightly stronger sheen on the plug. Colours are clean and purposeful: red/yellow for the isolator, blue for the coupler, green/amber for state. Below the bench, a round wooden table with a small coloured marker belongs to the preview's simulated room and is not Lens content.

**Scene reasonableness**
- **Orientation:** the rig is upright, square to the user and facing them. Labels face the viewer. No tilt or back-facing content.
- **Size and placement:** the rig is very large relative to the view. The enclosure's left and right edges nearly touch the frame edges, and the bench legs are cut off at the bottom. This suggests the content is close and wide, so a user may need to turn their head to see both modules on a narrower Spectacles field of view (see F-3). The text sizes are readable at this framing.
- **Inter-object relations:** the translucent front-panel UI overlaps the bench top and the lower part of the rig enclosure. The two layers read as stacked translucent planes, which causes some visual clutter where the wood shows through two layers. Nothing obviously clips through the parts. The coupler's plug body overlaps its translucent module frame as intended (it sits in front).
- **Asset quality:** the isolator and plug are crafted meshes (glTF `qt_iso_knob.glb`, `qt_plug.glb`, `qt_rig_static.glb`) with clear detail: screws, perforations, a ribbed plug. They are not primitives. No holes, flipped faces or missing textures are visible.
- **Ghost hand:** not visible in this frame. The demonstration had already ended (see F-1). Its realism and translucency are **unverified**.
- **Animation:** not assessable from a single still.
- **Audio:** not heard. The code configures audio (see A.3); playback is unverified.

### A.2 Experience and progression

**Capture plan (high level).** I refreshed the preview, waited for the rig's arrival, then pressed **Start practice** with a synthetic pinch through the Lens's own button. I took one screenshot from the default viewpoint. The first pinch, issued about 6 s after the refresh, was rejected because the button was still disabled, presumably because the rig was still arriving. A probe screenshot then confirmed the settled intro screen, and a second pinch succeeded. Tool latency put the shot about 10 s after the pinch was issued, after the ~2.5 s ghost demonstration had finished.

**Frames**
- `overview.png` (t=+68 s; default viewpoint): Trace stage, step 1 of 4, "Turn the isolator OFF", "Your turn" prompt, guide arc and dots on the isolator, "Show me again" button. Primary preview evidence.

**Furthest state reached:** Trace, step 1, hand-over to the learner. The learner's drag of the isolator, Follow, From memory, block reasons, lesson switching, Record a lesson and the finale were **not exercised** in this evaluation.

**Context only (not this evaluation's evidence):** the lead reports that a LEAF scenario, `quarter_turn_lesson`, passed in 3 of 3 runs earlier today. The scenario covers all stages, both lessons and Record a lesson (`evidence/rig/leaf-run-{1,2,3}.json` each records `status: succeeded`). These are code-behaviour assertions run by the builder, not visual proof, and this evaluation did not re-run or inspect them beyond their status lines.

### A.3 Implementation and checks

- **Structure (scene query).** Root objects: `ThemeManager`, `Camera Object`, `Lighting`, `InteractionKit` (core interactors and hand visuals), `Quarter Turn`, `AiPreviewAgent Handler`, `Quarter Turn LEAF`, `LEAF Plugin Bridge`. The `Quarter Turn` object has no authored children; the rig, UI and ghost hand are built at runtime by `Assets/Scripts/QuarterTurn.ts` (1,440 lines). Lesson content is data in `Assets/Scripts/Lessons.ts` (91 lines; each step has a `name` instruction and a `block` reason string; the intro shows "Lesson 1 of 2").
- **Stages:** the header comments and the code implement Trace, Follow ("ghost leads and fades while you keep up, returns when you slip") and From memory ("whispers once only after a slip": `whisperTime = 2.4`, shown as a brief, faint hand on the right part).
- **Block reasons:** the lesson data carries a per-step `block` string, and the code keeps `blockRings` and `lockRings` per part.
- **Record a lesson:** handled by `startRecording` / `saveRecording` / `cancelRecording`. It saves when two or more moves exist, and each move is kept with its timing.
- **Ghost hand:** loaded as an optional `handMesh` prefab (`instantiateAsync`) with a `handMaterial`. It logs "Ghost hand mesh failed" on error. Whether the prefab is assigned and renders was not verified in this run.
- **Audio:** per-part `AudioComponent`s plus rig, hum and finale sources. Generated SFX assets exist: arrive, block, complete, confirm, finale, hum, lock, rec_start, rec_stop, tick. Configured but not heard.
- **Finale:** four bursts of a gold ring, 0.28 s apart, over a finale sound.
- **Start gating:** the intro buttons are not interactable during the arrival (observed: "Interactable 'Start Practice' is disabled" about 6 s after refresh, with latency). Arrival is code-defined.
- **LEAF:** not run (medium effort). The project already contains LEAF and AiPreviewAgent packages and a `Quarter Turn LEAF` object, authored by the builder and not by this evaluation.
- **Logs:** not reviewed. The wrapper does not expose a log tool (`GetLensStudioLogsTool`: Tool not found). No error surfaced in the tool responses used.
- **Cleanup:** not needed. This evaluation made no project changes, apart from writing evaluation outputs (`capture_config.json`, `internal_report.md`, `evaluation_result.json`, `eval_frames/`).

### A.4 Observed failures and limitations

- **F-1 (evaluation limitation): ghost demonstration not captured.**
  - Flow: Start practice → Trace step 1.
  - Reproduction: pinch Start practice, then take a screenshot about 10 s later.
  - Evidence: `overview.png` shows the post-hand-over state with no ghost hand.
  - Impact: the realism and translucency of the ghost hand, the central visual promise, are unverified.
  - Attribution: environment (tool latency). This is not a Lens defect.
- **F-2 (evaluation limitation): single still, no exercise of the later flows.** Motion, audio, the learner's drag, Follow, From memory, block reasons, the lesson library, Record a lesson and the finale were not observed. Attribution: medium-level budget.
- **F-3 (Lens, minor, unresolved): rig scale and closeness.**
  - Evidence: in `overview.png` the rig spans nearly the full frame width and the bench legs are cut off at the bottom.
  - Impact: on the Spectacles' narrower display field of view, both modules may not fit at once from the default position, so the user may need to turn their head or step back.
  - Attribution: Lens placement. Severity depends on the device field of view, so it is unverified on device.
- **F-4 (Lens, visual): stacked translucent layers.** In `overview.png` the translucent rig face, the translucent front UI panel and the bench top overlap, so the wood shows through two layers and the lower rig reads washed out. Impact: readability and polish only. The text stays legible.
- **F-5 (Lens, interaction timing): buttons disabled during the arrival.** A pinch made during the arrival is rejected with no visible feedback in the tool result. On device, an early tap may appear to do nothing. Impact: minor. Attribution: Lens design choice; whether there is visible feedback is unverified.

### A.5 Noteworthy strengths

- The rig is built from crafted glTF meshes rather than primitives. The isolator's red rotary handle and the ribbed coupler plug read immediately as real equipment (`overview.png`).
- Guidance sits on the parts themselves: the step instruction is above the rig, the guide arc and dot trail are on the isolator, and "Your turn" is next to the isolator (`overview.png`).
- The stage strip (TRACE / FOLLOW / FROM MEMORY) and "step 1 of 4" make progress visible. A safety disclaimer ("Generic steps - not for real equipment") is clearly shown.

## Expectations vs. realizations

| Requirement or expectation | Observed result and evidence | Status |
|---|---|---|
| Labeled simulated practice rig (crafted 3D) | Rig with ISOLATOR, COUPLER, ON/OFF/OUT labels and a "SIMULATED PRACTICE RIG" panel; glTF meshes (`overview.png`, preview; asset files, code) | Met |
| Four-step procedure isolate, unplug, reseat, restore | Intro title "Isolate, unplug, reseat, restore" (probe, not retained); "step 1 of 4: Turn the isolator OFF" (`overview.png`) | Partial (only step 1 seen) |
| Translucent, realistic ghost hand demonstrates on the parts | Hand-mesh prefab and code exist; the hand was not captured because the demonstration ended before the shot (F-1) | Unverified |
| Trace: ghost shows, then hands over | Post-hand-over state seen: "Your turn", "Show me again", TRACE highlighted (`overview.png`); the demonstration itself was not seen | Partial |
| Learner grabs and drags the real part | Not exercised; drag handling exists in code | Unverified |
| Follow: ghost leads and fades | Stage label visible (`overview.png`); behaviour present in code; not exercised | Unverified |
| From memory: no ghost; faint whisper only after a slip | Stage label visible; whisper logic in code (`whisperTime`); not exercised | Unverified |
| Out-of-order moves blocked in place with a reason | Per-step `block` reason strings and block/lock rings in code; not exercised | Unverified |
| Small lesson library on the same rig | "Lesson 1 of 2" and a "Next lesson" button on the intro (probe, not retained); lessons are data in `Lessons.ts` | Partial (presence seen, switching not exercised) |
| Record a lesson for the ghost to teach back | "Record a lesson" button on the intro (probe); record, save and cancel code present; not exercised | Unverified |
| Sound | Ten generated SFX assets wired to AudioComponents (code); not heard | Unverified |
| Arrival and finale | Arrival gating observed indirectly (buttons disabled about 6 s after refresh); finale ring and sound in code; neither seen | Unverified |
| Assumption: content placed comfortably in front of the user | Upright and facing the user, but very wide and close: it nearly fills the frame and the legs are cut off (F-3) | Partial |
| Bonus: on-rig guide arc and dot trail, stage strip, safety disclaimer, "Show me again" replay | Visible in `overview.png` | Bonus |

## Major Issues — Evaluator Must-Fix

No major blockers observed within this evaluation's coverage.

Evaluation prerequisite (not a Lens fix): F-1. The central promise, the translucent ghost hand demonstrating on the parts, was not visually captured because of tool latency. A capture taken within ~1–2 s of Start practice (or a short recording) is needed before the ghost hand's appearance can be judged.
