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
  2: {'intro': 2.2, 'lines': [[3, 0], [4, .7], [5, .45], [6, .4], [7, .45], [8, .35], [9, .4], [10, .8], [11, .6], [12, .9], [13, .35]], 'outro': 2.8, 'room': 'class'},
  3: {'intro': 2.4, 'lines': [[14, 0], [15, .4], [16, .4], [17, .55], [18, .5], [19, .45]], 'outro': 3.2, 'room': 'cafeteria'},
}
def build(n):
    s = SC[n]; t = s['intro']; starts = {}; prev = None
    for k, gap in s['lines']:
        k = str(k)
        if prev is not None: t = prev + gap
        starts[k] = round(t - ss(k), 3); prev = starts[k] + se(k)
    dur = round(prev + s['outro'], 2)
    return {'dur': dur, 'lines': {k: {'start': v, 'who': L[k]['who'], 'thought': L[k]['thought'], 'speechStart': round(v + ss(k), 3), 'speechEnd': round(v + se(k), 3)} for k, v in starts.items()}, 'room': s['room']}
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def mix(n, T):
    N = int(T['dur'] * SR); out = np.zeros(N); t = np.arange(N) / SR
    def put(x, at, g=1.): i = int(at * SR); m = min(len(x), N - i); out[i:i + m] += x[:m] * g
    if T['room'] == 'class': out += lp(rng.normal(0, 1, N), 40) * .007 + np.sin(2 * np.pi * 120 * t) * .0012                       # hum of the lights
    if T['room'] == 'cafeteria':                                                                                                     # lunchroom murmur + cutlery
        out += lp(rng.normal(0, 1, N), 12) * .02 * (1 + .3 * np.sin(2 * np.pi * .17 * t))
        for at in np.cumsum(rng.uniform(.3, 1.4, 80)):
            if at < T['dur']: m = int(.05 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * rng.uniform(2500, 4200) * q) * np.exp(-q * 70) * .02, at)
    for k, v in T['lines'].items():
        x = load(L[k]['file'])
        if L[k]['thought']:   # inner voice: closer, softer, a short airy tail
            x = x * .85; tail = np.convolve(x, np.exp(-np.arange(int(.08 * SR)) / (.03 * SR)) * .12, 'full')[:len(x) + int(.08 * SR)]; x = np.pad(x, (0, len(tail) - len(x))) + tail
        put(x, v['start'])
    os.makedirs('audio', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', f'audio/s{n}_raw.wav'], input=out.tobytes(), check=True)
if __name__ == '__main__':
    want = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else list(SC)
    TL = json.load(open('timeline.json')) if os.path.exists('timeline.json') else {}
    for n in want: TL[str(n)] = build(n); mix(n, TL[str(n)]); print('scene', n, 'dur', TL[str(n)]['dur'])
    json.dump(TL, open('timeline.json', 'w'), indent=1)
