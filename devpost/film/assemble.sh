#!/usr/bin/env bash
# Quarter Turn: cut and assemble the film from edit-list.md.
#
#   RAW=/path/raw.mov ./assemble.sh            # local, light: nice -n 15, ffmpeg -threads 2
#   RAW=/path/raw.mov ./assemble.sh --burst    # on a temporary Azure VM via `burst run`
#
# Reads the ```cuts, ```narration and ```caption blocks of edit-list.md (one source of truth).
# Pipeline: trim each segment -> scale/pad to 1920x1080@30 -> concat -> caption + fades;
# bed = raw audio (Lens hum and chimes), ducked by a sidechain from the narration;
# narration at -3 dB -> mix -> two-pass loudnorm to -16 LUFS / -1.5 dBTP -> H.264 + AAC MP4.
#
# Optional env: MUSIC=pad.wav (mixed at -24 dB from the S8 cut-in), EDIT=other-edit-list.md,
#   OUT=dir (default ./out), NAME=quarter-turn.mp4, W/H/FPS/CRF/PRESET, THREADS (0 = all),
#   TAKES_DIR (where non-RAW `src` paths in the cuts block are resolved; default: RAW's folder).
# Works with macOS bash 3.2 (no associative arrays).
set -euo pipefail

FILM=$(cd "$(dirname "$0")" && pwd)
EDIT=${EDIT:-$FILM/edit-list.md}
NARR_DIR=${NARR_DIR:-$FILM/narration}
W=${W:-1920}; H=${H:-1080}; FPS=${FPS:-30}; CRF=${CRF:-18}; PRESET=${PRESET:-slow}
THREADS=${THREADS:-2}
NAME=${NAME:-quarter-turn.mp4}
NICE=${NICE-nice -n 15}
: "${RAW:?set RAW=/path/to/raw-recording}"
[[ -f "$RAW" ]] || { echo "RAW not found: $RAW" >&2; exit 1; }
TAKES_DIR=${TAKES_DIR:-$(cd "$(dirname "$RAW")" && pwd)}

