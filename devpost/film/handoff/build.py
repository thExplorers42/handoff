#!/usr/bin/env python3
# Handoff film builder. Stdlib only, so it runs on a bare burst VM (ffmpeg with drawtext not required).
#   python3 build.py --raw RAW --out OUTDIR [--cut cut.json] [--only 0,3] [--preset slow] [--threads 0] [--dry]
# Pipeline: each segment -> seg_NN.mkv (1920x1080@30, h264 crf 14, pcm) -> concat -> fades -> audio mix
# (lens sound + music ducked under VO) -> two-pass loudnorm -16 LUFS / -1.5 dBTP -> final.mp4 (+ voice-free check copy).
import json, os, subprocess, sys, argparse, shlex

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--raw', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--cut', default=os.path.join(HERE, 'cut.json')); ap.add_argument('--only', default='')
ap.add_argument('--preset', default='slow'); ap.add_argument('--threads', default='0'); ap.add_argument('--dry', action='store_true')
ap.add_argument('--nice', default='')
A = ap.parse_args()
cut = json.load(open(A.cut)); os.makedirs(A.out, exist_ok=True)
W, H, FPS = 1920, 1080, 30
CARDS = os.path.join(HERE, 'cards'); VO = os.path.join(HERE, cut.get('vo_dir', 'vo'))
cw, ch, cx, cy = cut['crop']
NICE = shlex.split(A.nice)

def run(cmd):
    print('+', ' '.join(shlex.quote(c) for c in cmd[:6]), '...', flush=True)
    if A.dry: return
    r = subprocess.run(NICE + cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-4000:]); sys.exit(f'ffmpeg failed ({r.returncode})')
    return r

