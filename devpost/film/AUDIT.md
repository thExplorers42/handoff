# Handoff film: audit and disclosures

Film: `devpost/video/final.mp4`. Sources: `devpost/film/handoff/` (`cut.json` is the edit, `build.py` renders it,
`run_burst.sh` runs it on a temporary Azure VM, `gen_cards.py` makes the type and montage cards, `music.py` the bed).
The earlier single-track "Quarter Turn" prep is kept in `devpost/film/v1-quarter-turn-prep/`.
These disclosures go in the upload description and the Devpost write-up, **never inside the film**.

## How the footage was made
- **One window-only recording** of the Lens Studio window (`evidence/recording/handoff-raw.mov`), cropped to the Preview panel.
  No region or full-screen capture.
- **Input is scripted.** The "hands" in the Lens are LEAF's simulated hand in Lens Studio Preview, driven by the film takes in
  `lens-source/QuarterTurnFilm.ts` (Take A and Take B). Nobody's real hands, no glasses.
- **The "expert" and the "learner" are roles**, both played by that scripted input in the same Preview session. Not real people.
- **The recorded lesson is real:** Take B records four moves with the Lens's Record a lesson feature, and the Lens plays that
  recording back as the ghost in Trace and Follow. Recordings last for the session only.
- **Simulated room and rig:** the background is Lens Studio's built-in "Evening Room" preview scene. The rig is labeled
  "SIMULATED PRACTICE RIG · Generic steps · not for real equipment"; the procedure is generic and fictional.
- **Not tested on device.** Everything shown ran in Lens Studio Preview. Not tested on Spectacles hardware.

## Editing
- Hard cuts between stretches of the one take. **No speed-ups, no slow motion.**
- **Split screen:** the left half (expert recording) and right half (learner in Trace) come from different moments of the same
  take, laid side by side and aligned per step. Where one side's step is shorter, **its last frame is held** until the other
  side finishes the same step. Nothing is retimed.
- **End card** sits on a held frame from the finale.
- Kinetic type, the split labels and the step tags are overlays added in the edit (Avenir Next), not Lens UI.
- **"Built with CLAD" montage** (end): real project files rendered as cards: `devpost/design-brief.md` (text rendered as a
  page), `tools/blender/out/preview.png` and `evidence/visual-upgrade/before-02-ghost-step1.png`, the real LEAF log lines from
  `evidence/rig/leaf-final-runs.log` (4/4 final runs passed, runs 1–3 the three-in-a-row sign-off, 12 checkpoints, per
  `VERIFICATION.md`), `evidence/lens-eval/overview.png` and `evidence/visual-upgrade/after-hand-rim-debug.png`.

## AI and generated media
- **Voice is AI (v2/v3).** ElevenLabs `eleven_v3`: narrator/expert voice "George" (JBFqnCBsd6RMkjVDRZzb), learner voice
  "Will" (bIHbv24MWmeRgasZH58o). Lines in `handoff/v2vo/lines.tsv`. v4 lines: "Her first week at the bench. The man who knew this machine retired on Friday… and everything his hands knew left with him." / "What if he had shown it once… and the ghost of his hands could teach her, forever?" / tail: "We planned it as a brief, built it with AI agents inside Lens Studio, and tested every step until it passed, three times in a row." / "One person shows it once. The next one learns it. Pass it on." The apprentice and the retired expert are illustrative characters, not real people. v1 used Azure `gpt-4o-mini-tts` (coral/ash).
- **Statistic (pain beat):** "3.8 million US manufacturing jobs to fill by 2033. About half could go unfilled." Source: Deloitte &
  The Manufacturing Institute, "Taking charge" (April 2024), https://themanufacturinginstitute.org/wp-content/uploads/2024/04/Digital_Skills_Report_April_2024.pdf,
  summarised by NAM: https://www.nam.org/study-manufacturing-in-u-s-could-need-up-to-3-8-million-workers-30626/ ("more than 1.9 million
  of the up to 3.8 million jobs … could go unfilled"). Checked on 8 Dec 2026 by reading the NAM page.
- **AI imagery (v3):** the two opening shots of the apprentice (`handoff/person/p1.png`, `p2.png`) are photoreal AI stills from
  Azure Foundry FLUX.2-pro, one illustrative character, animated with a slow push-in and grain. Not a real person or place.
