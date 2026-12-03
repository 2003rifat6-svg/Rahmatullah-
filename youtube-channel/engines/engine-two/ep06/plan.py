# Ep5 scene plan: per-scene LOCAL timelines + per-scene audio (voices level-matched, room tone, scene SFX).
# Output: timeline.json, audio/s<N>_raw.wav.   Usage: python3 plan.py [scenes, e.g. 2,3]
import json, subprocess, sys, os, numpy as np
L = json.load(open('lines.json')); SR = 48000; rng = np.random.default_rng(606)
sp = lambda k: [w for w in L[k]['words'] if w[0] not in ('<s>', '</s>', '<sil>')]
ss = lambda k: sp(k)[0][1] if sp(k) else 0.0
se = lambda k: sp(k)[-1][2] if sp(k) else L[k]['dur']
# scene: intro, [line, gap before], outro, room tone, sfx
SCR = json.load(open('script.json')); AN = {x['anchor']: x['i'] for x in SCR if x.get('anchor') is not None}
GAPB = {19: 1.4, 2: .9, 5: 3.2, 7: 1.2, 9: .9, 10: .3, 16: 2.5, 17: 2.5}; _ls = []
for x in SCR:
    g = 0 if x['i'] == 0 else .85
    if x.get('anchor') in GAPB: g = GAPB[x['anchor']]
    if x['i'] > 0 and SCR[x['i'] - 1].get('anchor') == 1: g = 3.4
    _ls.append([x['i'], g])
SC = {'1': {'intro': 6.0, 'lines': _ls, 'outro': 14.0, 'room': 'winter'}}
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
    S0 = lambda k: ln[str(AN[k])]['start']; T0 = lambda k: ln[str(AN[k])]['speechStart']; E0 = lambda k: ln[str(AN[k])]['speechEnd']
    tS0 = E0(1) + .15; tS1 = tS0 + 3.0; tB0 = E0(4) + .05; tStorm = S0(5) - 2; tSL0 = T0(6) + .8; tSL1 = tSL0 + 4.4; tP0, tP1 = T0(15), S0(17) - .3; tB, tB1 = T0(18), E0(19); tSafe = E0(17)
    wind = lp(rng.normal(0, 1, N), 60); k = np.clip((t - tStorm) / 4, 0, 1); k = k * np.where(t > tSafe, 1 - .55 * np.clip((t - tSafe) / 5, 0, 1), 1)
    out += wind * (.006 + .05 * k)                                                   # wind bed: calm -> storm -> softer
    for at in np.cumsum(rng.uniform(1.0, 3.0, 30)):
        if at < tStorm: bird(at, rng.uniform(3000, 4200), .1, .006)
    put(noise(tS1 - tS0, 8) * env(int((tS1 - tS0) * SR), .3, .3) * .09, tS0)         # sled slide hiss
    put(tone(110, .25, 18) * .35, tB0 + .85); put(noise(.2, 3) * env(int(.2 * SR), .005, .12) * .12, tB0 + .85)   # snowball thud
    put(noise(tSL1 - tSL0, 10) * env(int((tSL1 - tSL0) * SR), .4, .4) * .08, tSL0)    # basket sled slides away
    for at in np.arange(tP0, tP1, .55): put(np.sin(2 * np.pi * (500 + 120 * np.sin(at * 9)) * np.arange(int(.18 * SR)) / SR) * np.hanning(int(.18 * SR)) * .03, at)   # rope creaks
    for at in np.arange(tB + .2, tB1, .8): put(noise(.25, 14) * env(int(.25 * SR), .02, .15) * .07, at)   # scooping snow
    for at in np.cumsum(rng.uniform(.05, .3, 400)):                                    # campfire crackle
        if tB1 + .3 < at < T['dur'] - 1: put(rng.normal(0, 1, int(.01 * SR)) * np.exp(-np.arange(int(.01 * SR)) / (.002 * SR)) * .05, at)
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
