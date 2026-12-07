#!/usr/bin/env bash
# Regenerates the narration with Azure Foundry gpt-4o-mini-tts. Never prints the key.
# Usage: bash generate.sh            (all lines)   LEARNER_VOICE=coral EXPERT_VOICE=ash bash generate.sh
set -euo pipefail
cd "$(dirname "$0")"
set +x; source ~/.config/azure-burst/foundry.env
LEARNER_VOICE=${LEARNER_VOICE:-coral}
EXPERT_VOICE=${EXPERT_VOICE:-ash}
BASE="Calm, warm, unhurried, mid-pitch. Natural and conversational, like talking to one person beside you in a quiet workshop. No announcer tone, no excitement. Let ellipses be a real one-second pause."
while IFS=$'\t' read -r id role text; do
  [[ -z "$id" || "$id" == \#* ]] && continue
  case "$role" in
    learner)       voice=$LEARNER_VOICE; style="$BASE You are a new starter on day one: a little unsure at first, quietly growing in confidence.";;
    learner_quiet) voice=$LEARNER_VOICE; style="$BASE Softer and quieter, almost to yourself, focused on your hands.";;
    expert)        voice=$EXPERT_VOICE;  style="$BASE You are an experienced technician: steady, kind, matter-of-fact.";;
  esac
  jq -n --arg v "$voice" --arg t "$text" --arg i "$style" \
    '{model:"gpt-4o-mini-tts",voice:$v,input:$t,instructions:$i,response_format:"wav"}' > /tmp/.vo_req.$$
  code=$(curl -s -o "$id.wav" -w '%{http_code}' "${AZURE_FOUNDRY_OPENAI_V1}audio/speech" \
    -H "api-key: $AZURE_FOUNDRY_KEY" -H content-type:application/json --data @/tmp/.vo_req.$$)
  rm -f /tmp/.vo_req.$$
  [[ "$code" == 200 ]] || { echo "$id: HTTP $code"; head -c 300 "$id.wav"; exit 1; }
  echo "$id ok ($voice)"
done < lines.tsv
