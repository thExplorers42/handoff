# Story brief: Handoff (split-screen relay cut)

**Name:** Handoff. **Tagline:** "Skills, passed hand to hand." (Project folder: Quarter Turn.)
The previous single-track brief (Quarter Turn, narrated) is kept in `v1-quarter-turn-prep/`.

**Project in one line** (checked against `lens-source/QuarterTurn.ts`, `Lessons.ts`, `QuarterTurnFilm.ts`): a Spectacles Lens where a
ghost hand teaches a hands-on procedure on a labeled simulated rig and lets go in three stages (Trace, Follow, From memory). An
expert records a new lesson by doing it once, and the ghost teaches that recording to the next person.

## The six answers
1. **Whose moment?** A new starter on day one, at a bench, not sure which part goes first. And the one expert who can't stand
   beside every new starter.
2. **Why today's options fail:** a video is someone else's hands, somewhere else; it never says "not that one, not yet". And the
   expert can't be cloned: every new person means teaching it all again.
3. **The insight:** the expert's hands become the teacher. Do it once; the ghost passes it on. ("Skills, passed hand to hand.")
4. **What makes it real:** one continuous Lens Studio Preview recording of the real Lens, with its own sounds (tick, lock-in,
   block thud, chimes). The recorded lesson is really recorded and played back by the Lens. No statistics.
5. **The one example, start to finish:** the expert records OFF · OUT · IN · ON; the ghost replays those exact moves to the
   learner in Trace, fades in Follow, disappears in From memory, and the learner finishes: "4 / 4 steps · 1 retry".
6. **How it ends:** the learner finishes alone; four gold chimes. "Someone showed me once. Now I can show the next person."
   Then: **pass it on.**

## Choices
- **Format (coordinator-assigned):** split-screen relay. LEFT = the expert recording the lesson. RIGHT = the learner following
  the ghost. Time-aligned per move, so the same move happens on both sides. Distinct from the four sibling films.
- **Hook:** a person in a moment within 10 s: the ghost turns the isolator, "Your turn", then the out-of-order grab is blocked.
- **Register:** upbeat workshop rhythm. Kinetic, minimal. A 112 bpm marimba/pluck bed with a light kick and shaker, ducked under
  the Lens's own sounds and the three VO lines.
- **Voice:** three lines only, AI (Foundry `gpt-4o-mini-tts`, learner `coral`, expert `ash`), reused from the earlier
  transcription-checked set (vo_01, vo_03+vo_04, vo_10). No ElevenLabs key was present in the environment.
- **Narration share:** ~10%. Kinetic type and the Lens's own text carry the rest.
- **Tech in the story?** Only as a 12 s "built with CLAD" montage at the end (winners' pattern): design brief → Lens Studio MCP
  build → LEAF 3/3 runs, 12 checkpoints → before/after.
- **Length:** target 2:10–2:30, hard cap 3:00. No speed-ups planned; split halves are aligned by holding the shorter side's last
  frame (a freeze, disclosed), never by speeding up.

## Beats (≈ 2:20)
| # | Time | Beat | Picture (real Preview, cropped from the window) | Type / VO | Sound |
|---|---|---|---|---|---|
| 1 | 0:00–0:14 | **Hook: day one** | Take A, centred: Start practice, the ghost turns the isolator OFF, "Your turn" | VO1 learner: "Day one. I don't know which one goes first." Type: DAY ONE. | Lens hum, tick; music enters soft |
| 2 | 0:14–0:26 | **Not that one. Not yet.** | Take A: grab the plug early → shake, coral "Isolator is still ON…"; learner turns it OFF → gold ring "Done · OFF" | Type: NOT THAT ONE. / NOT YET. | Block thud, lock-in |
| 3 | 0:26–0:36 | **The expert** | Take B: intro, "Record a lesson" pressed | VO2 expert: "I've done this a thousand times. I can't stand next to every new starter." + "So I do it once." Type: DO IT ONCE. | Music lifts |
| 4 | 0:36–1:12 | **The relay (split)** | LEFT: record OFF, OUT, IN, ON (pips light, "Recording · N steps"). RIGHT: Trace — the ghost replays the expert's moves, "Your turn", learner repeats. Aligned per step | Header type: EXPERT · records ◀ ▶ LEARNER · follows. Per step: 1 OFF · 2 OUT · 3 IN · 4 ON | Lens ticks both sides (right side audio), music |
| 5 | 1:12–1:20 | **Saved** | LEFT: "Saved · the ghost will teach it" / "Lesson 3 of 3 · Your lesson · 4 steps"; RIGHT: "Trace complete" | Type: HIS HANDS. HER TURN. (no — keep neutral:) THEIR HANDS. YOUR TURN. | |
| 6 | 1:20–1:45 | **The ghost lets go** | Full: Follow — ghost leads, fades, "The ghost is letting go", one stall brings it back | Type: IT LEADS. · IT FADES. | |
| 7 | 1:45–2:05 | **From memory** | Full: no ghost; one slip → block + faint whisper; finish | Type: NO GHOST. | Thud, lock-ins |
| 8 | 2:05–2:15 | **Payoff** | Summary "From memory complete · 4 / 4 steps · 1 retry", 4 gold bursts, rising chimes | VO3 learner: "Someone showed me once. Now I can show the next person." | Chimes |
| 9 | 2:15–2:28 | **Built with CLAD** | Cards: design brief → Blender rig preview → before/after → LEAF log 3/3 + 12 checkpoints → lens-eval overview | Type: PLANNED · BUILT THROUGH LENS STUDIO MCP · TESTED WITH LEAF | music |
| 10 | 2:28–2:34 | **Pass it on** | End card over a real finale frame | HANDOFF · Skills, passed hand to hand. · pass it on. | music out |

## Disclosures (upload text and AUDIT.md only, never in the film)
See `AUDIT.md`. Key ones: input is LEAF's scripted simulated hand in Lens Studio Preview (`QuarterTurnFilm.ts`); "expert" and
"learner" are roles, not people; simulated room ("Evening Room") and simulated rig; AI voice and generated music; held frames in
the split-screen; not tested on Spectacles.
