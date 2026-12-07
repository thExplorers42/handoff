# Handoff

**Skills, passed hand to hand.**

Handoff is a Snap Spectacles Lens for learning a short hands-on procedure. A ghost hand shows you each move on the part, then lets go. An expert can teach a new lesson by doing the steps once.

Team: Saurabh Gupta, Shiwani Mishra · Repo: github.com/thExplorers42/handoff · Film: TODO(video-url)

> **What is real vs simulated**
> **Real:** the Lens, its three learning stages, the lesson library and Record a lesson, all running in Lens Studio 5.25.1 Preview.
> **Simulated:** the practice rig and its generic, fictional steps; the "Evening Room" preview room; input is a mouse or LEAF's simulated hand, not hand tracking.
> **Not done:** no testing on Spectacles hardware, and nothing tracks a real machine.

## Inspiration

**The mission.** A global skill-share layer: ghost-hand lessons for physical trades like fixing water pumps or wiring solar panels, so anyone, anywhere, can learn a trade by looking at the machine. Handoff is a first step, on a simulated practice rig.

**There aren't enough people who can fix things.** Solar panels, pumps, medical machines: the skill to look after them mostly lives in a few experienced hands, and those people don't have time to stand next to every new starter.

**Video doesn't fit the job.** Try following a YouTube clip while you hold a wrench. It shows someone else's hands, somewhere else, and it never says "not that one, not yet".

**So we asked: what if the expert left their hands behind?** Do the job once, and a ghost of those hands stays on the part for the next person.

## What it does

**A labelled practice rig sits on a bench about 1 m ahead.** It has a rotary isolator and a plug on a rail. The nameplate reads "SIMULATED PRACTICE RIG · Generic steps · not for real equipment".

**Trace.** A translucent ghost hand reaches the part and does the move: a quarter turn to OFF, or the plug out along its rail. Then it lets go and "Your turn" appears. You grab and drag the part yourself.

**Follow.** The ghost leads a little ahead of you. While you keep up, it fades from 80% to 8% opacity and turns gold when you're in step. If you stall or slip, it comes back.

**From memory.** No ghost. If you slip, a faint ghost whispers the right move once, then leaves.

**Mistakes are stopped at the part.** Reach for the plug while the isolator is ON, and the plug shakes "no" and shows the reason right there: "Isolator is still ON. Turn it OFF before the plug." A summary at the rig ends in a finale of four chimes and bursts.

**Lessons are data.** Lesson 1, "Isolate & reseat", and Lesson 2, "Pump valve & hose", run on the same rig and the same engine. Both are generic and fictional.

**Record a lesson.** An expert does 2 to 6 moves once, by grabbing and dragging the parts. Handoff keeps each move's part, direction and a 16-sample motion curve, then the ghost teaches it back through all three stages. Recordings last for the session only.

## How we built it

**The official pipeline, end to end:** plan-lens → `devpost/design-brief.md` → CLAD via the Lens Studio MCP → LEAF.

- **Planning.** The `plan-lens` skill wrote the design brief. We let the agent answer the planning interview, so its audience and setting choices are marked as assumptions.
- **Building.** Claude Code drove the CLAD skills and the Lens Studio MCP in Lens Studio 5.25.1: compiling, refreshing Preview, wiring inputs with scene and asset GraphQL, and capturing screenshots after each change.
- **Interaction.** Snap's Interaction Kit (SIK) handles grab and drag on the two parts. UI Kit provides the buttons.
- **The ghost hand** is SIK's own skinned hand mesh, posed in script, made translucent and given a rim glow.
- **The rig** comes from a headless Blender build script: real-scale parts, bevels, CC0 textures from Poly Haven and ambientCG, and lighting plus ambient occlusion baked into one texture per part. Three GLBs: rig 6,580 triangles, knob 2,916, plug 4,100.
- **Sound** is made offline with CLAD `build-sfx`: hum, arrival, tick, lock-in, block thud, record start and stop, and the finale.
- **Testing.** A LEAF scenario with 12 checkpoints drives the whole loop with a simulated hand: both lessons and Record a lesson. It passed 3 runs in a row on the final build, and 4 of 4 in total, at about 50 s a run.

**What we fixed after looking at Preview:**
- The crafted GLBs were authored in metres and were invisible until we scaled them ×100.
- The unlit baked material showed nothing until its base texture was turned on.
- CLAD's `lens-evaluation` said the rig crowded the frame, so we moved it back from 128 cm to 146 cm.
- White part labels washed out on the light panel, so they became saturated colours.

## Challenges we ran into

**Additive display.** On Spectacles, black is transparent and dark colours vanish. We baked bright lighting into the textures and drew the rig unlit.

**Turning a dial with a mouse.** A "physically correct" drag stalled before OFF. A more forgiving mapping replaced it: right or down turns toward OFF.

**Simulated drags aren't consistent.** Identical LEAF drags gave between 2 and 11 updates, and once none. The test now keeps dragging, up to three times, the way a learner would.

**Lining the ghost up with the part.** The ghost hand's grip shifted the part's grab area until we gave it its own pivot. On real glasses, lining up from a different angle would need real reference points. We haven't solved that yet.

## Accomplishments that we're proud of

- **The moment the ghost lets go,** and you notice you didn't need it.
- **Recording is just another lesson.** An expert's moves become the same data as a hand-written lesson, so the ghost teaches them with no extra code.
- **Honest, repeatable tests.** 12 checkpoints, 3 passes in a row, with every retry logged.

## What we learned

- **Fade the help while it's working.** A ghost that fades as you keep up says "you've got this" without words.
- **Put the reason on the part.** A blocked move with one line at your hand teaches order better than a checklist.
- **Anchoring needs reference points.** A ghost is only useful if it sits on the exact part.
- **Simulated hands are not real hands.** Device testing is still the next step.

## What's next

- Test hand tracking, comfort and legibility on Spectacles.
- Save and share recorded lessons beyond one session: an open library of practice guides.
- Use AI to split a long expert recording into steps.
- Real equipment, medical or field training are future directions only. They would need qualified oversight and validation.

## Built with

Lens Studio 5.25.1, Spectacles, CLAD (ls-clad), Lens Studio MCP, Claude Code, plan-lens, Spectacles Interaction Kit (SIK), Spectacles UI Kit, LEAF, TypeScript, Blender, Poly Haven (CC0), ambientCG (CC0), CLAD build-sfx, Azure AI Foundry TTS (film narration)
