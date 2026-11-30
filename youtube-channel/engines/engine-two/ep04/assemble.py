# Ep4 final assembly: original procedural music (unique to this episode) + per-scene audio mix with ducking, scene order, "3 DAYS EARLIER"
# card, short day labels, end-card boxes, SRT, chapters. Needs render/s<N>.mkv for every scene.
# Usage: python3 assemble.py audio   (music + mixed audio only, for checks)   |   python3 assemble.py all
import json, subprocess, sys, os, re, numpy as np
SR = 48000; L = json.load(open('lines.json')); TL = json.load(open('timeline.json')); rng = np.random.default_rng(404)
ORDER = ['1', 'card', '2', '3', '4', '5', '6a', '6b', '7', '8a', '8b', '9']
CARD = 2.1
TRIM = {'1': 1.6, '9': 2.9}          # seconds cut from the end of a scene (quiet tail before the card / static end card)
FIN = {'9': .8}; FOUT = {'8b': .8}      # slower fades for the night -> day change (default .3 s)
DN = lambda n, T: round((T[n]['dur'] - TRIM.get(n, 0)) * 30) / 30
MUS = {'1': 'sneak', '2': 'play', '3': 'gossip', '4': 'kitchen', '5': 'sneak', '6a': 'play', '6b': 'sneak', '7': 'fair', '8a': 'warm', '8b': 'sting', '9': 'warm'}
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
def music(style, dur, extra=None):
    N = int(dur * SR); out = np.zeros(N)
    def put(x, at, g=1.):
        i = int(at * SR)
        if i < 0 or i >= N: return
        m = min(len(x), N - i); out[i:i + m] += x[:m] * g
    if style == 'play':   # bouncy major pizzicato, C G Am F
        ch = [[48, 52, 55, 60], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53]]; sp = 60 / 118 / 2
        for i in range(int(dur / sp)):
            c = ch[(i // 8) % 4]; put(pluck(c[[0, 2, 1, 3, 2, 3, 1, 2][i % 8]] + 12, .3, .7), i * sp)
            if i % 4 == 0: put(pluck(c[0] - 12, .45, .9), i * sp)
    if style == 'gossip':   # tense A-minor pizzicato, faster, staccato
        ch = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 44, 47]]; sp = 60 / 132 / 2
        for i in range(int(dur / sp)):
            c = ch[(i // 8) % 4]
            if i % 8 in (0, 3, 4, 7): put(pluck(c[(i // 2) % 3] + 12, .18, .8), i * sp)
            if i % 4 == 0: put(pluck(c[0] - 12, .3, .8), i * sp)
        put(pad([45, 52], dur, .5), 0)
    if style == 'kitchen':   # low D-minor pad + sparse piano
        put(pad([38, 45, 50], dur, .8), 0); sp = 60 / 78
        for i in range(int(dur / sp / 2)):
            if rng.random() < .75: put(piano([62, 65, 69, 74, 57][int(rng.integers(0, 5))], 1.8, .55), i * sp * 2 + rng.uniform(0, .3))
    if style == 'sneak':   # dark drone, ticking, rare plucks, slow heartbeat
        put(pad([33, 40, 45], dur, .9), 0)
        for at in np.arange(.3, dur, .5): put(tick(.25 if (at * 2) % 2 else .12), at)
        for at in np.arange(1.0, dur, 2.2): put(pluck([57, 60, 64, 52][int(at) % 4], .6, .4), at)
        for at in np.arange(2.0, dur, 3.0): put(thump(.35), at); put(thump(.25), at + .25)
    if style == 'fair':   # suspense that turns triumphant at the verdict
        t_v = extra if extra else dur * .78
        put(pad([36, 43, 48], t_v, .9), 0)
        for at in np.arange(.2, t_v, .4): put(tick(.1 + .2 * at / t_v), at)
        for at in np.arange(.5, t_v, 1.6): put(thump(.35 + .3 * at / t_v), at)
        for k, (cm, at) in enumerate([([60, 64, 67, 72], t_v), ([57, 60, 64, 69], t_v + 1.4), ([53, 57, 60, 65], t_v + 2.8)]):
            for j, m in enumerate(cm): put(piano(m, 2.2, .8), at + j * .07)
        put(pad([48, 55, 60, 64], max(.5, dur - t_v), .8), t_v)
    if style == 'warm':   # soft piano, C G Am F, slow
        ch = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]; sp = 60 / 74
        for b in range(int(dur / sp / 2) + 1):
            for j, m in enumerate(ch[b % 4]): put(piano(m, 2.4, .75), b * sp * 2 + j * .12)
            put(piano(ch[b % 4][0] - 24, 2.4, .8), b * sp * 2)
        put(pad([48, 55, 60], dur, .45), 0)
    if style == 'sting':   # eerie: drone + high glide when the second mask appears
        put(pad([31, 38, 43], dur, .9), 0)
        n = int(2.2 * SR); t = np.arange(n) / SR; put(np.sin(2 * np.pi * (700 + 300 * t) * t) * np.sin(np.pi * t / 2.2) * .25, 2.3)
        for at in (1.2, 1.9): put(thump(.6), at)
    return out / max(1e-9, np.abs(out).max())
def load(fn): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', fn, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def scene_audio(n):
    T = TL[n]; N = int(DN(n, TL) * SR); base = load(f'audio/s{n}_raw.wav')[:N]; base = np.pad(base, (0, N - len(base)))
    extra = T['lines']['47']['speechEnd'] + .3 if n == '7' else None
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
    x = np.concatenate(parts); open('audio/ep4_pre.f64', 'wb').write(x.tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', 'audio/ep4_pre.wav'], input=x.tobytes(), check=True)
    m = subprocess.run(['ffmpeg', '-i', 'audio/ep4_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = -14 - I
    for it in range(3):   # the limiter eats loudness: measure the limited result and correct the gain (3 passes)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/ep4_pre.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '48000', 'audio/ep4_final.wav'], check=True)
        m2 = subprocess.run(['ffmpeg', '-i', 'audio/ep4_final.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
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
    lab = {'NEV': 'NEV', 'JAKE': 'JAKE', 'REX': 'REX', 'TY': 'TY', 'MOM': 'MOM', 'PARK': 'MR. PARK', 'LANE': 'DR. LANE', 'GUS': 'GUS'}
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
    with open('Brevane_04_Ghost.en.srt', 'w') as fh:
        for i, (a, b, s) in enumerate(cues, 1): fh.write(f'{i}\n{ts(a)} --> {ts(b)}\n{s}\n\n')
    print('srt cues', len(cues))
LABELS = {'3': ('NEXT DAY', .4, 2.6), '4': ('THAT EVENING', .4, 2.6), '5': ('THAT NIGHT', .4, 2.6), '6a': ('THE NEXT MORNING', .4, 2.4), '6b': ('THAT NIGHT', .4, 2.8), '7': ('FRIDAY', .5, 2.8), '8b': ('LATER THAT NIGHT', .3, 2.4)}
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def build_video():
    off, tot = offsets(); inputs = []; fc = []; k = 0
    for n in ORDER:
        d = CARD if n == 'card' else DN(n, TL)
        if n == 'card': inputs += ['-f', 'lavfi', '-i', f'color=c=black:s=1920x1080:r=30:d={d}']
        else: inputs += ['-i', f'render/s{n}.mkv']
        flt = f'[{k}:v]setpts=N/30/TB,fps=30,trim=end={d:.4f},setpts=PTS-STARTPTS,format=yuv420p'
        if n == 'card': flt += f",drawtext=fontfile={FONT}:text='3 DAYS EARLIER':fontsize=96:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:alpha='min(1,t/0.6)*min(1,({d}-t)/0.5)'"
        else:
            if n in LABELS: lab, a, b = LABELS[n]; flt += f",drawtext=fontfile={FONT}:text='{lab}':fontsize=50:fontcolor=white:x=60:y=48:box=1:boxcolor=black@0.5:boxborderw=16:enable='between(t,{a},{b})'"
            if n == '9':   # end card: guide boxes for the YouTube end-screen elements (right side), logo, labels
                flt += (f",drawbox=x=1090:y=170:w=720:h=405:color=white@0.9:t=4:enable='gte(t,2.3)',drawbox=x=1370:y=640:w=210:h=210:color=white@0.9:t=4:enable='gte(t,2.3)'"
                        f",drawtext=fontfile={FONT}:text='WATCH NEXT':fontsize=40:fontcolor=white:x=1090:y=118:enable='gte(t,2.3)':box=1:boxcolor=black@0.45:boxborderw=10"
                        f",drawtext=fontfile={FONT}:text='SUBSCRIBE':fontsize=38:fontcolor=white:x=1372:y=596:enable='gte(t,2.3)':box=1:boxcolor=black@0.45:boxborderw=10"
                        f",drawtext=fontfile={FONT}:text='BREVANE':fontsize=64:fontcolor=#ffd166:x=60:y=48:box=1:boxcolor=black@0.45:boxborderw=14:enable='gte(t,1.5)'")
            flt += f',fade=t=in:st=0:d={FIN.get(n, .3)},fade=t=out:st={d - FOUT.get(n, .3):.3f}:d={FOUT.get(n, .3)}'
        fc.append(flt + f'[v{k}]'); k += 1
    fc.append(''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=0[v]')
    cmd = ['ffmpeg', '-nostdin', '-y', '-v', 'error', *inputs, '-i', 'audio/ep4_final.wav', '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', f'{k}:a', '-r', '30', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'Brevane_04_Ghost.mp4']
    subprocess.run(cmd, check=True); print('video ok')
def chapters():
    off, tot = offsets(); names = {'1': 'Cold open: the janitor and the mask', '2': 'The Echo Box (how sound is recorded)', '3': 'The rumour', '4': 'Mom gets a phone call', '5': 'Nev becomes the Ghost', '6a': 'The ghost story spreads', '6b': 'Jake catches the Ghost', '7': 'Science fair: the box tells the truth', '8a': 'A rival, not an enemy', '8b': 'A second mask', '9': 'End card'}
    ts = lambda x: f'{int(x // 60)}:{int(x % 60):02d}'; rows = [(ts(off[n]), names[n]) for n in ORDER if n in names and n not in ('6a', '8b')]
    open('chapters.txt', 'w').write('\n'.join(f'{a} {b}' for a, b in rows) + '\n'); print(open('chapters.txt').read())
if __name__ == '__main__':
    os.makedirs('audio', exist_ok=True)
    if sys.argv[1] in ('audio', 'all'): build_audio(); build_srt()
    if sys.argv[1] in ('video', 'all'): chapters(); build_video()
