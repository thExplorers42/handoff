# Story brief: Quarter Turn (draft, not yet approved by Saurabh; voice chosen, post kit ready)

**Project in one line** (checked against the build brief and `lens-source/QuarterTurn.ts`): a Spectacles Lens where a ghost hand teaches a hands-on procedure on a labeled simulated rig, then lets go in three stages (Trace, Follow, From memory). An expert can record a new lesson by doing the steps once, and the ghost teaches it back to the next learner.

## The six answers
1. **Whose moment?** (Assumption, no real person.) Two people. A new starter on day one, hands hovering over the bench, not sure which part goes first. And the one colleague who knows the steps by heart, but can't stand beside every new starter.
2. **Why today's options fail them:** a video is someone else's hands, somewhere else, at someone else's speed. It never says "not that one, not yet". And the expert can't be cloned: every new person means teaching it all again.
3. **The reframing insight** (the line to repeat): *"Learn it from a ghost hand. Teach it by doing it once."*
4. **What makes it real:** unedited Lens Studio Preview footage of the real Lens, with its own sounds (tick, lock-in, block thud, chimes). The recording beat is a real recording made in Preview and played back by the Lens. No statistics, so nothing to source.
5. **The one strong example, start to finish:** Lesson 1. The ghost teaches, then lets go. An expert records a lesson once. The ghost teaches that recording back through Follow, and the learner finishes from memory to the summary and finale.
6. **How the person ends:** the learner finishes on their own. The ghost isn't there. The finale chimes. Closing line: *"Someone showed me once. Now I can show the next person."*

## Choices
- **Hook shape:** the hero moment first, with no setup: the ghost hand turns the isolator, then lets go. The twist lands inside 30–60 s: the ghost's next lesson comes from a person, recorded by doing it once.
- **Register and music:** calm and warm, a little tense at the hook. Let the Lens's own workshop hum be the bed. No music by default. `assemble.sh` can add a soft pad under S8–S9 with `MUSIC=path`; if one is used, disclose it in AUDIT.md.
- **Voice (chosen):** AI narration, Azure Foundry `gpt-4o-mini-tts`, styled as calm, warm, unhurried and mid-pitch, with no announcer tone. **Learner: `coral`** (warm, mid-pitch). **Expert: `ash`** (steady, warm). Two voices make the twist land: the next lesson comes from a different person. To use one voice for both, run `EXPERT_VOICE=coral bash narration/generate.sh`. The clips (vo_01–vo_10, 40.45 s in total) were checked word for word by transcription. A human still needs to listen to them. A human recording can replace any clip under the same file name.
- **Narration share:** about 35%. The Lens's own text and sounds carry the handover ("Your turn"), the block ("Isolator is still ON…"), "The ghost is letting go", and the summary. Stay silent over those.
- **Tech in the story?** No. CLAD, MCP and LEAF go in the README and the description. If the lead wants a design-process beat (SUBMISSION.md suggests one), use the optional 10 s beat 8b.
- **Nearest reference:** the Aevy short. Borrow the cold open inside the moment, one insight, and ending on the person.
- **Real-world footage:** none. Only real Lens Studio Preview footage, recorded window-only.
- **Length target:** about 150 s, under the 3:00 cap. Enough for one full lesson without speed-ups.

## Beats → shots (about 150 s)
| # | Time | Beat | Line (VO, or the Lens's own text) | Picture: real Lens Studio Preview | Sound |
|---|---|---|---|---|---|
| 1 | 0–6 | Arrival | (none) | Shot A: the rig grows in on the bench in the Evening Room over about 0.9 s with its overshoot. "Quarter Turn", then "Learn it from a ghost hand." at about 2.4 s, then the intro at 4.2 s: "Lesson 1 of 2 · Isolate & reseat". | Lens arrival sound, hum |
| 2 | 6–20 | Hero: ghost teaches | VO: "Day one. I don't know which one goes first." Then silence. | Shot B: Start practice. The ghost hand reaches the isolator, turns it a quarter turn to OFF, with its path. | Tick at OFF |
| 3 | 20–30 | Lets go | Lens text: "Your turn". VO: "It showed me. Then it let go." | Shot B continues: ghost withdraws, part back at ON, "Your turn". Learner turns it. Lock-in. | Lock-in |
| 4 | 30–38 | Blocked at the part | No VO for 3 s. Lens text: "Isolator is still ON. Turn it OFF before the plug." | Shot C: grab the plug too early. It shakes, coral ring, reason. | Block thud |
| 5 | 38–58 | Twist: whose hand? | Expert VO: "I've done this a thousand times. I can't stand next to every new starter." Then: "So I do it once." | Shot D: lesson library, then Record a lesson. The expert does OFF, OUT, IN, ON with grab and drag. | Record start, ticks, record stop |
| 6 | 58–75 | The recording becomes the teacher | Expert VO: "And it teaches it back. My moves, on the part." | Shot E: playback. The ghost repeats the recorded moves (TRACE) on the rig. | Hum, ticks |
| 7 | 75–105 | Follow: the ghost fades | Lens caption: "The ghost is letting go". VO (learner, quiet): "It leads. I keep up. It fades." | Shot F: FOLLOW stage. Ghost a step ahead, fading 80% → 8%, gold when in step. One stall: it comes back. | Lock-ins |
| 8 | 105–125 | From memory | VO: "Then no ghost at all." After the slip: "Just once. Then it lets me do it." | Shot G: FROM MEMORY. One slip, block, faint whisper. Learner finishes. | Block thud, then quiet |
| 8b | optional | Design process | VO: "We planned it, built it and tested it with AI agents inside Lens Studio." | Shot I: LEAF panel running a scenario in the Lens Studio window. Cut if time is short. | |
| 9 | 125–140 | Payoff and finale | Lens text: "4 / 4 steps · 1 retry". VO: "Four steps. One retry." | Shot H: the last lock-in starts the summary ("From memory complete", "4 / 4 steps · 1 retry") and the finale (4 gold ring bursts, rising chimes) on the same frame. The VO goes after the chimes. | Four chimes |
| 10 | 140–150 | Close | VO: "Someone showed me once. Now I can show the next person." Caption on a real frame: "Quarter Turn · learn it from a ghost hand, teach it by doing it once" | Hold on the rig after the finale; optional quick cut to Lesson 2 (pump valve) on the same rig. | Hum out |

