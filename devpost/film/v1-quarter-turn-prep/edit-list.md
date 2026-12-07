# Quarter Turn: edit list (about 150 s)

Raw footage doesn't exist yet. Every `RAW@` window below is a **placeholder** for a one-sitting
recording made in shot-list order (story-brief.md). When the raw file arrives, scrub to each
"cut in on" and "cut out on" event, then write the real times into the `cuts` block at the bottom.
`assemble.sh` reads that block and the `narration` block directly, so this file is the only place
to change timings.

On-screen text is quoted exactly as `lens-source/QuarterTurn.ts` and `lens-source/Lessons.ts` set it.
The status and summary lines use two spaces either side of "·" in code (`"Recording  ·  "`), which
reads as a single spaced dot on screen.

## Beats → raw windows

| Seg | Film | Beat | Raw window (placeholder) | Cut in on | Cut out on |
|---|---|---|---|---|---|
| S1 | 0:00–0:06 | 1 Arrival | RAW@00:00–00:06 | First frame after the Lens reset, with the rig still tiny (it grows in over 0.9 s with an overshoot) | About 1.8 s after the intro appears: status "Lesson 1 of 2 · Isolate & reseat", prompt "Isolate, unplug, reseat, restore". Order on screen: "Quarter Turn" (0.7 s), "Learn it from a ghost hand." (2.4 s), intro (4.2 s) |
| S2 | 0:06–0:30 | 2–3 Hero, then let go | RAW@00:08–00:32 | 0.5 s before the "Start practice" click | 1.5 s after the learner's lock-in: gold ring and "Done · OFF". In between: "Trace · step 1 of 4", "Watch: Turn the isolator OFF", ghost turns it with the path and a tick, part snaps back to ON, "Your turn" |
| S3 | 0:30–0:38 | 4 Blocked | RAW@00:40–00:48 | Separate take on step 1 ("Turn the isolator OFF"): 0.3 s before grabbing the COUPLER plug | 3 s after the coral text "Isolator is still ON. / Turn it OFF before the plug." with the shake and block thud. No VO |
| S4a | 0:38–0:55 | 5 Twist: record | RAW@00:55–01:12 | The intro panel ("Lesson 1 of 2 · Isolate & reseat") with the "Record a lesson" button visible. Click it at about +7.5 s | Fourth move done: "Step 4 · ON", status "Recording · 4 steps", prompt "Next step, or save". Moves show "Step 1 · OFF", "Step 2 · OUT", "Step 3 · IN" in turn |
| S4b | 0:55–1:00 | 5 Save | RAW@01:14–01:19 | 0.5 s before the "Save lesson" click | 3 s after "Saved · the ghost will teach it" with status "Lesson 3 of 3 · Your lesson · 4 steps" |
| S5 | 1:00–1:15 | 6 Recording teaches back | RAW@01:20–01:35 | 0.5 s before the "Start practice" click on the recorded lesson | The ghost has replayed the recorded move on step 1 ("Watch: Turn the isolator OFF") and moved on to step 2 ("Pull the coupler OUT"). Cut before "Your turn" if you can, so the beat stays about the ghost |
| S6a | 1:15–1:33 | 7 Follow, fading | RAW@02:05–02:23 | 0.5 s before the "Follow the ghost" click (after "Trace complete · 4 / 4", "Now follow the ghost") | 3 s after the prompt "The ghost is letting go" appears (it shows for 2.6 s once the ghost is faint). The ghost turns gold while in step |
| S6b | 1:33–1:45 | 7 Stall, ghost returns | RAW@02:30–02:42 | The learner holds the part and stops moving | The ghost is back at full strength and the step locks in ("Done · …") |
| S7 | 1:45–2:05 | 8 From memory | RAW@02:55–03:15 | 0.5 s before the "Try from memory" click ("Follow complete · 4 / 4", "Now from memory?") | 2 s after the step after the slip locks in. Inside: "From memory · no ghost · 0 / 4", "What comes next?", one wrong-part grab (coral reason, block thud), then the faint whisper hand (2.4 s) |
| S8 | 2:05–2:20 | 9 Payoff and finale | RAW@03:25–03:40 | 2 s before the last step locks in | Hold. The last lock-in starts **both** the summary ("From memory complete", "4 / 4 steps · 1 retry", amber "Retry at step N · …") **and** the finale: 4 gold ring bursts 0.28 s apart over rising chimes, finished by about +1.6 s |
| S9 | 2:20–2:30 | 10 Close | RAW@03:40–03:50 | Continues S8: the rig at rest with the summary and "Start over" visible | Fade to black over the last 1.5 s. The closing caption overlays from +1.0 s |

Total: 150 s. The story brief says the summary comes, then the finale. In the build they start on
the same frame, so "Four steps. One retry." (vo_09) goes **after** the chimes, not between them.

