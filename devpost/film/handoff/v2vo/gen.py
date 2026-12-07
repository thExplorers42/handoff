import os, sys, json, urllib.request, urllib.error, subprocess
key = os.environ['ELEVENLABS_API_KEY']; d = os.path.dirname(os.path.abspath(__file__))
model = sys.argv[1] if len(sys.argv) > 1 else 'eleven_v3'
for line in open(os.path.join(d, 'lines.tsv')):
    i, v, t = line.rstrip('\n').split('\t')
    body = {'text': t, 'model_id': model, 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True}}
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format=mp3_44100_128', data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    try: data = urllib.request.urlopen(req, timeout=90).read()
    except urllib.error.HTTPError as e: sys.exit(f'{i}: HTTP {e.code} {e.read()[:200]!r}')
    open(os.path.join(d, i + '.mp3'), 'wb').write(data)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(d, i + '.mp3'), '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-18:TP=-2', '-ar', '48000', '-ac', '2', os.path.join(d, i + '.wav')], check=True)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(d, i + '.wav')], capture_output=True, text=True).stdout.strip()
    print(i, model, dur, flush=True)