Note: beat 5–6 shows Lesson 1 being recorded. If the lead prefers, record Lesson 2's steps instead, so the viewer sees a new lesson. Pick one and keep it the same through beats 5–9.

## Shot list for one sitting
Record only the Lens Studio window with a ScreenCaptureKit window filter or Lens Studio's own capture. Never region or full-screen capture. Check every frame before keeping it. Use the Evening Room preview scene. Make the Preview panel as large as possible (about 1080p). Mouse input by hand, at a natural pace. No speed-ups.

| Shot | What to do | Keep | Beats |
|---|---|---|---|
| A | Reset the Lens. Hold the camera still. Let the rig arrive and the onboarding play out. | 8 s | 1 |
| B | Start practice. Let the ghost demo the first step. Wait for "Your turn". Turn the isolator to OFF. | 25 s | 2–3 |
| C | On step 2's setup, or after a reset, grab the plug while the isolator is ON. Hold 3 s on the reason. | 8 s | 4 |
| D | From the intro panel ("Lesson 1 of 2 · Isolate & reseat"), click "Record a lesson" ("Recording · 0 steps"). Do OFF, OUT, IN, ON with steady, clear moves ("Step 1 · OFF" … "Step 4 · ON"). Click "Save lesson": "Saved · the ghost will teach it", "Lesson 3 of 3 · Your lesson · 4 steps". | 25 s | 5 |
| E | Click "Start practice" on the recorded lesson. Let the ghost run the recorded moves in TRACE. | 20 s | 6 |
| F | Click "Follow the ghost". Keep up for most steps so the ghost fades, turns gold and shows "The ghost is letting go". Stall once so it returns. | 30 s | 7 |
| G | Click "Try from memory". Slip exactly once on purpose, so the summary reads "1 retry". Let the whisper play. Finish. | 25 s | 8 |
| H | Let the summary and finale play fully. Hold 3 s after. | 12 s | 9–10 |
| I (optional) | The LEAF panel running a scenario, Lens Studio window only. | 10 s | 8b |
| J (optional) | Lesson 2 selected, the rig relabeled SHUT / OPEN. | 5 s | 10 |

Raw recording path: TODO(lead). Then run `RAW=<path> devpost/film/assemble.sh --burst`, with timings from `edit-list.md`. Keep each shot as a separate take if you can (the `src` column in edit-list's cuts block takes per-take files).

## Disclosures (for the upload text and AUDIT.md, never in the film)
- **AI voice and music:** the narration is AI-generated (Azure `gpt-4o-mini-tts`, voices `coral` and `ash`). No music by default. See AUDIT.md.
- **Input:** mouse input in Lens Studio Preview, not hands. Shots are joined with hard cuts and nothing is sped up (see AUDIT.md). TODO(lead): confirm the mouse was hand-driven once recorded.
- **Simulated room:** the background is Lens Studio's built-in "Evening Room".
- **Staged roles:** the "expert" and "learner" are roles played by the same operator in Preview.
- **Sample data:** the procedures are generic and fictional. No real equipment.
- **Device:** not tested on Spectacles.

## Stranger test (fill in after the cut)
- Problem felt within about 10 s?
- One repeatable line?
- One example seen through to the payoff?
- Twist still a surprise?
- Not yet listened to by a human: the whole film. The narration is voiced (AI, checked by transcription only). Nothing has been recorded yet.