**Take requirements this cut depends on:**
- S4a–S8 use the recorded lesson (four steps: OFF, OUT, IN, ON on Lesson 1's rig).
- S7 needs exactly one slip, so the summary reads "4 / 4 steps · 1 retry" and matches vo_09.
  With a different count, regenerate vo_09 (`narration/lines.tsv`, then `narration/generate.sh`).
- S6 needs one clean run long enough for "The ghost is letting go", then one stall.

**Optional beat 8b (LEAF panel, about 10 s):** add a row `S8b RAW <in> <out>` between S7 and S8 in
the cuts block, and a narration row `vo_11_optional.wav S8b 1.0`. Then remove 10 s elsewhere
(for example, trim S6a and S7 by 5 s each) to stay near 150 s.

## Narration

Voices: gpt-4o-mini-tts on Azure Foundry. Learner: `coral`. Expert: `ash`. Calm, warm and
unhurried by instruction (see story-brief.md). The words were checked by transcription and match
the script exactly. The offset counts from the segment's cut-in. Durations come from ffprobe.

| File | Voice | Line | Dur (s) | Segment + offset | Film time | Lands on |
|---|---|---|---|---|---|---|
| vo_01.wav | learner | "Day one. I don't know which one goes first." | 3.80 | S2 +1.0 | 0:07.0 | Right after "Start practice", as the ghost reaches the isolator. Done before the tick at OFF |
| vo_02.wav | learner | "It showed me… Then it let go." | 3.95 | S2 +14.5 | 0:20.5 | "Your turn" appearing (adjust the offset to that frame) |
| vo_03.wav | expert | "I've done this a thousand times. I can't stand next to every new starter." | 6.40 | S4a +0.8 | 0:38.8 | Over the lesson panel |
| vo_04.wav | expert | "So I do it once." | 2.45 | S4a +7.6 | 0:45.6 | The "Record a lesson" click and record-start sound |
| vo_05.wav | expert | "And it teaches it back… My moves, on the part." | 4.60 | S5 +1.5 | 1:01.5 | The ghost starting the recorded move |
| vo_06.wav | learner (quiet) | "It leads. I keep up… It fades." | 3.95 | S6a +9.0 | 1:24.0 | "The ghost is letting go" (place it 0.3 s after the text appears) |
| vo_07.wav | learner | "Then no ghost at all." | 3.10 | S7 +0.5 | 1:45.5 | The "Try from memory" click |
| vo_08.wav | learner | "Just once. Then it lets me do it." | 3.70 | S7 +12.0 | 1:57.0 | Right after the whisper hand fades |
| vo_09.wav | learner | "Four steps. One retry." | 3.75 | S8 +4.0 | 2:09.0 | After the four chimes finish, over the "4 / 4 steps · 1 retry" summary |
| vo_10.wav | learner | "Someone showed me once. Now I can show the next person." | 4.75 | S9 +1.0 | 2:21.0 | The caption fading in |
| vo_11_optional.wav | expert | "We planned it, built it and tested it with AI agents inside Lens Studio." | 6.85 | not used | — | Beat 8b only |

Spoken total (vo_01–vo_10): **40.45 s** over 150 s, about 27%. The Lens's own text and sounds carry the rest.
Each clip ends with about 0.6 s of tail silence, which is already counted in the duration.

## Sound

- **Bed:** the raw recording's own audio: the workshop hum (looped in the Lens at 0.25), arrival
  chime, ticks, lock-ins, block thud, record start and stop, and the finale chimes. It is kept for
  the whole film, with a 20 ms fade at every cut to avoid clicks.
- **Ducking:** a sidechain compressor keyed from the narration ducks the bed by about 8–10 dB only
  while a voice is speaking (threshold 0.03, ratio 8, attack 20 ms, release 350 ms). Narration sits
  at −3 dB. The Lens's sounds come back to full level between lines. Keep the lock-ins, block
  thuds and finale chimes clear of narration. The offsets above already avoid them.
- **Music:** none by default. The hum is the bed, as the brief asks. If the lead wants a pad under
  S8–S9, add one licence-clean track (for example, from `ls-clad:build-music`) as `MUSIC=path`.
  assemble.sh mixes it at −24 dB under the bed, faded in over 2 s from the S8 cut-in. Disclose it
  in AUDIT.md.
- **Loudness:** the final mix is normalised to −16 LUFS integrated, −1.5 dBTP, with two-pass loudnorm.
- **Picture:** 1920×1080, 30 fps, H.264 High, CRF 18, yuv420p, AAC 192 kb/s, faststart. Hard cuts.
  A 0.5 s fade in from black at the start and a 1.5 s fade out at the end. The closing caption is
  `caption.png` (rendered by `make_caption.py`), overlaid from S9 +1.0 with a 0.8 s fade.

## Machine-readable blocks (assemble.sh reads these)

Times are `mm:ss.s` in the source file. `src` is `RAW` (the `RAW=` file), or a path to a separate
take. Lines starting with `#` are skipped.

```cuts
# seg  src  in        out
S1     RAW  00:00.0   00:06.0
S2     RAW  00:08.0   00:32.0
S3     RAW  00:40.0   00:48.0
S4a    RAW  00:55.0   01:12.0
S4b    RAW  01:14.0   01:19.0
S5     RAW  01:20.0   01:35.0
S6a    RAW  02:05.0   02:23.0
S6b    RAW  02:30.0   02:42.0
S7     RAW  02:55.0   03:15.0
S8     RAW  03:25.0   03:40.0
S9     RAW  03:40.0   03:50.0
```

```narration
# file          seg  offset_s
vo_01.wav       S2   1.0
vo_02.wav       S2   14.5
vo_03.wav       S4a  0.8
vo_04.wav       S4a  7.6
vo_05.wav       S5   1.5
vo_06.wav       S6a  9.0
vo_07.wav       S7   0.5
vo_08.wav       S7   12.0
vo_09.wav       S8   4.0
vo_10.wav       S9   1.0
```

```caption
# file         seg  offset_s
caption.png    S9   1.0
```