def has_audio(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return bool(r.stdout.strip())
RAW_AUDIO = has_audio(A.raw)
FF = ['ffmpeg', '-hide_banner', '-nostdin', '-y', '-loglevel', 'error', '-threads', A.threads]

def seg_dur(s):
    if s['type'] == 'full': return s['out'] - s['in']
    if s['type'] == 'split': return sum(max(p['L'][1] - p['L'][0], p['R'][1] - p['R'][0]) for p in s['pairs'])
    return s['dur']

def overlay_chain(base, ovs, first_input, dur):
    """ovs: [png, t0, t1] full-frame RGBA overlays; kinetic = 0.3 s alpha fade + 36 px rise; returns (inputs, filters, label)."""
    ins, fl, cur = [], [], base
    for k, (png, t0, t1) in enumerate(ovs):
        t1 = min(t1, dur); d = t1 - t0
        if d <= 0.05: continue
        ins += ['-loop', '1', '-framerate', str(FPS), '-t', f'{t1:.3f}', '-i', os.path.join(CARDS, png)]
        i = first_input + len(ins) // 8 - 1
        f = min(0.3, d / 3)
        fl.append(f'[{i}:v]format=rgba,fade=t=in:st={t0:.3f}:d={f:.3f}:alpha=1,fade=t=out:st={t1 - f:.3f}:d={f:.3f}:alpha=1[o{k}]')
        y = f"'36*max(0,1-(t-{t0:.3f})/0.35)'"
        fl.append(f"[{cur}][o{k}]overlay=x=0:y={y}:enable='between(t,{t0:.3f},{t1:.3f})':eof_action=pass[b{k}]")
        cur = f'b{k}'
    return ins, fl, cur

def prev_chain(i, a, d, box_w, box_h, label):
    """Crop the Preview panel out of the window recording, fit it in a box, hold the last frame to length d."""
    return (f'[{i}:v]fps={FPS},crop={cw}:{ch}:{cx}:{cy},scale={box_w}:{box_h}:force_original_aspect_ratio=decrease:flags=lanczos,'
            f'setsar=1,tpad=stop_mode=clone:stop_duration={d:.3f},trim=duration={d:.3f},setpts=PTS-STARTPTS[{label}]')

def aud_chain(i, d, label, gain_db=0.0):
    if RAW_AUDIO:
        return (f'[{i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={gain_db}dB,apad,atrim=duration={d:.3f},'
                f'asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={max(0, d - 0.05):.3f}:d=0.05[{label}]')
    return f'anullsrc=r=48000:cl=stereo,atrim=duration={d:.3f}[{label}]'

def render(k, s, path):
    d = seg_dur(s); bg = ['-loop', '1', '-framerate', str(FPS), '-t', f'{d:.3f}', '-i', os.path.join(CARDS, 'bg.png')]
    fl = []
    if s['type'] == 'full':
        ins = bg + ['-ss', f"{s['in']:.3f}", '-t', f'{d:.3f}', '-i', A.raw]
        fl.append(prev_chain(1, s['in'], d, 1500, cut.get('full_h', 1010), 'p'))
        fl.append("[0:v][p]overlay=x='(W-w)/2':y='(H-h)/2'[base]")
        fl.append(aud_chain(1, d, 'aout'))
        o_ins, o_fl, last = overlay_chain('base', s.get('overlays', []), 2, d)
    elif s['type'] == 'split':
        ins = bg; parts = []; t = 0.0; ai = []
        for j, p in enumerate(s['pairs']):
            pd = max(p['L'][1] - p['L'][0], p['R'][1] - p['R'][0])
            for side in ('L', 'R'):
                a, b = p[side]
                ins += ['-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', A.raw]
                n = len(ins) // 6  # bg is 8 args; each raw is 6 -> index
            parts.append((j, pd))
        # indices: bg=0, then pairs as 1,2 / 3,4 ...
        vl, vr, al = [], [], []
        for j, pd in parts:
            iL, iR = 1 + 2 * j, 2 + 2 * j
            fl.append(prev_chain(iL, 0, pd, 930, cut.get('split_h', 940), f'L{j}'))
            fl.append(prev_chain(iR, 0, pd, 930, cut.get('split_h', 940), f'R{j}'))
            fl.append(aud_chain(iL, pd, f'aL{j}', -4.0)); fl.append(aud_chain(iR, pd, f'aR{j}'))
            fl.append(f'[aL{j}][aR{j}]amix=inputs=2:normalize=0:duration=first[a{j}]')
            vl.append(f'[L{j}]'); vr.append(f'[R{j}]'); al.append(f'[a{j}]')
        n = len(parts)
        fl.append(f"{''.join(vl)}concat=n={n}:v=1:a=0[LL]"); fl.append(f"{''.join(vr)}concat=n={n}:v=1:a=0[RR]")
        fl.append(f"{''.join(al)}concat=n={n}:v=0:a=1[aout]")
        top = 100
        fl.append(f"[0:v][LL]overlay=x='480-w/2':y='{top}+(H-{top}-h)/2'[bL]")
        fl.append(f"[bL][RR]overlay=x='1440-w/2':y='{top}+(H-{top}-h)/2'[base]")
        ovs = list(s.get('overlays', [])); t = 0.0
        for j, pd in parts:
            tag = s['pairs'][j].get('tag')
            if tag: ovs.append([tag, t + 0.05, t + pd - 0.05])
            t += pd
        o_ins, o_fl, last = overlay_chain('base', ovs, 1 + 2 * n, d)
    elif s['type'] == 'card':
        ins = ['-loop', '1', '-framerate', str(FPS), '-t', f'{d:.3f}', '-i', os.path.join(CARDS, s['png'])]
        z = s.get('zoom', 0.035); fi = s.get('fade', 0.0)
        if s.get('pan'):
            v = f"[0:v]crop={W}:{H}:x='(iw-{W})*(0.5-0.5*cos(PI*t/{d:.3f}))':y=0,setsar=1"
        else:
            v = f"[0:v]scale=w='trunc({W}*(1+{z}*(0.5-0.5*cos(PI*t/{d:.3f})))/2)*2':h=-2:eval=frame:flags=bicubic,crop={W}:{H},setsar=1"
        if s.get('grain'): v += ',vignette=angle=PI/5,noise=alls=7:allf=t'
        if fi: v += f',fade=t=in:d={fi}:color={s.get("fadecol","0x120f0c")},fade=t=out:st={d - fi:.3f}:d={fi}:color={s.get("fadecol","0x120f0c")}'
        fl.append(v + '[base]')
        fl.append(f'anullsrc=r=48000:cl=stereo,atrim=duration={d:.3f}[aout]')
        o_ins, o_fl, last = overlay_chain('base', s.get('overlays', []), 1, d)
    elif s['type'] == 'hold':   # a held real frame (end card sits on it)
        ins = bg + ['-ss', f"{s['at']:.3f}", '-i', A.raw]
        fl.append(f"[1:v]trim=end_frame=1,crop={cw}:{ch}:{cx}:{cy},scale=1500:{cut.get('full_h', 1010)}:force_original_aspect_ratio=decrease:flags=lanczos,setsar=1,"
                  f"fps={FPS},tpad=stop_mode=clone:stop_duration={d:.3f},trim=duration={d:.3f},setpts=PTS-STARTPTS[p]")
        fl.append("[0:v][p]overlay=x='(W-w)/2':y='(H-h)/2'[base]")
        fl.append(f'anullsrc=r=48000:cl=stereo,atrim=duration={d:.3f}[aout]')
        o_ins, o_fl, last = overlay_chain('base', s.get('overlays', []), 2, d)
    fl += o_fl
    fl.append(f'[{last}]format=yuv420p,trim=duration={d:.3f}[vout]')
    run(FF + ins + o_ins + ['-filter_complex', ';'.join(fl), '-map', '[vout]', '-map', '[aout]', '-r', str(FPS),
        '-c:v', 'libx264', '-preset', 'veryfast' if A.only else 'medium', '-crf', '14', '-c:a', 'pcm_s16le', '-ar', '48000', path])

segs = cut['segments']; only = [int(x) for x in A.only.split(',') if x]
starts, t = [], 0.0
for s in segs: starts.append(t); t += seg_dur(s)
TOTAL = t
print(f'timeline {TOTAL:.2f} s; raw audio: {RAW_AUDIO}')
for k, s in enumerate(segs): print(f"  {k:2d} {s['type']:5s} {starts[k]:7.2f} +{seg_dur(s):6.2f}  {s.get('name', '')}")
paths = []
for k, s in enumerate(segs):
    p = os.path.join(A.out, f'seg_{k:02d}.mkv'); paths.append(p)
    if only and k not in only: continue
    render(k, s, p)
if only: sys.exit(0)

# Concat (identical stream params -> stream copy).
lst = os.path.join(A.out, 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in paths))
cat = os.path.join(A.out, 'cat.mkv'); run(FF + ['-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', cat])