block() { awk -v b="$1" '$0=="```"b{f=1;next} f&&/^```/{f=0} f&&!/^[[:space:]]*#/&&NF' "$EDIT"; }
tosec() { awk -v t="$1" 'BEGIN{n=split(t,p,":"); s=0; for(i=1;i<=n;i++) s=s*60+p[i]; printf "%.3f", s}'; }
calc()  { awk "BEGIN{printf \"%.3f\", $*}"; }
src_path() { if [[ "$1" == RAW ]]; then echo "$RAW"; elif [[ "$1" == /* ]]; then echo "$1"; else echo "$TAKES_DIR/$1"; fi; }

# ---------------------------------------------------------------- burst mode
if [[ "${1:-}" == --burst ]]; then
  stage=$(mktemp -d); mkdir "$stage/film"
  # Ship the film folder without old outputs.
  rsync -a --exclude /out --exclude '._*' --exclude .DS_Store "$FILM/" "$stage/film/"
  ins=(-i "$RAW" -i "$stage/film")
  while read -r seg src a b; do
    [[ "$src" == RAW ]] && continue
    ins+=(-i "$(src_path "$src")")
  done < <(block cuts)
  [[ -n "${MUSIC:-}" ]] && ins+=(-i "$MUSIC")
  music_arg=""; [[ -n "${MUSIC:-}" ]] && music_arg="MUSIC=\$IN/$(basename "$MUSIC")"
  mkdir -p "$FILM/out"
  exec burst run -s "${BURST_SIZE:-d8}" -t "${BURST_TTL:-45}" "${ins[@]}" -o "$FILM/out" -- \
    "RAW=\$IN/$(basename "$RAW") TAKES_DIR=\$IN $music_arg THREADS=0 NICE= PRESET=$PRESET bash \$IN/film/assemble.sh"
fi

OUTDIR=${OUT:-$FILM/out}
mkdir -p "$OUTDIR/.work"
WORK="$OUTDIR/.work"
FF="$NICE ffmpeg -hide_banner -nostdin -y -loglevel ${LOGLEVEL:-error} -threads $THREADS"

# ---------------------------------------------------------------- read the edit
segs=(); starts=(); durs=(); args=(); fv=""; concat_in=""
t=0; i=0
while read -r seg src in out; do
  path=$(src_path "$src")
  [[ -f "$path" ]] || { echo "missing source for $seg: $path" >&2; exit 1; }
  a=$(tosec "$in"); b=$(tosec "$out"); d=$(calc "$b - $a")
  awk "BEGIN{exit !($d > 0)}" || { echo "$seg: out <= in" >&2; exit 1; }
  segs+=("$seg"); starts+=("$t"); durs+=("$d")
  args+=(-ss "$a" -t "$d" -i "$path")
  fv+="[$i:v]scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${FPS},format=yuv420p,tpad=stop_mode=clone:stop_duration=${d},trim=duration=${d},setpts=PTS-STARTPTS[v$i];"
  fade_out=$(calc "$d - 0.02")
  if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$path" | grep -q .; then
    fv+="[$i:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=duration=${d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${fade_out}:d=0.02[a$i];"
  else
    echo "note: $seg source has no audio; using silence" >&2
    fv+="anullsrc=r=48000:cl=stereo,atrim=duration=${d},aformat=sample_fmts=fltp[a$i];"
  fi
  concat_in+="[v$i][a$i]"
  t=$(calc "$t + $d"); i=$((i + 1))
done < <(block cuts)
N=$i; TOTAL=$t
[[ $N -gt 0 ]] || { echo "no cuts in $EDIT" >&2; exit 1; }
seg_start() { local k; for k in "${!segs[@]}"; do [[ "${segs[$k]}" == "$1" ]] && { echo "${starts[$k]}"; return; }; done; echo "unknown segment $1" >&2; return 1; }
seg_end()   { local k; for k in "${!segs[@]}"; do [[ "${segs[$k]}" == "$1" ]] && { calc "${starts[$k]} + ${durs[$k]}"; return; }; done; return 1; }

echo "Timeline (${TOTAL} s):"
for k in "${!segs[@]}"; do printf '  %-4s %8.2f  +%6.2f\n' "${segs[$k]}" "${starts[$k]}" "${durs[$k]}"; done

fv+="${concat_in}concat=n=${N}:v=1:a=1[vcat][bed0];"
idx=$N

# ---------------------------------------------------------------- caption
vlast="vcat"
cap_line=$(block caption | head -n1 || true)
if [[ -n "$cap_line" ]]; then
  read -r cfile cseg coff <<<"$cap_line"
  cat_at=$(calc "$(seg_start "$cseg") + $coff")
  cdur=$(calc "$TOTAL - $cat_at")
  args+=(-loop 1 -framerate "$FPS" -t "$cdur" -i "$FILM/$cfile")
  fv+="[$idx:v]format=rgba,scale=${W}:${H},fade=t=in:st=0:d=0.8:alpha=1,setpts=PTS-STARTPTS+${cat_at}/TB[cap];[vcat][cap]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[vcap];"
  vlast="vcap"; idx=$((idx + 1))
fi
fade_end=$(calc "$TOTAL - 1.5")
fv+="[$vlast]fade=t=in:st=0:d=0.5,fade=t=out:st=${fade_end}:d=1.5[vout];"

# ---------------------------------------------------------------- narration
narr_in=""; n=0; prev_end=0; prev_name=""
while read -r file seg off; do
  [[ -f "$NARR_DIR/$file" ]] || { echo "missing narration $NARR_DIR/$file" >&2; exit 1; }
  at=$(calc "$(seg_start "$seg") + $off")
  len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$NARR_DIR/$file")
  end=$(calc "$at + $len")
  awk "BEGIN{exit !($at < $prev_end)}" && echo "WARNING: $file (at $at) overlaps $prev_name (ends $prev_end)" >&2
  awk "BEGIN{exit !($end > $(seg_end "$seg") + 0.7)}" && echo "WARNING: $file runs past the end of $seg ($end > $(seg_end "$seg"))" >&2
  printf '  %-20s %-4s film %7.2f-%7.2f\n' "$file" "$seg" "$at" "$end"
  ms=$(awk "BEGIN{printf \"%d\", $at * 1000}")
  args+=(-i "$NARR_DIR/$file")
  fv+="[$idx:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay=${ms}:all=1[n$n];"
  narr_in+="[n$n]"; idx=$((idx + 1)); n=$((n + 1)); prev_end=$end; prev_name=$file
done < <(block narration)

bed="bed0"
if [[ -n "${MUSIC:-}" ]]; then
  m_at=$(seg_start S8 2>/dev/null || echo 0); m_ms=$(awk "BEGIN{printf \"%d\", $m_at * 1000}")
  args+=(-i "$MUSIC")
  fv+="[$idx:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,afade=t=in:d=2,volume=-24dB,adelay=${m_ms}:all=1[mus];[bed0][mus]amix=inputs=2:normalize=0:duration=first[bedm];"
  bed="bedm"; idx=$((idx + 1))
fi

if [[ $n -gt 0 ]]; then
  fv+="${narr_in}amix=inputs=${n}:normalize=0:dropout_transition=0,volume=-3dB,apad,atrim=duration=${TOTAL},asplit=2[nmix][nkey];"
  fv+="[$bed][nkey]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350:makeup=1[ducked];"
  fv+="[ducked][nmix]amix=inputs=2:normalize=0:duration=first[aout]"
else
  fv+="[$bed]anull[aout]"
fi

# ---------------------------------------------------------------- pass 1: picture + premix
echo "Pass 1: cut, concat, mix -> $WORK/premix.mkv"
$FF "${args[@]}" -filter_complex "$fv" -map "[vout]" -map "[aout]" \
  -c:v libx264 -preset "$PRESET" -crf "$CRF" -profile:v high -pix_fmt yuv420p -r "$FPS" -g $((FPS * 2)) \
  -c:a flac -t "$TOTAL" "$WORK/premix.mkv"

# ---------------------------------------------------------------- pass 2-3: loudness
echo "Pass 2: measure loudness"
LN="I=-16:TP=-1.5:LRA=11"
json=$($NICE ffmpeg -hide_banner -nostdin -threads "$THREADS" -i "$WORK/premix.mkv" -vn \
  -af "loudnorm=$LN:print_format=json" -f null - 2>&1 | awk '/^\{/{f=1} f{print} /^\}/{f=0}')
get() { echo "$json" | awk -F'"' -v k="$1" '$2==k{print $4}'; }
mI=$(get input_i); mTP=$(get input_tp); mLRA=$(get input_lra); mT=$(get input_thresh); off=$(get target_offset)
echo "  measured I=$mI LUFS TP=$mTP LRA=$mLRA"
echo "Pass 3: normalise to -16 LUFS -> $OUTDIR/$NAME"
$FF -i "$WORK/premix.mkv" -map 0:v -map 0:a -c:v copy \
  -af "loudnorm=$LN:measured_I=$mI:measured_TP=$mTP:measured_LRA=$mLRA:measured_thresh=$mT:offset=$off:linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUTDIR/$NAME"

final=$($NICE ffmpeg -hide_banner -nostdin -threads "$THREADS" -i "$OUTDIR/$NAME" -vn -af "loudnorm=$LN:print_format=json" -f null - 2>&1 | awk -F'"' '$2=="input_i"{print $4}')
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTDIR/$NAME")
res=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name -of csv=p=0 "$OUTDIR/$NAME")
echo "Done: $OUTDIR/$NAME  ${dur}s  video=$res  loudness=${final} LUFS"
[[ -n "${KEEP_WORK:-}" ]] || rm -rf "$WORK"
