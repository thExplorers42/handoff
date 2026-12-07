<img src="assets/icon.svg" width="64" height="64" alt="">

# Handoff

**Skills, passed hand to hand.** *(Lens Studio project folder: `Quarter Turn/`)*

[![Handoff film thumbnail](devpost/video/thumbnail.png)](TODO(video-url))

**[Watch the film](TODO(video-url))**

**Skills passed hand to hand, so anyone, anywhere, can learn a trade by looking at the machine.** Handoff is our step toward a global skill-share layer. This build is the first honest piece of it: a labeled practice rig in Lens Studio Preview.

Planned with plan-lens, built by CLAD through the Lens Studio MCP, tested with LEAF.

[For judges](#for-judges) · [What it does](#what-it-does) · [How we built it](#how-we-built-it-with-clad-mcp-and-leaf) · [Done criteria](#done-criteria-measured) · [Designed for the hardware](#designed-for-the-hardware) · [Honest limits](#honest-limits) · [Run it](#run-it) · [Write-up](devpost/WRITEUP.md)

Handoff is a Snap Spectacles Lens that shares hands-on skills. A ghost hand shows you each move on the part, then lets go. An expert can record a new lesson by doing the steps once. The ghost then teaches it to the next learner.

> **Status:** built in Lens Studio 5.25.1 and checked in Lens Studio Preview. **It hasn't been tested on Spectacles hardware.** Input in Preview is a mouse or LEAF's simulated hand, not hand tracking. The preview background is Lens Studio's built-in "Evening Room", a simulated room. Planning brief: [devpost/design-brief.md](devpost/design-brief.md) (draft).

Team: Saurabh Gupta, Shiwani Mishra · Repo: github.com/thExplorers42/handoff

## For judges

| Criterion | Where it's answered |
|---|---|
| **Design** (complete, coherent product) | [What it does](#what-it-does) · [Designed for the hardware](#designed-for-the-hardware) · [Honest limits](#honest-limits) |
| **Technical** (CLAD, Lens Studio, the MCP) | [How we built it](#how-we-built-it-with-clad-mcp-and-leaf) · [Done criteria](#done-criteria-measured) · [VERIFICATION.md](VERIFICATION.md) |
| **Innovation** | [Learn: three stages](#learn-three-stages) (the fading ghost) · [Record a lesson](#record-a-lesson) |
| **Presentation** | [The film](TODO(video-url)) · [Who it's for](#who-its-for) · [devpost/WRITEUP.md](devpost/WRITEUP.md) · [Gallery captions](devpost/gallery-captions.md) |

## Who it's for

People learning a short, hands-on procedure for the first time. Think of a new starter on day one, and the one colleague who knows the steps by heart. Video and manuals show someone else's hands, somewhere else. Handoff puts the move on the part in front of you, at real scale, and leaves your hands free.

## What it does

### Learn: three stages
A labeled practice rig sits on a workbench about 1 m ahead. It has a rotary isolator and an industrial plug and socket on a rail. The nameplate reads "SIMULATED PRACTICE RIG · Generic steps · not for real equipment".

1. **TRACE.** A translucent ghost hand reaches the real part and does the move: a quarter turn to OFF, or the plug out along its rail. A path shows the motion. Then the ghost lets go, and "Your turn" appears. You grab and drag the part yourself.
2. **FOLLOW.** The ghost leads a little ahead of you. While you keep up, it fades from 80% to 8% opacity. When you move in step, it turns gold. If you stall or slip, it comes back. One caption explains it once: "The ghost is letting go".
3. **FROM MEMORY.** No ghost. If you slip, a faint ghost whispers the right move once, then leaves.

Wrong-order moves are blocked at the part. Reach for the plug while the isolator is ON, and the plug won't move. It shakes "no" and shows the reason: "Isolator is still ON. Turn it OFF before the plug."

At the end, the rig shows a summary, for example "4 / 4 steps · 1 retry" and the step to watch next time. Then a finale plays: four rising chimes and a burst.

### Lesson library
Lessons are JSON data on one engine. Adding a lesson means adding data, not code.
- **Lesson 1, "Isolate & reseat":** isolator OFF, plug out, plug in, isolator ON.
- **Lesson 2, "Pump valve & hose":** the same rig, reskinned as a quarter-turn valve (SHUT / OPEN) and a hose coupling (OFF / ON).

Both lessons are generic and fictional. Lesson data: [`lens-source/Lessons.ts`](lens-source/Lessons.ts) (installed as `Quarter Turn/Assets/Scripts/Lessons.ts`); each lesson is a JSON-shaped object with labels, steps, hints and block reasons.

### Record a lesson
An expert performs 2 to 6 moves once, grabbing and dragging the parts (in Preview, with the mouse or LEAF's simulated hand). The Lens records each move: which part, which direction, and its motion curve, resampled to 16 points. It then plays them back as a new ghost-hand lesson, with Trace, Follow and From memory, for the next learner. This runs fully in Lens Studio Preview. Recordings last for the session only.

### Feel
- The rig arrives with a small overshoot and a soft sound.
- Onboarding plays in order: title, greeting, then the first instruction on the part.
- A quiet workshop hum plays underneath.
- Each part makes its own spatial sounds: a tick, a lock-in, a block thud, a completion tone.
- All guidance sits on the part it's about. There's no floating panel.
- Colours are bright, because dark colours vanish on the additive display.

## Real versus simulated

| Real | Simulated or not done |
|---|---|
| The Lens, its stages, the library and Record a lesson, running in Lens Studio Preview | The practice rig and its steps. They are fictional and not instructions for any real device. |
| Grab and drag through Snap's Interaction Kit, driven by mouse or LEAF's simulated hand in Preview | The room. "Evening Room" is Lens Studio's built-in simulated preview room. |
| Recorded motion replayed by the ghost | Hand tracking on glasses. **Not tested on device.** |
| LEAF tests driving the full loop with a simulated hand | Comfort and legibility on real Spectacles |

The Lens uses no camera, recognition, voice or network. All state, including recordings, lives in the session.

**Future directions only:** real equipment, electrical safety, medical or first-response training. These would need qualified oversight and validation. Handoff makes no claim for them.

## Run it

1. Open `Quarter Turn/Quarter Turn.esproj` in Lens Studio 5.25.1 or later, with the Spectacles target.
2. In the Preview panel, choose Spectacles Interactive Preview. For the same look as the video, choose the "Evening Room" preview scene.
3. Click **Start practice**. Drag the parts with the mouse.
   - **Isolator or valve:** drag right or down to turn it toward OFF, left or up to turn it back.
   - **Plug or hose:** drag along the rail.
4. On the intro, press **Next lesson** to switch lessons. The same rig relabels itself.
5. To record a lesson, press **Record a lesson**, do the steps once (2 to 6 moves), then press **Save lesson**. The new lesson appears in the library, and **Start practice** has the ghost teach it back using your own timing. **Cancel** discards the recording.
6. To run the tests, open the LEAF panel and run the `QuarterTurnScenario` scenario (source in `lens-source/QuarterTurnScenario.ts`). It covers the full loop, both lessons and Record a lesson.

To rebuild the crafted rig (optional; the GLBs are already in the project):
```sh
nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender -b -t 4 --python tools/blender/build_rig.py -- --samples 64
```

## Repository

| Path | What |
|---|---|
| `Quarter Turn/` | Lens Studio project. Main script: `Assets/Scripts/QuarterTurn.ts`. Tests: `Assets/Tests/`. Rig GLBs: `Assets/Rig/`. Sounds: `Assets/GeneratedSFX/`. |
| `lens-source/` | Readable copies of the Lens script and LEAF scenarios |
| `tools/blender/` | `build_rig.py`, the CC0 textures and the baked texture previews |
| `devpost/` | Planning brief, submission draft and film plan |
| `VERIFICATION.md` | Criterion-by-criterion evidence |
| `evidence/` | Screenshots, LEAF results and logs. Before and after visuals: `evidence/visual-upgrade/`. |
| `CREDITS.md` | Every third-party asset and package |
| `prototype/`, top-level `evidence/*.png` | The earlier single-dial build. Superseded. |

## How we built it with CLAD, MCP and LEAF

**Pipeline:** plan-lens → [`devpost/design-brief.md`](devpost/design-brief.md) → CLAD via the Lens Studio MCP → LEAF. Claude Code drove the CLAD skills and the MCP; the owners directed every decision.

**What we fixed after looking at Preview:**
- The crafted GLBs were authored in metres and rendered invisible until they were scaled ×100.
- The unlit baked material showed nothing until its base texture was enabled.
- CLAD's `lens-evaluation` flagged that the rig crowded the frame, so it moved back from 128 cm to 146 cm.
- Part name labels changed from white to saturated colours, for legibility on the light panel.

This reports what happened, including what went wrong.

**Planning.** The Devpost Learn `plan-lens` skill produced the brief in `devpost/`. Saurabh let the agent answer the planning interview for him, so the audience and setting choices are marked as assumptions.

**CLAD (ls-clad 1.1.0) skills used:**
- `build-mesh` and `mesh-builder-scripting` for the procedural rig, which is still the fallback.
- `build-sfx` for every sound, synthesized offline.
- `verify-preview` for the capture, judge and fix loop.
- `lens-evaluation` at medium effort: panel 6.0 (one numeric judge; the second withheld because its single frame missed the ghost demo). No major blockers. We fixed its top finding by moving the rig back to fit the field of view. Report in `evidence/lens-eval/`; details in [VERIFICATION.md](VERIFICATION.md).
- `editor-api` with `save-project-safe` to save the project.
- The LEAF scenario-writing skills.

**Lens Studio MCP tools used:**
- `RecompileTypeScript` for compile cycles.
- `RunAndCollectLogs` for preview refreshes and log checks.
- `CapturePanelScreenshot` for every state screenshot.
- `PreviewInteract` to pinch and drag the parts with a simulated hand.
- `MovePreviewCamera` for side views.
- `PreviewPanelTool` to choose the Evening Room preview scene.
- `scene-graphql` and `asset-graphql` to wire script inputs and create the Uber PBR rim-light material for the ghost hand.
- LEAF list and run, to run the scenarios.

**Crafted assets.** `tools/blender/build_rig.py` is a new Blender 5.2 script. It models the rig at real scale with bevels and smooth-by-angle shading. It uses CC0 PBR textures (Poly Haven, ambientCG). It bakes lighting and ambient occlusion in Cycles into one texture per asset. It exports three GLBs: the static rig, the isolator knob and the plug. The Lens draws them unlit, so they stay bright on the additive display.

**The ghost hand** is the skinned hand mesh that ships with Snap's Interaction Kit. We pose its fingers in script, make it translucent, and light it with a rim glow.

**LEAF.** Scenarios use LEAF's simulated hand to drive the loop and assert on text, scene state and part positions.
- Final result: the full scenario (12 checkpoints, both lessons and Record a lesson) passed 3 runs in a row on the final build, plus a 4th run after the framing change: 4 of 4. See [VERIFICATION.md](VERIFICATION.md).
- **Flakiness we hit:** LEAF delivered between 2 and 11 drag updates for identical drag calls. One drag produced zero updates. The test now repeats short drags, up to 3 times, until the part moves or reaches its mark, the way a learner keeps dragging. Other failures came from test calibration, from moving the Preview camera mid-run, and from an MCP client timeout. These were test or operator issues, not Lens changes.
- Details: [VERIFICATION.md](VERIFICATION.md).

**What Preview captures caught.** Each was fixed and captured again:
- dark fills that vanished on the additive display;
- labels colliding;
- a dial mapping that stalled before OFF;
- a ghost hand that skewed the grip's hit area;
- a step ring left behind when the plug moved.

## Done criteria (measured)

Only numbers we measured in Preview, in LEAF, or read from the code and assets.

| Criterion | How checked | Result |
|---|---|---|
| Full loop: arrival, Trace, block, Show me again, Follow, From memory, summary, both lessons, Record a lesson | LEAF scenario `quarter_turn_lesson`, 12 checkpoints (C1–C12) | **3/3 in a row** on the final build, **4/4 total**; about 50 s per run ([VERIFICATION.md](VERIFICATION.md)) |
| Crafted rig (Blender, baked) | Triangle count of the three GLBs in `Quarter Turn/Assets/Rig/` | rig 6,580 · knob 2,916 · plug 4,100 |
| Lesson library from data | `lens-source/Lessons.ts`, LEAF C2 | 2 built-in lessons on one engine |
| Record a lesson | `QuarterTurn.ts` (`MAX_STEPS`, save needs ≥ 2 moves, 16-point resample); LEAF C11–C12 | 2–6 steps, 16-sample motion curve per move |
| Ghost fades as you keep up | `GHOST_MIN` / `GHOST_MAX` in `QuarterTurn.ts`; LEAF C8 | opacity 0.08–0.8 |
| Arrival | `ARRIVE_SECONDS` in `QuarterTurn.ts`; LEAF C1 | 4.2 s |
| Finale | `QuarterTurn.ts` finale loop; LEAF C10 | 4 bursts, 0.28 s apart |
| Independent review | CLAD `lens-evaluation`, medium | panel 6.0 from 1 numeric judge (the second withheld); no major blockers |

## Designed for the hardware

- **Narrow field of view.** The lens-evaluation found the rig filling the frame edge to edge, so we moved it back from 128 cm to 146 cm until the whole bench, its labels and buttons fit in view.
- **Additive display.** Black is transparent and dark colours vanish, so the rig is baked bright and drawn unlit, the labels use saturated colours, and the ghost hand is a translucent shell with a rim glow that reads as light, not as a solid object.
- **Hands stay free.** Every cue sits on the part it's about: the path, the target mark, the block reason and the progress pips. There's no panel to hold or tap through, so the learner's hands are on the work.

## Honest limits

- **Not tested on Spectacles hardware.** Everything ran in Lens Studio 5.25.1 Preview.
- **Input is a mouse or LEAF's simulated hand,** grabbing and dragging through SIK. Hand tracking on glasses is untested, including for Record a lesson.
- **The rig is simulated.** It's a labelled practice rig with generic, fictional steps. Nothing tracks or connects to a real machine.
- **The room is simulated.** "Evening Room" is Lens Studio's built-in preview scene.
- **Recordings last for one session.** Nothing is saved or shared.
- **The lens-evaluation saw one frame,** taken after the ghost had handed over, so its score doesn't cover the ghost demo. LEAF covers those stages.
- **No user study.** We haven't tested Handoff with first-time learners.

## Built with

`lens-studio` 5.25.1 · `specs` · `clad` · `lens-studio-mcp` · `claude-code` · `plan-lens` · `spectacles-interaction-kit` · `spectacles-ui-kit` · `leaf` · `typescript` · `blender` · Poly Haven and ambientCG (CC0) · CLAD `build-sfx` · Azure AI Foundry TTS (film narration only)

## What we learned

- **Additive displays change the art.** Black is transparent. Baking the light into bright textures and drawing them unlit looked better than live lighting.
- **Fade the help while it's working.** A ghost that fades as you keep up, and returns when you slip, says "you've got this" without words.
- **Put the reason on the part.** A blocked move with a one-line reason at your hand teaches order better than a list.
- **Recording is just another lesson.** Because lessons are data, recording an expert only had to produce the same data.
- **Simulated hands are not real hands.** LEAF drag counts vary. Tests must retry like a person would, and device testing is still needed.

## AI assistance and pre-existing work

- **AI assistance:** built during the hackathon with AI coding agents (Codex first, then Claude), using CLAD and the Lens Studio MCP. Agents wrote the code, scripts, tests and docs.
- **Pre-existing code:** none.
- **Third-party assets:** CC0 textures from Poly Haven and ambientCG, and Snap's Interaction Kit (including its hand mesh), UI Kit and LEAF packages. See [CREDITS.md](CREDITS.md).
- **Sounds:** generated offline with CLAD `build-sfx`. No samples.
- **Recordings:** window-only capture of the Lens Studio window.
- **Device:** not tested on Spectacles.

**Ink and Ivory credit:** the ghost-hand teaching concept and the adaptive-fade idea build on Saurabh's earlier team project [Ink and Ivory](https://github.com/shiwani42/ink-and-ivory). We reused ideas only. No code or assets were reused. The adaptive fade follows "Skill-Adaptive Ghost Instructors" (CHI 2026, arXiv 2603.06253), the research Ink and Ivory drew on.

## Credits (summary)

- Textures (CC0): Poly Haven Wood Table 001; ambientCG PaintedMetal004, Metal009, Rubber004, Plastic006.
- Snap / Specs Inc.: Interaction Kit (ghost hand mesh, grab and drag), UI Kit, LEAF, the Evening Room preview scene.
- Our own: rig build script and GLBs, sounds, lesson data, Lens code.

Full table with sources and licences: [CREDITS.md](CREDITS.md).
