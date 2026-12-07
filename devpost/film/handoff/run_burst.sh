#!/usr/bin/env bash
# Render the Handoff film on a temporary Azure VM.   RAW=/path/handoff-raw.mov bash run_burst.sh [outdir]
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
: "${RAW:?set RAW}"; OUTDIR=${1:-$HERE/out}
STAGE=$(mktemp -d)/handoff; mkdir -p "$STAGE"
rsync -a --exclude out --exclude '._*' --exclude .DS_Store "$HERE/build.py" "$HERE/cut.json" "$HERE/music_bed.wav" "$HERE/cards" "$HERE/vo" "$HERE/v2vo" "$STAGE/"
mkdir -p "$OUTDIR"
burst run -s "${BURST_SIZE:-d16}" -t "${BURST_TTL:-40}" -i "$STAGE" -i "$RAW" -o "$OUTDIR" -- \
  "python3 \$IN/handoff/build.py --raw \$IN/$(basename "$RAW") --out \$OUT --preset slow --threads 0 && rm -f \$OUT/seg_*.mkv \$OUT/cat.mkv \$OUT/mix_pre.wav"