- **Composed frames (v3):** the vision
  beat drifts across a wall of 14 real Preview frames from the same take, labelled "LESSON 001…" for illustration only (one recorded
  lesson exists). Stat, process, vision and end cards follow the Skills Atlas "conductor" craft (paper bench, lime marker, coral trail),
  set in Source Serif 4 and IBM Plex Mono (Google Fonts, OFL); `handoff/gen_v3.py`.
- **Music is generated** by an original algorithmic synthesiser written for this film (`handoff/music.py`, numpy; no samples,
  no AI model, no third-party music). Licence-clean.
- The Lens's own sounds (tick, lock-in, block thud, chimes, hum) were made with CLAD `ls-clad:build-sfx` (see `evidence/audio/SOUNDS.md`).
- The Lens itself was planned, built and tested with AI agents (CLAD through the Lens Studio MCP, LEAF), directed by the team.

## Audio
Lens audio from the take at 0 dB (split screen: learner side 0 dB, expert side −4 dB), music at −9 dB sidechain-ducked under the
voice, then two-pass `loudnorm` to −16 LUFS integrated, −1.5 dBTP.

## Source footage
- **Main take:** `evidence/recording/handoff-raw-2.mov` (98.4 s, 2048x1536, window-only ScreenCaptureKit recording of Lens Studio,
  recorded by the lead). Every shot in the film comes from this one take. Crop 780x900 at (1258,470): the Preview panel, below
  the green LEAF HUD line (which is excluded). No non-Lens-Studio content is in the crop.
- The lead confirms no speed-ups were applied to the recording; the edit applies none either.
- Earlier partial take `handoff-raw.mov` (froze after ~47 s) and `handoff-raw-a.mov` (intro only) are not used in the final cut.
  A cut made from the partial take is kept as `devpost/video/final_v1-partial-take.mp4` (52.6 s), fallback only.
- Shots used (raw seconds): hook 2.5–11.5; split L (record) 11.5–27.0 vs R (Trace) 27.0–54.0 in four step pairs; Follow 54–67;
  From memory 67–87.5 (the slip, block and whisper); summary and finale 87.5–96; end card on a held frame at 95.5.
- The film has no separate "blocked before the plug" beat in Trace; the block appears in From memory, after a slip.

## QC v3 (02:53 IST, 8 Dec 2026)
- `devpost/video/final.mp4`: 138.5 s (2:19), 1920x1080, 30 fps. −16.4 LUFS integrated, sample peak −1.1 dBFS.
- Transcription of the final mix (gpt-4o-transcribe-diarize, by section) matches all seven ElevenLabs lines word for word.
- Frames checked: AI apprentice stills, stat card, real Preview footage, library wall, process cards, end card. No HUD or other windows.
- v1 is kept as `devpost/video/final_v1.mp4` and `upload_v1.md`.

## QC v1 (02:20 IST, 8 Dec 2026)
- `devpost/video/final.mp4`: 97.3 s, 1920x1080, 30 fps H.264 + AAC 192k. Rendered on a burst VM (D16as_v5, about 4 min).
- Loudness: −16.8 LUFS integrated, sample peak −1.1 dBFS (two-pass loudnorm target −16 / −1.5 dBTP; measured on the AAC output).
- Speech checked by machine transcription (gpt-4o-transcribe-diarize) of the final mix: all three lines word for word.
  An earlier render put the last line on the finale chimes and it transcribed as "No one showed me…"; the line was moved 1.7 s later.
- Frames checked on a 1-per-6-s contact sheet: only the cropped Preview, type cards and montage cards; no LEAF HUD, no other windows.
- Split screen holds: each step pair runs as long as the longer (right, Trace) side; the left (record) side holds its last frame
  for the difference (about 2.5–4.5 s per step).
- `devpost/video/vo_track.wav` is the voice-only stem.


## Open items for the lead
- [ ] A human listens to the whole film once (music taste, mix balance). Nobody has listened to it; checks were by meter and transcription.
- [x] The take's summary reads "4 / 4 steps · 1 retry" (seen on frames at ~88–96 s).

## v4 (03:07 IST, 8 Dec 2026): 138.5 s, −16.2 LUFS, sample peak −0.5 dBFS; opening and tail narration checked by transcription
- Opening narration now matches the apprentice on screen ("Her first week…"); the retired expert is a separate, named-by-role man.
- The background around all Preview footage is the conductor paper bench (`cards/bg.png`), with kinetic type recoloured for a light ground.
- Narration added over the process cards and end card. v3 is kept as `devpost/video/final_v2.mp4`.
