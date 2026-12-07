#!/usr/bin/env bash
# Light QC on the Mac: duration, loudness, contact sheet, transcription (Foundry). Usage: bash check.sh final.mp4 outdir
set -euo pipefail
F=$1; O=${2:-$(dirname "$F")/qc}; mkdir -p "$O"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact "$F"
nice -n 15 ffmpeg -hide_banner -nostdin -threads 2 -i "$F" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -A8 Summary | grep -E 'I:|Peak|LRA:'
nice -n 15 ffmpeg -hide_banner -nostdin -loglevel error -y -threads 2 -i "$F" -vf "fps=1/6,scale=480:-2,tile=5x6" -frames:v 1 "$O/contact.png"
nice -n 15 ffmpeg -hide_banner -nostdin -loglevel error -y -i "$F" -vn -ac 1 -ar 16000 -b:a 48k "$O/audio.mp3"
set +x; source ~/.config/azure-burst/foundry.env
curl -s "https://${AZURE_FOUNDRY_RESOURCE}.openai.azure.com/openai/deployments/gpt-4o-transcribe-diarize/audio/transcriptions?api-version=2025-04-01-preview" \
  -H "api-key: $AZURE_FOUNDRY_KEY" -F file=@"$O/audio.mp3" -F response_format=json -F chunking_strategy=auto > "$O/transcript.json"
python3 -c "import json,sys; print('TRANSCRIPT:', json.load(open('$O/transcript.json')).get('text'))"
