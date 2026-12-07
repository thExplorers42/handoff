---
status: draft, not submitted
---

# Handoff: Devpost submission draft

(Lens Studio project folder: `Quarter Turn/`. Full write-up: [WRITEUP.md](WRITEUP.md). Gallery captions: [gallery-captions.md](gallery-captions.md).)

Team: Saurabh Gupta, Shiwani Mishra

**Tagline:** Skills, passed hand to hand.

**Short description (for the form):** Handoff is a Spectacles Lens for learning hands-on procedures. A ghost hand shows each move on the part, then lets go as you keep up. An expert can record a new lesson by doing it once. Built for first-time learners and the people who teach them. Runs in Lens Studio Preview with a mouse or LEAF's simulated hand; not tested on device.

## Inspiration
Most hands-on skills pass from one person's hands to another's. The expert shows you once, then watches you try. Video can't do that. It shows someone else's hands, somewhere else, and never says "not that one, not yet". Glasses can put the move on the part in front of you, at real scale, and leave your hands free.

## What it does
A labeled practice rig sits on a workbench: a rotary isolator and an industrial plug and socket on a rail. The nameplate reads "SIMULATED PRACTICE RIG · Generic steps · not for real equipment".

**Learn, in three stages:**
- **Trace:** a translucent ghost hand does each step on the real part, with a path, then lets go. You grab and drag the part yourself.
- **Follow:** the ghost leads a little ahead. It fades from 80% to 8% while you keep up, turns gold when you're in step, and comes back when you stall or slip. "The ghost is letting go."
- **From memory:** no ghost. After a slip only, a faint ghost whispers the right move once.

Wrong-order moves are blocked at the part, with the reason right there. A summary at the rig ("4 / 4 steps · 1 retry", plus the step to watch) ends in a finale of four rising chimes.

**Lesson library:** lessons are JSON data on one engine. Lesson 1, "Isolate & reseat", runs on the isolator and plug. Lesson 2, "Pump valve & hose", reskins the same rig as a quarter-turn valve and a hose coupling. Both are generic and fictional.

**Record a lesson:** an expert does 2 to 6 moves once with grab and drag (mouse or LEAF's simulated hand in Preview). The Lens records each move's part, direction and a 16-sample motion curve, and replays them as a new ghost-hand lesson with all three stages. It works fully in Lens Studio Preview. Recordings last for the session only.

**Feel:** a graceful arrival, onboarding in sequence (title, greeting, first instruction on the part), a quiet workshop hum, and spatial sounds from each part.

## Who it's for
First-time learners of a short hands-on procedure, and the experienced people who teach them. The demo uses fictional steps on a simulated rig.

## How we built it
- **Planning:** the Devpost Learn `plan-lens` skill wrote the brief in `devpost/design-brief.md`.
- **CLAD (ls-clad 1.1.0):** `build-mesh` and `mesh-builder-scripting` for the procedural fallback rig, `build-sfx` for all sounds, `verify-preview` for the capture and fix loop, `lens-evaluation` for a scored review, `editor-api` save-project-safe, and LEAF scenario writing.
- **Lens Studio MCP:** RecompileTypeScript, RunAndCollectLogs, CapturePanelScreenshot, PreviewInteract, MovePreviewCamera, PreviewPanelTool (to pick the Evening Room preview scene), scene-graphql and asset-graphql (to wire inputs and build the Uber PBR rim-light material for the ghost hand), and LEAF list and run.
- **Crafted assets:** a new Blender 5.2 script with bevels, smooth shading and CC0 PBR textures. It bakes light and ambient occlusion in Cycles into one texture per asset and exports three GLBs. The Lens draws them unlit, so they stay bright on the additive display.
- **The ghost hand:** Snap's Interaction Kit hand mesh, posed in script, translucent, with a rim glow.
- **LEAF:** automated scenarios drive the loop with a simulated hand. The full scenario passed 3 runs in a row on the final build (4 of 4 in total).

## Challenges we ran into
- **Additive display:** dark colours turn transparent. We rebuilt the rig in bright, baked, unlit textures.
- **Turning the dial with a mouse:** a "physically correct" drag stalled before OFF. A forgiving mapping replaced it.
- **The ghost changed the hit area:** it shifted the part's grab area until it moved to its own pivot.
- **LEAF drags vary:** identical simulated drags gave between 2 and 11 updates. The test now keeps dragging, the way a learner does.

## Accomplishments that we're proud of
- The moment the ghost lets go, and you notice you didn't need it.
- Recording a lesson produces the same data as a hand-written lesson, so the ghost teaches it with no extra code.
- A second lesson on the same rig needed only data.

## What we learned
- On an additive display, baked bright textures beat live lighting.
- Help that fades while you succeed feels better than help that switches off between rounds.
- A reason at the part teaches order better than a list.
- Simulated hands aren't real hands. Device testing is still needed.

## What's next
- Test hand tracking, comfort and legibility on Spectacles.
- Save and share recorded lessons beyond one session.
- More lessons on new practice rigs.
- Real equipment, medical or first-response training are future directions only. They would need qualified oversight and validation.

## Built with
Lens Studio 5.25.1, Spectacles, CLAD (ls-clad 1.1.0), Lens Studio MCP, Claude Code, plan-lens, Spectacles Interaction Kit (SIK), Spectacles UI Kit, LEAF, TypeScript, Blender 5.2, Poly Haven (CC0), ambientCG (CC0), CLAD build-sfx, Azure AI Foundry TTS (film narration)

## Links (fill in at submission)
- Repo: github.com/thExplorers42/handoff (must include `Quarter Turn/` and `devpost/` at the root)
- Video (YouTube, public, under 3 min): TODO(video-url)

## Disclosures
- Built during the hackathon with AI coding agents (Codex, then Claude), using CLAD and the Lens Studio MCP.
- Pre-existing code: none.
- The ghost-hand teaching concept and the adaptive fade build on Saurabh's earlier team project Ink and Ivory (github.com/shiwani42/ink-and-ivory). Ideas only; no code or assets reused.
- Third-party assets: CC0 textures (Poly Haven Wood Table 001; ambientCG PaintedMetal004, Metal009, Rubber004, Plastic006) and Snap's Interaction Kit, UI Kit and LEAF packages. See CREDITS.md.
- Sounds were generated offline with CLAD `build-sfx`.
- The preview background is Lens Studio's built-in "Evening Room", a simulated room.
- The video uses window-only capture of Lens Studio Preview (ScreenCaptureKit window filter). The input is LEAF's scripted simulated hand, not a person's hand, and "expert" and "learner" are roles. Nothing is sped up; in the split screen, the left side holds its last frame for a few seconds so both halves stay in step. The narration is AI TTS (Azure Foundry gpt-4o-mini-tts), and the music is original and generated by code. The room and rig are simulated. It hasn't been tested on Spectacles hardware.
- Not tested on device.
