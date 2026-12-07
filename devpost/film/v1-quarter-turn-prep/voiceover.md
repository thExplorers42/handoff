# Quarter Turn voiceover script (about 150 s)

Spoken words only. Quoted Lens text appears on screen in the Lens and isn't read aloud. Every quoted
label matches `lens-source/QuarterTurn.ts` and `lens-source/Lessons.ts`. In code, status lines put two
spaces either side of "·". Two voices: the **Learner** and the **Expert**. Both are AI voices
(gpt-4o-mini-tts: learner `coral`, expert `ash`; see story-brief.md). The rendered clips are in
`narration/` (vo_01–vo_10), with timings in `edit-list.md`.

**[0:00]** *(No voice. The rig grows in over about 0.9 s with an overshoot, an arrival chime and the hum.
On screen: "Quarter Turn", then "Learn it from a ghost hand." at about 2.4 s, then at 4.2 s the intro:
"Lesson 1 of 2 · Isolate & reseat", "Isolate, unplug, reseat, restore", with the buttons
"Start practice", "Next lesson" and "Record a lesson".)*

**[0:06]** *(Click "Start practice". On screen: "Trace · step 1 of 4", "Watch: Turn the isolator OFF".)*
**[0:07] Learner** (vo_01): Day one. I don't know which one goes first.
*(Silence while the ghost turns the isolator to OFF along its path. Let the tick land.)*

**[0:20] Learner** (vo_02): It showed me. *(beat)* Then it let go.
*(On screen: "Your turn". The learner turns it. Lock-in: gold ring, "Done · OFF".)*

**[0:30]** *(3 s of silence. The learner grabs the COUPLER too early. It shakes. Coral text:
"Isolator is still ON. / Turn it OFF before the plug." Block thud.)*

**[0:38] Expert** (vo_03): I've done this a thousand times. I can't stand next to every new starter.
*(beat)*
**[0:45] Expert** (vo_04): So I do it once.
*(Click "Record a lesson". On screen: "Recording · 0 steps", "Do the steps once, in order". The expert
does the four moves: "Step 1 · OFF", "Step 2 · OUT", "Step 3 · IN", "Step 4 · ON". Click "Save lesson".
On screen: "Saved · the ghost will teach it" and "Lesson 3 of 3 · Your lesson · 4 steps".)*

**[1:01] Expert** (vo_05): And it teaches it back. *(beat)* My moves, on the part.
*(Click "Start practice". "Watch: Turn the isolator OFF". The ghost replays the recorded motion.)*

**[1:15]** *(Click "Follow the ghost". On screen: "Follow · step 1 of 4". The ghost leads, fades and turns
gold while in step. Then "The ghost is letting go".)*
**[1:24] Learner** *(quiet)* (vo_06): It leads. I keep up. *(beat)* It fades.
*(One stall: the ghost comes back.)*

**[1:45]** *(Click "Try from memory". On screen: "From memory · no ghost · 0 / 4", "What comes next?")*
**Learner** (vo_07): Then no ghost at all.
*(The slip: wrong part, coral reason, block thud. The faint whisper hand.)*
**[1:57] Learner** (vo_08): Just once. Then it lets me do it.

**[2:05]** *(The last lock-in starts the summary and the finale together: "From memory complete",
"4 / 4 steps · 1 retry", "Retry at step N · …". There are 4 gold ring bursts over rising chimes. Let them
play out, about 1.6 s.)*
**[2:09] Learner** (vo_09): Four steps. One retry.

**[2:21] Learner** (vo_10): Someone showed me once. Now I can show the next person.

*(Caption over a real frame: Quarter Turn · learn it from a ghost hand, teach it by doing it once. Fade out.)*

---

**Optional design-process line** (beat 8b, about 10 s, over the LEAF panel; clip `vo_11_optional.wav`,
6.85 s, expert voice): "We planned it, built it and tested it with AI agents inside Lens Studio."

About 90 spoken words, 40.45 s of rendered speech (vo_01–vo_10). The Lens's own text and sounds
carry the rest. No medical, electrical-safety or real-equipment claims, and no claim of device testing.
vo_09 assumes the take ends with exactly one retry. If it doesn't, edit `narration/lines.tsv` and
run `narration/generate.sh`.
