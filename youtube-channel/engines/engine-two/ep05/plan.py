# Ep5 scene plan: per-scene LOCAL timelines + per-scene audio (voices level-matched, room tone, scene SFX).
# Output: timeline.json, audio/s<N>_raw.wav.   Usage: python3 plan.py [scenes, e.g. 2,3]
import json, subprocess, sys, os, numpy as np
L = json.load(open('lines.json')); SR = 48000; rng = np.random.default_rng(5)
sp = lambda k: [w for w in L[k]['words'] if w[0] not in ('<s>', '</s>', '<sil>')]
ss = lambda k: sp(k)[0][1] if sp(k) else 0.0
se = lambda k: sp(k)[-1][2] if sp(k) else L[k]['dur']
# scene: intro, [line, gap before], outro, room tone, sfx
SC = {
  '1': {'intro': 3.2, 'lines': [[0, 0]], 'outro': 1.0, 'room': 'race', 'sfx': ['bikes', 'brake1']},
  '2': {'intro': 2.4, 'lines': [[1, 0], [2, .6], [3, 1.3], [4, .4], [5, .6], [6, .35], [7, .3], [8, .8]], 'outro': 1.0, 'room': 'yard', 'sfx': ['reveal2']},
  '3': {'intro': 2.2, 'lines': [[9, 0], [10, .5], [11, .4], [12, .3], [13, 1.8], [14, .4], [15, 1.4], [16, .5], [17, .5], [18, .4], [19, .4]], 'outro': 1.0, 'room': 'garage', 'sfx': ['sheet3', 'clank3', 'squeak3', 'oil3']},
  '4': {'intro': 2.6, 'lines': [[20, 0], [21, 2.6], [22, 2.6], [23, 2.8], [24, 2.8]], 'outro': 1.2, 'room': 'park', 'sfx': ['bush4', 'bikes', 'click4']},
  '4b': {'intro': 2.2, 'lines': [[25, 0], [26, .6], [27, .6]], 'outro': 1.0, 'room': 'sunset'},
  '5': {'intro': 1.4, 'lines': [[28, 0], [29, .4], [30, .4], [31, .3]], 'outro': .9, 'room': 'yard'},
  '6': {'intro': 4.2, 'lines': [[32, 0], [33, .5], [34, .9], [35, .7]], 'outro': 2.0, 'room': 'race', 'sfx': ['horn6']},
  '7': {'intro': 3.6, 'lines': [[36, 0], [37, 1.0], [38, 2.2], [39, .3], [40, 3.2]], 'outro': 3.0, 'room': 'race', 'sfx': ['bikes', 'slip7', 'click7']},
  '8': {'intro': 3.4, 'lines': [[41, 0], [42, 1.3], [43, 1.4], [44, 3.2], [45, .5], [46, .5], [47, .7]], 'outro': 1.2, 'room': 'woods', 'sfx': ['crash8', 'brake8', 'bikes']},
  '9': {'intro': 2.4, 'lines': [[48, 0], [49, .5], [50, 1.4], [51, .3], [52, 1.4], [53, 2.6]], 'outro': 3.6, 'room': 'race', 'sfx': ['bikes', 'click9', 'beep9', 'confetti9']},
  '10': {'intro': 2.0, 'lines': [[54, 0], [55, 1.6], [56, .6], [57, .6], [58, .5], [59, .4], [60, .4], [61, .6], [62, .5]], 'outro': 3.6, 'room': 'sunset', 'sfx': ['applause10', 'bush10']},
  '11': {'intro': 1.2, 'lines': [[63, 0]], 'outro': 13.0, 'room': 'sunset'},
}
def build(n):
    s = SC[n]; t = s['intro']; starts = {}; prev = None
    for k, gap in s['lines']:
        k = str(k)
        if prev is not None: t = prev + gap
        starts[k] = round(t - ss(k), 3); prev = starts[k] + se(k)
    dur = round(prev + s['outro'], 2)
    return {'dur': dur, 'lines': {k: {'start': v, 'who': L[k]['who'], 'thought': L[k]['thought'], 'speechStart': round(v + ss(k), 3), 'speechEnd': round(v + se(k), 3)} for k, v in starts.items()}, 'room': s['room'], 'sfx': s.get('sfx', [])}
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def load(f, fx=None):
    a = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', fx] if fx else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).astype(np.float64)
