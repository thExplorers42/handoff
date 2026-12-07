# Quarter Turn film: audit and disclosures

These go in the upload text and the Devpost description, never inside the film.

## AI use
- **Narration is an AI voice.** Azure AI Foundry `gpt-4o-mini-tts`: learner voice `coral`, expert
  voice `ash`, styled by instruction as calm, warm and unhurried. Script: `voiceover.md`. Lines:
  `narration/lines.tsv`. Regenerate with `narration/generate.sh`. The words were checked by machine
  transcription (`gpt-4o-transcribe-diarize`) and match the script exactly. The "learner" and
  "expert" are characters, not real people.
- **No AI music or AI picture.** The only sound bed is the Lens's own audio (hum, chimes, ticks,
  block thud), whose sounds were made with `ls-clad:build-sfx` (see `evidence/audio/SOUNDS.md`).
  If a music pad is added later with `MUSIC=`, record its source here.
- **Closing caption** is a static PNG (`caption.png`, from `make_caption.py`, Avenir Next).

## How the footage was made
- **Input:** a mouse in Lens Studio Preview (grab and drag through the Preview's simulated hand),
  not real hands and not on glasses. The "expert" and "learner" are the same operator.
- **Simulated room:** the background is Lens Studio's built-in "Evening Room" preview scene. No
  camera footage of a real room.
- **Simulated rig:** labeled "SIMULATED PRACTICE RIG · Generic steps · not for real equipment".
  The procedures are generic and fictional. There are no electrical-safety or real-equipment claims.
- **Not tested on device.** Everything shown runs in Lens Studio Preview only. Not tested on Spectacles.
- **Editing:** hard cuts between unedited stretches of real Preview footage (see `edit-list.md`), with
  no speed-ups and no frame edits. The recorded lesson shown is a real recording made in Preview and
  played back by the Lens. Recordings last for the session only.
- **Audio processing:** narration at −3 dB over the raw Lens audio, which is sidechain-ducked
  under speech, then normalised to −16 LUFS (`assemble.sh`).

## Open items for the lead
- [ ] A human listens to the narration and to the final cut.
- [ ] Confirm the mouse was hand-driven (not scripted) in the recorded take.
- [ ] Confirm the take's summary reads "4 / 4 steps · 1 retry" (vo_09 says "One retry").
- [ ] If beat 8b (LEAF panel) is used, add: "planned, built and tested with AI agents (CLAD, Lens Studio MCP, LEAF)".
