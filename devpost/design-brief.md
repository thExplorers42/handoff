---
status: draft
---

# Quarter Turn

**Learn it from a ghost hand. Teach it by doing it once.** A skill-share layer for hands-on procedures. A ghost hand shows a beginner each move at the part, then lets go as they keep up. An expert can record a new lesson by doing the steps once.

This brief is a draft. The audience, setting, procedure and interaction details are proposed defaults, marked as assumptions. They aren't approved decisions. It was updated on 7 Dec 2026 to match the build: sound, the Follow stage, the lesson library and Record a lesson.

## Who and where (assumptions)

- **Learner (assumption):** someone new to a hands-on task who learns from watching and doing, not from a manual.
- **Teacher (assumption):** an experienced colleague who knows the steps by heart and has little time to teach.
- **Setting (assumption):** standing at a bench indoors, hands free. In the demo, the room is Lens Studio's built-in "Evening Room", a simulated preview room.
- **The job (default):** short generic sequences on a fictional practice rig labeled "SIMULATED PRACTICE RIG · Generic steps · not for real equipment". They aren't instructions for any real device.

## The one spatial moment

The learner presses Start. A translucent ghost hand reaches the isolator on the bench, grips it and turns it a quarter turn to the glowing OFF mark. Then it lets go, and "Your turn" appears under the part. In the Follow stage the ghost leads just ahead, fading as the learner keeps up, until the learner is doing it alone.

## Why it belongs on glasses

The move happens at real scale on the part, not in a video beside it. The learner's hands stay free to repeat it in the same place. Every cue sits on the thing it's about: the path, the target mark, the block and its reason, and the progress pips. There's no floating instruction panel. An expert can teach the same way, by doing the move once where it happens.

## Minimal viable flow

1. **Arrival and onboarding:** the rig arrives with a small overshoot and a soft sound. A title, a greeting, then the first instruction appear on the part, one at a time. A quiet workshop hum plays.
2. **TRACE:** for each step, the ghost demonstrates on the part with a path, then lets go. The learner drags the part. The step settles with "Done · OFF" and a lock-in sound. **Show me again** replays the ghost.
3. **FOLLOW:** the ghost leads a little ahead. Its opacity fades from 80% to 8% while the learner keeps up. It turns gold when in step, and returns when the learner stalls or slips. One caption: "The ghost is letting go".
4. **Mistake:** grabbing the wrong part shakes it in a gentle "no", with a block thud. A coral ring and a reason appear at the part, for example "Isolator is still ON. Turn it OFF before the plug." Nothing moves. A release short of the mark shows an amber hint.
5. **FROM MEMORY:** no ghost. After a slip only, a faint ghost whispers the right move once.
6. **Summary and finale:** for example "4 / 4 steps · 1 retry" and the step to watch next time. Four rising chimes and a burst. **Start over** resets.
7. **Lesson library:** pick Lesson 1 "Isolate & reseat" or Lesson 2 "Pump valve & hose" (the same rig reskinned as a quarter-turn valve, SHUT / OPEN, and a hose coupling, OFF / ON). Lessons are JSON data on one engine.
8. **Record a lesson:** an expert performs the steps once with grab and drag. The Lens records each move's part, direction and motion curve, then replays it as a new lesson with Trace, Follow and From memory. Recordings last for the session only.

## Where things live (defaults)

The rig sits about 1 m ahead and below eye level, on a bench about 56 cm wide. The parts are real-scale: a 15 cm isolator base and 8 cm of plug travel. Prompts sit on the rig's header. The fixture label is on the bench nameplate. Buttons are on the bench's front edge. Content is bright, because dark colours vanish on the additive display. The crafted rig is three baked, unlit GLBs from `tools/blender/build_rig.py`. A procedural MeshBuilder rig is the fallback.

## Hands and input

Standard SIK Interactables handle grab and drag on the two parts. Moving the hand right or down turns the isolator toward OFF. Left or up turns it back. Moving along the rail slides the plug. UI Kit buttons provide Start practice, Show me again, the stage choices, Start over, the lesson choice and recording. The ghost hand is SIK's own skinned hand mesh with a rim-light material. The Lens collects no camera, recognition, voice or network data. State is session-only.

## Sound

Generated offline with CLAD `build-sfx`: arrival, a low workshop hum, a tick, a lock-in, a block thud, step completion, record start and stop, and the finale with four rising chimes. Part sounds play from the part. (Assumption: these levels suit a quiet room. Not checked on device.)

## Done criteria (checkable with a mouse in Lens Studio Preview)

1. **Start state:** "SIMULATED PRACTICE RIG" and "Generic steps · not for real equipment" are readable on the bench. The rig arrives with an overshoot and a sound. The title, greeting and first instruction appear in order. The rig holds still when the camera steps sideways.
2. **Signature moment (Trace):** after **Start practice**, the ghost hand turns the isolator to OFF at the part, lets go and hands over. "Your turn" appears, and the isolator is back at ON.
3. **Mistake blocked in place:** grabbing the plug during step 1 shows the coral ring and the reason at the plug, plays the block sound, and the plug doesn't move. A short turn stays put and shows "Keep turning: line it up with OFF".
4. **Show me again:** the ghost replays the current step at the part, then hands back.
5. **Trace round:** OFF, OUT, IN and ON in order complete the round. Each step shows "Done · …", plays the lock-in sound and lights its pip.
6. **Follow:** the ghost leads ahead of the learner. Its opacity falls toward 8% while the learner keeps up, it turns gold when in step, and it returns when the learner stalls. "The ghost is letting go" shows once.
7. **From memory:** no ghost appears until a slip. A slip shows the block and a faint ghost whisper that leaves the real part unmoved.
8. **Summary and finale:** "From memory complete", "4 / 4 steps · 1 retry" and the step to watch, with that pip amber. The finale plays four rising chimes. **Start over** resets both parts.
9. **Lesson library:** choosing Lesson 2 relabels the rig as a valve (SHUT / OPEN) and a hose coupling (OFF / ON), and its steps run through the same three stages.
10. **Record a lesson:** an expert run of the steps is recorded. On playback, the ghost repeats each recorded move on the right part, in the recorded direction and with the recorded motion, through Trace, Follow and From memory. Nothing is saved after the session ends.

Each criterion is mapped to LEAF checkpoints and Preview captures in [VERIFICATION.md](../VERIFICATION.md).

## Out of scope (future directions)

Real equipment, live connections, recognition of real parts, and any safety-critical or electrical instruction. Saving or sharing recordings beyond one session. Medical procedures, first-response orientation and remote guidance are possible future directions only. They would need qualified oversight and validation.

## Risks and open questions

- Hand-tracked grabbing, comfort and legibility on physical Spectacles haven't been tested.
- The forgiving turn mapping (right or down means clockwise) suits a mouse. Check it with real hands.
- The Follow fade tuning was set in Preview with a mouse. Real hands may need different thresholds.
- Ghost readability against bright real rooms is untested.
- A recording captures the part, direction and motion curve, not the expert's finger pose. The ghost's grip pose comes from the engine. (Assumption: that's enough for these simple moves.)

## Build notes for CLAD

Build for Spectacles with SIK and UI Kit. Keep lessons as data. Keep every stand-in labeled. Use LEAF for all mouse-checkable criteria, and confirm placement and legibility visually in Lens Studio Preview.