def mix(n, T):
    N = int(T['dur'] * SR); out = np.zeros(N); t = np.arange(N) / SR; ln = T['lines']
    S0 = lambda k: ln[str(k)]['speechStart']; E0 = lambda k: ln[str(k)]['speechEnd']
    def put(x, at, g=1.):
        i = int(at * SR)
        if i < 0: x = x[-i:]; i = 0
        m = min(len(x), N - i)
        if m > 0: out[i:i + m] += x[:m] * g
    def env(m, a=.02, r=.1): e = np.ones(m); ia, ir = int(a * SR), int(r * SR); e[:ia] = np.linspace(0, 1, ia); e[m - ir:] *= np.linspace(1, 0, ir); return e
    def noise(d, k=9): m = int(d * SR); return lp(rng.normal(0, 1, m), k)
    def tone(f, d, dec=20): m = int(d * SR); q = np.arange(m) / SR; return np.sin(2 * np.pi * f * q) * np.exp(-q * dec)
    def bird(at, f0=3200, dur=.14, g=.012): m = int(dur * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * (f0 + 500 * np.sin(q * 50)) * q) * np.hanning(m) * g, at)
    def crowd(a0, a1, g=.03, tail=1.5): m = int((a1 - a0) * SR); e = np.minimum(1, np.arange(m) / (.4 * SR)) * np.clip((m - np.arange(m)) / (tail * SR), 0, 1); put(lp(rng.normal(0, 1, m), 9) * g * e * (1 + .25 * np.sin(np.arange(m) / SR * 2.3)), a0)
    def clap(a0, a1, g=.1, tail=2.):
        for at in np.arange(a0, a1, .04):
            m = int(.012 * SR); k = float(np.clip((a1 - at) / tail, 0, 1)) ** 1.5; put(rng.normal(0, 1, m) * np.exp(-np.arange(m) / (.003 * SR)) * g * k * rng.uniform(.3, 1), at + rng.uniform(0, .03))
    def whir(a0, a1, g=.02, rate=7.):   # freewheel ticks + tyre hiss, fades in/out
        m = int((a1 - a0) * SR); e = np.minimum(1, np.arange(m) / (.5 * SR)) * np.clip((m - np.arange(m)) / (.6 * SR), 0, 1); put(lp(rng.normal(0, 1, m), 4) * g * .5 * e, a0)
        for at in np.arange(a0, a1, 1 / rate): k = min(1, (at - a0) / .5, (a1 - at) / .6); put(tone(rng.uniform(3000, 3800), .01, 300) * g * 2.2 * max(0, k), at)
    def click(at, g=.18): put(tone(2200, .02, 250) * g, at); put(tone(1400, .02, 250) * g * .8, at + .05)
    R = T['room']
    if R in ('yard', 'park', 'sunset'):
        out += lp(rng.normal(0, 1, N), 80) * .010 * (1 + .4 * np.sin(2 * np.pi * .13 * t))
        for at in np.cumsum(rng.uniform(.7, 2.6, 60)):
            if at < T['dur']: bird(at, rng.uniform(2800, 4300), rng.uniform(.08, .2), .010 if R != 'sunset' else .007)
    if R == 'garage':
        out += np.sin(2 * np.pi * 60 * t) * .002 + lp(rng.normal(0, 1, N), 60) * .005
        for at in np.cumsum(rng.uniform(1.5, 4, 20)):
            if at < T['dur']: bird(at, rng.uniform(2800, 4000), .12, .005)
    if R == 'race': crowd(0, T['dur'], .016, 1.0); out += lp(rng.normal(0, 1, N), 80) * .008
    if R == 'woods':
        out += lp(rng.normal(0, 1, N), 30) * .006 * (1 + .5 * np.sin(2 * np.pi * .21 * t))
        for at in np.cumsum(rng.uniform(.5, 1.8, 60)):
            if at < T['dur']: bird(at, rng.uniform(3000, 4800), rng.uniform(.06, .16), .012)
    fx = T.get('sfx', [])
    if 'bikes' in fx: whir(0, T['dur'], .018 if n != '9' else .026, 9 if n in ('9', '1') else 6)
    if 'brake1' in fx: put(noise(.6, 3) * env(int(.6 * SR)) * .05, 1.6)
    if 'reveal2' in fx: e = E0(2); put(noise(.5, 20) * env(int(.5 * SR), .2, .2) * .05, e + .15); put(noise(.9, 7) * env(int(.9 * SR), .05, .5) * .05, e + .55)   # curtain whoosh + "ooh"
    if 'sheet3' in fx: put(noise(.6, 25) * env(int(.6 * SR), .1, .3) * .08, .5)
    if 'clank3' in fx: put(tone(520, .5, 9) * .12, 1.5); put(tone(780, .4, 12) * .06, 1.5)
    if 'squeak3' in fx:
        e = E0(12)
        for i in range(3): m = int(.22 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * (1500 + 600 * np.sin(q * 30)) * q) * np.hanning(m) * .05, e + .35 + i * .42)
    if 'oil3' in fx:
        e = E0(14)
        for i in range(4): put(noise(.08, 3) * env(int(.08 * SR), .01, .04) * .05, e + .5 + i * .25)
        for i in range(5): click(e + 1.0 + i * .1, .06)
    if 'bush4' in fx: put(noise(.7, 6) * env(int(.7 * SR), .01, .5) * .14, S0(20) - 1.2); put(tone(90, .3, 12) * .2, S0(20) - 1.15)
    if 'click4' in fx: click(E0(23) + .2)
    if 'horn6' in fx: e = E0(35); m = int(1.1 * SR); q = np.arange(m) / SR; h = sum(np.sign(np.sin(2 * np.pi * f * q)) for f in (440, 554)) * env(m, .02, .2) * .05; put(h, e + .15); crowd(e + .3, T['dur'], .05, 1.2)
    if 'slip7' in fx: put(tone(300, .25, 18) * .12, 1.0); put(noise(.25, 3) * .04, 1.0)
    if 'click7' in fx: click(E0(39) + .1); click(E0(39) + .3)
    if 'crash8' in fx: put(noise(.5, 5) * env(int(.5 * SR), .005, .3) * .2, 1.4); put(tone(80, .5, 8) * .3, 1.42); put(noise(.8, 30) * env(int(.8 * SR), .01, .6) * .12, 1.5)   # thud + mud splat
    if 'brake8' in fx: put(noise(.7, 2) * env(int(.7 * SR), .01, .3) * .06, S0(42) - .8)
    if 'click9' in fx: click(E0(49) - .4)
    if 'beep9' in fx: e = E0(52) + 1.6; put(tone(1800, .18, 3) * .1, e); put(tone(1800, .18, 3) * .1, e + .25)
    if 'confetti9' in fx: e = E0(53); put(tone(160, .2, 25) * .3, e + .1); put(noise(.2, 2) * .1, e + .1); crowd(e + .15, T['dur'], .07, 2.0); clap(e + .3, T['dur'] - .1, .1, 2.2)
    if 'applause10' in fx: e = E0(54); clap(e + .2, e + 3.4, .1, 1.8); crowd(e + .2, e + 3.6, .04, 1.6)
    if 'bush10' in fx: a = E0(62) + 1.6; put(noise(.7, 6) * env(int(.7 * SR), .01, .5) * .13, a); crowd(a + .3, T['dur'] - .2, .035, 1.5)
    for k, v in ln.items():
        x = load(L[k]['file'], 'highpass=f=320,lowpass=f=5200,acompressor=threshold=-20dB:ratio=4' if L[k]['who'] == 'BO' else None)   # Coach Bo: megaphone colour
        if L[k]['thought']: x = x * .85; tl = np.convolve(x, np.exp(-np.arange(int(.08 * SR)) / (.03 * SR)) * .12, 'full')[:len(x) + int(.08 * SR)]; x = np.pad(x, (0, len(tl) - len(x))) + tl
        act = x[np.abs(x) > .02]; cur = 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9) if len(act) else -30
        g = float(np.clip(10 ** ((-18.5 - cur) / 20), .4, 2.2)); g = min(g, .92 / max(np.abs(x).max(), 1e-6)); put(x * g, v['start'])
    os.makedirs('audio', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', f'audio/s{n}_raw.wav'], input=out.tobytes(), check=True)
if __name__ == '__main__':
    want = sys.argv[1].split(',') if len(sys.argv) > 1 else list(SC)
    TL = json.load(open('timeline.json')) if os.path.exists('timeline.json') else {}
    for n in want: TL[n] = build(n); mix(n, TL[n]); print('scene', n, 'dur', TL[n]['dur'])
    json.dump(TL, open('timeline.json', 'w'), indent=1)
    print('total', round(sum(v['dur'] for v in TL.values()), 1))
