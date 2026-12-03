# Ep5 final assembly (Fun Day Bike Race): original procedural music (unique to this episode) + per-scene audio mix with ducking, scene order, "3 DAYS EARLIER"
# card, short day labels, end-card boxes, SRT, chapters. Needs render/s<N>.mkv for every scene.
# Usage: python3 assemble.py audio   (music + mixed audio only, for checks)   |   python3 assemble.py all
import json, subprocess, sys, os, re, numpy as np
SR = 48000; L = json.load(open('lines.json')); TL = json.load(open('timeline.json')); rng = np.random.default_rng(707)
ORDER = ['1']
CARD = 0
TRIM = {}
FIN = {'1': .5}; FOUT = {'1': 1.0}
DN = lambda n, T: round((T[n]['dur'] - TRIM.get(n, 0)) * 30) / 30
MUS = {'1': 'winter'}
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, k):   # O(n) moving average (cumulative sum), same length
    k = max(1, int(k)); c = np.cumsum(np.pad(x, (k // 2 + 1, k - k // 2 - 1), mode='edge')); return (c[k:] - c[:-k])[:len(x)] / k
def env(n, a=.004, d=6.0): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t * d)
def pluck(m, dur=.35, g=1.): n = int(dur * SR); t = np.arange(n) / SR; fr = f(m); return (np.sin(2 * np.pi * fr * t) + .35 * np.sin(4 * np.pi * fr * t) * np.exp(-t * 14) + .12 * np.sin(6 * np.pi * fr * t) * np.exp(-t * 20)) * env(n, .003, 9) * g
def piano(m, dur=1.6, g=1.): n = int(dur * SR); t = np.arange(n) / SR; fr = f(m); return (np.sin(2 * np.pi * fr * t) + .5 * np.sin(4 * np.pi * fr * 1.0005 * t) * np.exp(-t * 3) + .2 * np.sin(6 * np.pi * fr * t) * np.exp(-t * 6)) * env(n, .006, 2.3) * g
def pad(ms, dur, g=1.):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms: fr = f(m); y += sum(np.sin(2 * np.pi * fr * k * t * (1 + .0007 * j)) / k for k in (1, 2, 3) for j in (-1, 0, 1)) * .15
    a = np.minimum(1, t / min(1.5, dur / 3)) * np.minimum(1, (dur - t) / min(1.5, dur / 3))
    return lp(y, 8) * a * g
def thump(g=1.): n = int(.35 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (60 - 25 * t) * t) * np.exp(-t * 14) * g
def tick(g=1.): n = int(.02 * SR); return rng.normal(0, 1, n) * np.exp(-np.arange(n) / (.004 * SR)) * g
def kick(g=1.): n = int(.25 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (110 * np.exp(-t * 18) + 45) * t) * np.exp(-t * 10) * g
def snare(g=1.): n = int(.18 * SR); t = np.arange(n) / SR; return (rng.normal(0, 1, n) * .7 + np.sin(2 * np.pi * 190 * t) * .4) * np.exp(-t * 22) * g
def hat(g=1.): n = int(.05 * SR); return lp(rng.normal(0, 1, n), 1) * np.exp(-np.arange(n) / (.008 * SR)) * g
def saw(m, dur, g=1.): n = int(dur * SR); t = np.arange(n) / SR; ph = (f(m) * t) % 1; return lp((ph * 2 - 1), 6) * env(n, .005, 4) * g
def bell(m, dur=1.2, g=1.): n = int(dur * SR); t = np.arange(n) / SR; fr = f(m); return (np.sin(2 * np.pi * fr * t) + .4 * np.sin(2 * np.pi * fr * 2.76 * t) * np.exp(-t * 5)) * env(n, .002, 3.5) * g
def music(style, dur, extra=None):
    N = int(dur * SR); out = np.zeros(N)
    def put(x, at, g=1.):
        i = int(at * SR)
        if i < 0 or i >= N: return
        m = min(len(x), N - i); out[i:i + m] += x[:m] * g
    def beat(bpm, a0, a1, prog, lead=None, g=1.):   # driving pop-rock: kick/snare/hats + saw bass + optional plucked riff
        b = 60 / bpm
        for i in range(int((a1 - a0) / b * 2)):
            at = a0 + i * b / 2; c = prog[(i // 8) % len(prog)]
            put(hat(.25 * g), at)
            if i % 4 == 0: put(kick(.9 * g), at)
            if i % 4 == 2: put(snare(.5 * g), at)
            if i % 2 == 0: put(saw(c[0] - 12, b * .45, .45 * g), at)
            if lead and i % 2 == 0: put(pluck(lead[(i // 2) % len(lead)] + (c[0] - 48), b * .5, .5 * g), at)
    if style == 'winter':   # extra = (t_storm, t_safe): sleigh-bell bright -> low pad + heartbeat -> warm piano
        ts, tf = extra; b = 60 / 112; ch = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
        for i in range(int(ts / b * 2)):
            c = ch[(i // 8) % 4]; at = i * b / 2
            if i % 2 == 0: put(bell(c[[0, 1, 2, 3, 2, 1][(i // 2) % 6]] + 12, .9, .4), at)
            if i % 4 == 0: put(pluck(c[0] - 12, .5, .8), at)
            put(hat(.18), at + .01)
        put(pad([38, 45, 50], tf - ts, .8), ts)
        for at in np.arange(ts + .5, tf, .9): put(thump(.5), at); put(thump(.3), at + .22)
        sp = 60 / 76
        for bb in range(int((dur - tf) / sp / 2) + 1):
            for j, m in enumerate(ch[bb % 4]): put(piano(m, 2.4, .7), tf + bb * sp * 2 + j * .1)
            put(piano(ch[bb % 4][0] - 24, 2.4, .8), tf + bb * sp * 2)
        put(pad([50, 57, 62], dur - tf, .45), tf)
    if style == 'race':     # E minor -> C -> D -> B7, 150 bpm, urgent
        beat(150, 0, dur, [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54]], lead=[64, 67, 71, 67, 66, 64, 62, 64])
    if style == 'sprint':   # race groove building; drop to a heartbeat for the slow motion; triumphant brass-pad at the verdict
        ts, tg = extra; beat(158, 0, ts, [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54]], lead=[64, 66, 67, 71, 72, 71, 67, 66])
        for at in np.arange(ts + .2, tg, .85): put(thump(.6), at); put(thump(.4), at + .22)
        put(pad([40, 47, 52], tg - ts, .5), ts)
        for k, (cm, at) in enumerate([([55, 59, 62, 67], tg), ([57, 60, 64, 69], tg + 1.2), ([59, 62, 66, 71], tg + 2.4)]):
            for j, m in enumerate(cm): put(saw(m, 1.4, .35), at + j * .03); put(piano(m, 2.0, .6), at + j * .05)
        beat(132, tg + 3.6, dur, [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], g=.7)
    if style == 'bright':   # school-morning ukulele-like strums, F major, 104 bpm
        ch = [[53, 57, 60, 65], [48, 52, 55, 60], [50, 53, 57, 62], [46, 50, 53, 58]]; b = 60 / 104
        for i in range(int(dur / b * 2)):
            c = ch[(i // 8) % 4]
            if i % 2 == 0 or i % 8 == 3: [put(pluck(m + 12, .25, .35), i * b / 2 + j * .012) for j, m in enumerate(c)]
            if i % 4 == 0: put(pluck(c[0] - 12, .4, .8), i * b / 2)
    if style == 'garage':   # warm, slightly comic: walking bass + glockenspiel, Bb major, 96 bpm
        b = 60 / 96; bass = [46, 50, 53, 55, 51, 55, 58, 55]
        for i in range(int(dur / b)): put(pluck(bass[i % 8] - 12, .5, .9), i * b)
        for i in range(int(dur / b / 2)):
            if rng.random() < .6: put(bell([70, 74, 77, 79, 82][int(rng.integers(0, 5))], 1.0, .35), i * b * 2 + b * rng.choice([0, .5, 1]))
        put(pad([46, 53, 58], dur, .35), 0)
    if style == 'montage':  # upbeat training anthem, A major, 128 bpm
        beat(128, 0, dur, [[57, 61, 64], [52, 56, 59], [54, 57, 61], [50, 54, 57]], lead=[69, 73, 76, 73, 71, 73, 69, 68])
    if style == 'sunset':   # gentle acoustic arpeggio, G major, 70 bpm
        ch = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]]; b = 60 / 70
        for i in range(int(dur / b * 2)): c = ch[(i // 8) % 4]; put(pluck(c[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 12, .9, .45), i * b / 2)
        put(pad([43, 50, 55], dur, .4), 0)
    if style == 'scheme':   # sneaky staccato bassoon-ish line in F minor, swung, with finger snaps
        b = 60 / 112; line = [41, 44, 48, 47, 46, 44, 41, 40]
        for i in range(int(dur / b)): put(saw(line[i % 8], b * .35, .35), i * b); put(tick(.25), i * b + b * .66)
        put(pad([29, 36], dur, .5), 0)
    if style == 'fanfare':  # race-day brass fanfare -> festive beat, C major
        for k, (cm, at) in enumerate([([60, 64, 67], 0), ([60, 64, 67], .45), ([65, 69, 72], .9), ([67, 71, 74], 1.6)]):
            for m in cm: put(saw(m, .5 if k < 3 else 1.4, .3), at)
        beat(122, 2.4, dur, [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]], g=.7)
        if extra: put(pad([48, 55, 60], 2, .6), extra)
    if style == 'woods':    # quiet woods: low strings + a lonely piano, heartbeat while Nev decides; hopeful lift when he turns back
        tturn = extra or dur * .5; put(pad([38, 45, 50], tturn, .8), 0)
        for at in np.arange(.8, tturn, 2.4): put(piano([62, 65, 69, 60][int(at) % 4], 2.0, .5), at)
        for at in np.arange(tturn - 4, tturn, .9): put(thump(.45), at)
        put(pad([41, 48, 53, 57], dur - tturn, .7), tturn)
        for at in np.arange(tturn, dur, 1.2): put(piano([65, 69, 72, 77][int(at * 3) % 4], 1.8, .55), at)
    if style == 'warm5':    # warm ending: soft piano + strings, D major, 76 bpm
        ch = [[62, 66, 69, 74], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 62, 67]]; sp = 60 / 76
        for bb in range(int(dur / sp / 2) + 1):
            for j, m in enumerate(ch[bb % 4]): put(piano(m, 2.4, .7), bb * sp * 2 + j * .1)
            put(piano(ch[bb % 4][0] - 24, 2.4, .8), bb * sp * 2)
        put(pad([50, 57, 62], dur, .45), 0)
    return out / max(1e-9, np.abs(out).max())

# scene-specific music cues
_SCR = json.load(open('script.json')); _AN = {x['anchor']: x['i'] for x in _SCR if x.get('anchor') is not None}
_l = lambda n, k: TL[n]['lines'][str(_AN[k])]
EXTRA = {'1': (_l('1', 5)['start'] - 2, _l('1', 17)['speechEnd'])}
EC_START = _l('1', 23)['speechEnd'] + 3.6
def load(fn): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', fn, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def scene_audio(n):
    T = TL[n]; N = int(DN(n, TL) * SR); base = load(f'audio/s{n}_raw.wav')[:N]; base = np.pad(base, (0, N - len(base)))
    extra = EXTRA.get(n)
    m = music(MUS[n], N / SR, extra); duck = np.ones(N)
    for k, v in T['lines'].items(): a, b = int((v['speechStart'] - .12) * SR), int((v['speechEnd'] + .25) * SR); duck[max(0, a):b] = .30
    duck = lp(duck, int(.25 * SR)); m = m * duck * .13
    fi, fo = int(FIN.get(n, .3) * SR), int(FOUT.get(n, .3) * SR); x = base + m[:N]; x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo); return x
def build_audio():
    parts = []
    for n in ORDER:
        if n == 'card':
            m = int(CARD * SR); t = np.arange(m) / SR; y = np.zeros(m); y += np.sin(2 * np.pi * (80 - 40 * t) * t) * np.exp(-t * 3) * .5
            y += lp(rng.normal(0, 1, m), 30) * np.minimum(1, t / 1.2) * np.exp(-(t - 1.2).clip(0) * 3) * .12; parts.append(y)
        else: parts.append(scene_audio(n))
    x = np.concatenate(parts); open('audio/ep6_pre.f64', 'wb').write(x.tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', 'audio/ep6_pre.wav'], input=x.tobytes(), check=True)
    m = subprocess.run(['ffmpeg', '-i', 'audio/ep6_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = -14 - I
    for it in range(3):   # the limiter eats loudness: measure the limited result and correct the gain (3 passes)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/ep6_pre.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '48000', 'audio/ep6_final.wav'], check=True)
        m2 = subprocess.run(['ffmpeg', '-i', 'audio/ep6_final.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I2 = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m2)[-1]); print('pass', it, 'gain', round(g, 2), 'LUFS', I2)
        if abs(I2 + 14) < .25: break
        g += -14 - I2
    print('audio ok; total', round(len(x) / SR, 2), 's, gain', round(g, 2), 'dB')
def offsets():
    off = {}; t = 0.0
    for n in ORDER: off[n] = t; t += CARD if n == 'card' else DN(n, TL)
    return off, t
def build_srt():
    off, tot = offsets(); cues = []; idx = 1
    def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
    lab = {'NEV': 'NEV', 'JAKE': 'JAKE', 'REX': 'REX', 'MIA': 'MIA'}
    for n in ORDER:
        if n == 'card': continue
        for k, v in sorted(TL[n]['lines'].items(), key=lambda kv: kv[1]['start']):
            txt = L[k]['text']; words = txt.split(); a, b = v['speechStart'], v['speechEnd']
            chunks = []; cur = []
            for w in words:
                cur.append(w)
                if len(' '.join(cur)) > 30 or re.search(r'[.?!…]$', w) and len(' '.join(cur)) > 14: chunks.append(cur); cur = []
            if cur: chunks.append(cur)
            tot_chars = sum(len(' '.join(c)) for c in chunks); t0 = a
            for ci, c in enumerate(chunks):
                s = ' '.join(c); d = (b - a) * len(s) / tot_chars; t1 = t0 + d
                if ci == 0 and not L[k]['thought'] or ci == 0 and L[k]['thought']: s = f"{lab[v['who']]}: {s}"
                if L[k]['thought'] and ci == 0: s = s.replace(f"{lab[v['who']]}: ", f"{lab[v['who']]} (thinking): ")
                if len(s) > 42: mid = s.rfind(' ', 0, 42); s = s[:mid] + '\n' + s[mid + 1:]
                cues.append((off[n] + t0, off[n] + t1 - .02, s)); t0 = t1
    with open('Brevane_06_WinterPicnic.en.srt', 'w') as fh:
        for i, (a, b, s) in enumerate(cues, 1): fh.write(f'{i}\n{ts(a)} --> {ts(b)}\n{s}\n\n')
    print('srt cues', len(cues))
LABELS = {'1': [('FIRST DAY OF WINTER BREAK', .4, 3.2)]}
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def build_video():
    off, tot = offsets(); inputs = []; fc = []; k = 0
    for n in ORDER:
        d = CARD if n == 'card' else DN(n, TL)
        if n == 'card': inputs += ['-f', 'lavfi', '-i', f'color=c=black:s=1920x1080:r=30:d={d}']
        else: inputs += ['-i', f'render/s{n}.mkv']
        flt = f'[{k}:v]setpts=N/30/TB,fps=30,trim=end={d:.4f},setpts=PTS-STARTPTS,format=yuv420p,eq=saturation=1.28:contrast=1.05'
        if n == 'card': flt += f",drawtext=fontfile={FONT}:text='3 DAYS EARLIER':fontsize=96:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:alpha='min(1,t/0.6)*min(1,({d}-t)/0.5)'"
        else:
            for lab, a, b in LABELS.get(n, []): flt += f",drawtext=fontfile={FONT}:text='{lab}':fontsize=50:fontcolor=white:x=60:y=48:box=1:boxcolor=black@0.5:boxborderw=16:enable='between(t,{a},{b})'"
            if n == '1':   # end card: guide boxes for the YouTube end-screen elements (right side), logo, labels
                flt += (f",drawbox=x=1090:y=170:w=720:h=405:color=white@0.9:t=4:enable='gte(t,ECS)',drawbox=x=1370:y=640:w=210:h=210:color=white@0.9:t=4:enable='gte(t,ECS)'"
                        f",drawtext=fontfile={FONT}:text='WATCH NEXT':fontsize=40:fontcolor=white:x=1090:y=118:enable='gte(t,ECS)':box=1:boxcolor=black@0.45:boxborderw=10"
                        f",drawtext=fontfile={FONT}:text='SUBSCRIBE':fontsize=38:fontcolor=white:x=1372:y=596:enable='gte(t,ECS)':box=1:boxcolor=black@0.45:boxborderw=10"
                        f",drawtext=fontfile={FONT}:text='BREVANE':fontsize=64:fontcolor=#ffd166:x=60:y=48:box=1:boxcolor=black@0.45:boxborderw=14:enable='gte(t,ECS-.8)'")
            flt = flt.replace('ECS', f'{EC_START:.2f}')
            flt += f',fade=t=in:st=0:d={FIN.get(n, .3)},fade=t=out:st={d - FOUT.get(n, .3):.3f}:d={FOUT.get(n, .3)}'
        fc.append(flt + f'[v{k}]'); k += 1
    fc.append(''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=0[v]')
    cmd = ['ffmpeg', '-nostdin', '-y', '-v', 'error', *inputs, '-i', 'audio/ep6_final.wav', '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', f'{k}:a', '-r', '30', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'Brevane_06_WinterPicnic.mp4']
    subprocess.run(cmd, check=True); print('video ok')
def chapters():
    ts = lambda x: f'{int(x // 60)}:{int(x % 60):02d}'; l = lambda k: _l('1', k)['start']
    rows = [(0, 'Winter picnic in the snow'), (l(3), 'The storm is coming'), (l(7), 'The food sled slides onto the pond'), (l(10), 'Jake, stop! Is the ice safe?'), (l(13), 'The rope plan'), (l(18), 'Building a snow shelter (how snow keeps heat in)'), (EC_START, 'End card')]
    open('chapters.txt', 'w').write('\n'.join(f'{ts(a)} {b}' for a, b in rows) + '\n'); print(open('chapters.txt').read())
if __name__ == '__main__':
    os.makedirs('audio', exist_ok=True)
    if sys.argv[1] in ('audio', 'all'): build_audio(); build_srt()
    if sys.argv[1] in ('video', 'all'): chapters(); build_video()
