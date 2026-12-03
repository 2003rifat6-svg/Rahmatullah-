# Ep4 scene plan: per-scene LOCAL timelines (each scene is its own clip, so changing one scene never forces a re-render
# of the others) + per-scene audio (voices, room tone, scene SFX). Output: timeline.json, audio/s<N>.wav
# Usage: python3 plan.py [scene numbers, e.g. 2,3]
import json, subprocess, sys, os, numpy as np
L = json.load(open('lines.json')); SR = 48000; rng = np.random.default_rng(4)
sp = lambda k: [w for w in L[k]['words'] if w[0] not in ('<s>', '</s>', '<sil>')]
ss = lambda k: sp(k)[0][1] if sp(k) else 0.0
se = lambda k: sp(k)[-1][2] if sp(k) else L[k]['dur']
# scene: intro (s before the first line), list of [line id, gap before it], outro (s after the last line), room tone
SC = {
  '2': {'intro': 2.2, 'lines': [[3, 0], [4, .7], [5, .45], [6, .4], [7, .45], [8, .35], [9, .4], [10, .8], [11, .6], [12, .9], [13, .35]], 'outro': 2.8, 'room': 'class'},
  '3': {'intro': 2.4, 'lines': [[14, 0], [15, .4], [16, .4], [17, .55], [18, .5], [19, .45]], 'outro': 3.2, 'room': 'cafeteria'},
  '4': {'intro': 2.6, 'lines': [[20, 0], [21, .45], [22, .5], [23, 1.1], [24, .9]], 'outro': 3.0, 'room': 'kitchen'},
  '6a': {'intro': 2.4, 'lines': [[30, 0], [31, .6]], 'outro': 2.0, 'room': 'yard'},
  '6b': {'intro': 4.4, 'lines': [[32, 0], [33, .5], [34, .4], [35, .5], [36, .45], [37, .5]], 'outro': 2.4, 'room': 'night', 'sfx': ['steps6b', 'grab6b']},
  '7': {'intro': 3.2, 'lines': [[38, 0], [39, 2.6], [40, .5], [41, .5], [42, .4], [43, .9], [44, 2.3], [45, .7], [46, .5], [47, .6]], 'outro': 4.0, 'room': 'fair', 'sfx': ['applause7', 'gasp7', 'applause7b']},
  '8a': {'intro': 2.4, 'lines': [[48, 0], [49, .6], [50, .5]], 'outro': 2.0, 'room': 'sunset'},
  '8b': {'intro': 3.6, 'lines': [[51, 0]], 'outro': 2.6, 'room': 'night', 'sfx': ['click8b']},
  '9': {'intro': 1.4, 'lines': [[52, 0]], 'outro': 13.0, 'room': 'sunset'},
  '1': {'intro': 2.6, 'lines': [[0, 0], [1, .6], [2, .9]], 'outro': 3.4, 'room': 'night', 'sfx': ['steps1']},
  '5': {'intro': 3.2, 'lines': [[25, 0], [26, .7], [27, .8], [28, 1.0], [29, .8]], 'outro': 3.0, 'room': 'night', 'sfx': ['steps5']},
}
def build(n):
    s = SC[n]; t = s['intro']; sfx = s.get('sfx', []); starts = {}; prev = None
    for k, gap in s['lines']:
        k = str(k)
        if prev is not None: t = prev + gap
        starts[k] = round(t - ss(k), 3); prev = starts[k] + se(k)
    dur = round(prev + s['outro'], 2)
    return {'dur': dur, 'lines': {k: {'start': v, 'who': L[k]['who'], 'thought': L[k]['thought'], 'speechStart': round(v + ss(k), 3), 'speechEnd': round(v + se(k), 3)} for k, v in starts.items()}, 'room': s['room'], 'sfx': sfx}
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def load(f, fx=None):
    if fx: return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', fx, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
    return load0(f)