# Audio: lens sound (0 dB) + music (ducked by VO) + VO.  VO entries: [file, segment_index, offset_s, gain_db]
vo_ins, vo_fl, vo_lbl = [], [], []
for j, (f, si, off, *g) in enumerate(cut['vo']):
    at = starts[si] + off; gdb = g[0] if g else 0
    vo_ins += ['-i', os.path.join(VO, f)]
    vo_fl.append(f'[{3 + j}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={gdb}dB,adelay={int(at * 1000)}:all=1[v{j}]')
    vo_lbl.append(f'[v{j}]')
nv = len(vo_lbl)
mus_db = cut.get('music_db', -9)
fl = vo_fl + [
    f"{''.join(vo_lbl)}amix=inputs={nv}:normalize=0:duration=longest,apad,atrim=duration={TOTAL:.3f},asplit=3[vo][vokey][voonly]",
    f'[2:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=duration={TOTAL:.3f},volume={mus_db}dB,'
    f'afade=t=in:d=1.0,afade=t=out:st={TOTAL - 3.5:.3f}:d=3.5[mus]',
    '[mus][vokey]sidechaincompress=threshold=0.015:ratio=8:attack=30:release=700:makeup=1[musd]',
    f'[0:a]atrim=duration={TOTAL:.3f}[lens]',
    '[lens][musd][vo]amix=inputs=3:normalize=0:duration=first[mix]']
mix_pre = os.path.join(A.out, 'mix_pre.wav')
run(FF + ['-i', cat, '-i', cat, '-i', cut.get('music', os.path.join(HERE, 'music_bed.wav'))] + vo_ins +
    ['-filter_complex', ';'.join(fl), '-map', '[mix]', '-c:a', 'pcm_s24le', mix_pre, '-map', '[voonly]', '-c:a', 'pcm_s16le', os.path.join(A.out, 'vo_track.wav')])

def loudnorm(src, dst):
    if A.dry: return
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
          f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,aresample=48000")
    run(FF + ['-i', src, '-af', af, '-c:a', 'pcm_s24le', dst])
mix = os.path.join(A.out, 'mix.wav'); loudnorm(mix_pre, mix)

final = os.path.join(A.out, 'final.mp4')
run(FF + ['-i', cat, '-i', mix, '-map', '0:v', '-map', '1:a', '-vf', f'fade=t=in:d=0.5,fade=t=out:st={TOTAL - 1.0:.3f}:d=1.0',
          '-c:v', 'libx264', '-preset', A.preset, '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', str(FPS),
          '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', final])
json.dump({'total': TOTAL, 'starts': starts, 'names': [s.get('name', '') for s in segs]}, open(os.path.join(A.out, 'timeline.json'), 'w'), indent=1)
print('done', final)