def load0(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def mix(n, T):
    N = int(T['dur'] * SR); out = np.zeros(N); t = np.arange(N) / SR
    def put(x, at, g=1.): i = int(at * SR); m = min(len(x), N - i); out[i:i + m] += x[:m] * g
    def bird(at, f0=3200, dur=.14, g=.014):
        m = int(dur * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * (f0 + 500 * np.sin(q * 50)) * q) * np.hanning(m) * g, at)
    def steps(a0, a1, every=.55, g=.35, soft=False):
        for at in np.arange(a0, a1, every):
            m = int(.09 * SR); q = np.arange(m) / SR; e = np.exp(-q * (70 if soft else 55)); sc = lp(rng.normal(0, 1, m) * np.exp(-q * 80), 12)
            put((np.sin(2 * np.pi * (90 - 300 * q) * q) * e * .5 + sc * .35) * g * (0.7 if soft else 1), at)
    def crowd(a0, a1, g=.03, tail=0.):
        m = int((a1 - a0) * SR); e = np.minimum(1, np.arange(m) / (.3 * SR))
        if tail: e = e * np.clip((m - np.arange(m)) / (tail * SR), 0, 1)
        put(lp(rng.normal(0, 1, m), 9) * g * e, a0)
    def clap(a0, a1, g=.12, tail=0.):
        for at in np.arange(a0, a1, .045):
            m = int(.012 * SR); k = 1. if not tail else float(np.clip((a1 - at) / tail, 0, 1)) ** 1.5   # tail: applause thins out and dies away naturally
            put(rng.normal(0, 1, m) * np.exp(-np.arange(m) / (.003 * SR)) * g * k * rng.uniform(.3, 1), at + rng.uniform(0, .03))
    R = T['room']
    if R == 'class': out += lp(rng.normal(0, 1, N), 40) * .007 + np.sin(2 * np.pi * 120 * t) * .0012                       # hum of the lights
    if R == 'cafeteria':                                                                                                     # lunchroom murmur + cutlery
        out += lp(rng.normal(0, 1, N), 12) * .02 * (1 + .3 * np.sin(2 * np.pi * .17 * t))
        for at in np.cumsum(rng.uniform(.3, 1.4, 80)):
            if at < T['dur']: m = int(.05 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * rng.uniform(2500, 4200) * q) * np.exp(-q * 70) * .02, at)
    if R == 'kitchen':                                                                                                       # fridge hum, clock tick, a pan sizzle
        out += np.sin(2 * np.pi * 60 * t) * .004 + np.sin(2 * np.pi * 120 * t) * .002 + lp(rng.normal(0, 1, N), 6) * .004 * (1 + np.sin(2 * np.pi * .4 * t))
        for at in np.arange(.5, T['dur'], 1.0): m = int(.01 * SR); put(rng.normal(0, 1, m) * np.exp(-np.arange(m) / (.002 * SR)) * .03, at)
    if R in ('yard', 'sunset'):                                                                                              # wind, birds, far-off kids
        out += lp(rng.normal(0, 1, N), 80) * .012 * (1 + .4 * np.sin(2 * np.pi * .13 * t)) + lp(rng.normal(0, 1, N), 14) * .004
        for at in np.cumsum(rng.uniform(.6, 2.4, 40)):
            if at < T['dur']: bird(at, rng.uniform(2800, 4200), rng.uniform(.08, .2))
    if R == 'night':                                                                                                         # low building hum, wind, crickets far away
        out += lp(rng.normal(0, 1, N), 160) * .02 + np.sin(2 * np.pi * 55 * t) * .004
        for at in np.arange(.4, T['dur'], .42): m = int(.05 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * 4300 * q) * np.hanning(m) * .004, at)
    if R == 'fair':
        crowd(0, T['dur'], .018)
    for sx in T.get('sfx', []):
        if sx == 'steps6b': steps(.6, 3.6, .62, .28, True)
        if sx == 'grab6b': m = int(.15 * SR); q = np.arange(m) / SR; put(lp(rng.normal(0, 1, m), 20) * np.exp(-q * 30) * .12, 3.7)
        if sx == 'steps1': steps(.5, 2.4, .6, .3, True)
        if sx == 'steps5': steps(.6, 2.9, .6, .25, True)
        if sx == 'click8b': m = int(.03 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * 1800 * q) * np.exp(-q * 160) * .25, 1.2); put(np.sin(2 * np.pi * 120 * q) * np.exp(-q * 20) * .2, 1.9)
        if sx.startswith('applause7'):
            ln = T['lines']; end38 = ln['38']['speechEnd'] if '38' in ln else 0; end47 = ln['47']['speechEnd'] if '47' in ln else T['dur'] - 4
            if sx == 'applause7': clap(end38 + .2, end38 + 2.4, .09)
            if sx == 'applause7b': clap(end47 + .3, T['dur'] - .2, .12, tail=2.2); crowd(end47 + .3, T['dur'] - .2, .03, tail=2.4)
        if sx == 'gasp7':
            t43 = T['lines']['43']['speechEnd']; m = int(.6 * SR); q = np.arange(m) / SR; put(lp(rng.normal(0, 1, m), 7) * np.sin(np.pi * q / .6) * .06, t43 + .5)
    for k, v in T['lines'].items():
        x = load(L[k]['file'], 'highpass=f=450,lowpass=f=3000,acompressor=threshold=-18dB:ratio=6,volume=1.3' if L[k].get('recording') else None)
        if L[k]['thought']:   # inner voice: closer, softer, a short airy tail
            x = x * .85; tail = np.convolve(x, np.exp(-np.arange(int(.08 * SR)) / (.03 * SR)) * .12, 'full')[:len(x) + int(.08 * SR)]; x = np.pad(x, (0, len(tail) - len(x))) + tail
        if n == '7' and not L[k].get('recording'):   # outdoor fair: Lane -13 dB vs Rex/Park -20..-24 dB -> bring every line to the same speech level
            act = x[np.abs(x) > .02]; cur = 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9); g = 10 ** ((-18.5 - cur) / 20); g = float(np.clip(g, .4, 2.2)); g = min(g, .92 / max(np.abs(x).max(), 1e-6)); x = x * g
            print('  s7 line', k, L[k]['who'], 'level', round(cur, 1), '-> gain', round(20 * np.log10(g), 1), 'dB')
        put(x, v['start'])
    os.makedirs('audio', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', f'audio/s{n}_raw.wav'], input=out.tobytes(), check=True)
if __name__ == '__main__':
    want = sys.argv[1].split(',') if len(sys.argv) > 1 else list(SC)
    TL = json.load(open('timeline.json')) if os.path.exists('timeline.json') else {}
    for n in want: TL[n] = build(n); mix(n, TL[n]); print('scene', n, 'dur', TL[n]['dur'])
    json.dump(TL, open('timeline.json', 'w'), indent=1)
