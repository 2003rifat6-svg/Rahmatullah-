# Integrated test: build the shot/line timeline from the real voice timings, then mix the audio (voices + room tones +
# footsteps + shake rumble + eruption whoosh/splats + Jake's real laugh from Ep3 L17). Output: timeline.json, int_audio.wav
import json, subprocess, numpy as np
L = json.load(open('lines.json')); SR = 48000
sp = lambda k: [w for w in L[k]['words'] if w[0] not in ('<s>', '</s>', '<sil>')]
ss = lambda k: sp(k)[0][1]; se = lambda k: sp(k)[-1][2]
T = {}; t = 3.4                                    # D00 speech starts after Nev's walk-in
gaps = {'D01': .45, 'D02': .4, 'D03': .5, 'D04': .45, 'D05': .5, 'D06': .95}
order = ['D00', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06']
for k in order:
    if k != 'D00': t = prevEnd + gaps[k]
    T[k] = round(t - ss(k), 3); prevEnd = T[k] + se(k)
A_END = round(prevEnd + 1.4, 2); B0 = A_END
t = B0 + 2.2
for k, g in [('D07', 0), ('D08', .45), ('D09', .45)]:
    if g: t = prevEnd + g
    T[k] = round(t - ss(k), 3); prevEnd = T[k] + se(k)
wait = T['D09'] + [w for w in L['D09']['words'] if w[0] == 'wait'][0][1]
ERUPT = round(prevEnd + .6, 2); LAUGH = round(ERUPT + .75, 2); LAUGH_SRC = 3.1
CATCH = round(LAUGH + 2.9, 2); END = round(CATCH + 3.6, 2)   # pancake flips from the pan onto Nev's plate, then the final wide
tl = {'lines': {k: {'start': T[k], 'who': L[k]['who'], 'speechStart': round(T[k] + ss(k), 3), 'speechEnd': round(T[k] + se(k), 3)} for k in T},
      'A_END': A_END, 'B0': B0, 'SHAKE': round(wait, 2), 'ERUPT': ERUPT, 'LAUGH': LAUGH, 'LAUGH_SRC': LAUGH_SRC, 'CATCH': CATCH, 'END': END}
json.dump(tl, open('timeline.json', 'w'), indent=1); print(json.dumps(tl, indent=1))

rng = np.random.default_rng(3)
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def load(f, ss=0):
    f = f if os.path.isabs(f) else os.path.join(ROOT, f)
    assert os.path.exists(f), 'missing audio ' + f      # never mix silently without a voice line again
    x = _load(f, ss); assert len(x) > SR * .3, 'empty audio ' + f; return x
def _load(f, ss=0): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
N = int(END * SR); out = np.zeros(N)
def put(x, at, g=1.):
    i = int(at * SR); n = min(len(x), N - i); out[i:i + n] += x[:n] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
# room tones: classroom (air + faint distant kids), kitchen (fridge hum + faint birds)
a = int(A_END * SR); t_ = np.arange(N) / SR
room = lp(rng.normal(0, 1, N), 40) * .009
room[:a] += np.sin(2 * np.pi * 210 * t_[:a]) * .0015 * (1 + np.sin(2 * np.pi * .23 * t_[:a]))
room[a:] += np.sin(2 * np.pi * 60 * t_[a:]) * .004 + np.sin(2 * np.pi * 120 * t_[a:]) * .002
for bt in np.arange(B0 + .5, END, 2.7): put(np.sin(2 * np.pi * (3200 + 400 * np.sin(np.arange(int(.12 * SR)) / SR * 60)) * np.arange(int(.12 * SR)) / SR) * np.hanning(int(.12 * SR)) * .006, bt + rng.random())
# smooth the room-tone change at the location cut (classroom -> kitchen): short crossfade, no click
w = int(.5 * SR); xf = np.linspace(0, 1, 2 * w); seg = slice(a - w, a + w)
roomA = lp(rng.normal(0, 1, 2 * w), 40) * .009 + np.sin(2 * np.pi * 210 * t_[seg]) * .0015; roomB = room[seg].copy()
room[seg] = roomA * (1 - xf) + roomB * xf
out += room
# footsteps for the walk-in (0.4..3.0, ~0.52 s per step)
def step():
    n = int(.09 * SR); tt = np.arange(n) / SR; e = np.exp(-tt * 55); sc = lp(rng.normal(0, 1, n) * np.exp(-tt * 80), 12)
    return (np.sin(2 * np.pi * (90 - 300 * tt) * tt) * e * .5 + sc * .35) * .3
for st in np.arange(.55, 3.0, .52): put(step(), st, .8)
# shake rumble (from "wait" to the eruption) + rattling
n = int((ERUPT - wait) * SR); tt = np.arange(n) / SR
rum = lp(rng.normal(0, 1, n), 200) * 6 * np.minimum(1, tt / .6) * (1 + .5 * np.sin(2 * np.pi * 11 * tt)); put(rum * .05, wait)
for k in range(int((ERUPT - wait) / .07)): put(lp(rng.normal(0, 1, int(.02 * SR)), 3) * .05 * min(1, k * .07 / .8), wait + k * .07 + rng.random() * .02)
# eruption: pop + whoosh up, then splats as the batter lands
n = int(.9 * SR); tt = np.arange(n) / SR
put(np.sin(2 * np.pi * (70 + 30 * tt) * tt) * np.exp(-tt * 9) * .5, ERUPT)
put(lp(rng.normal(0, 1, n), 6) * np.exp(-tt * 3) * np.minimum(1, tt / .05) * .25, ERUPT)
for k, d in enumerate([.45, .55, .62, .7, .78, .9, 1.02]):
    m = int(.12 * SR); q = np.arange(m) / SR; put(lp(rng.normal(0, 1, m), 4) * np.exp(-q * 40) * .22 + np.sin(2 * np.pi * 180 * q) * np.exp(-q * 50) * .12, ERUPT + d)
# pancake flip (soft whoosh) + plop on the plate
n = int(.5 * SR); tt = np.arange(n) / SR; put(lp(rng.normal(0, 1, n), 8) * np.sin(np.pi * tt / .5) * .08, CATCH - .75)
m = int(.15 * SR); q = np.arange(m) / SR; put(np.sin(2 * np.pi * (220 - 400 * q) * q) * np.exp(-q * 30) * .35 + lp(rng.normal(0, 1, m), 5) * np.exp(-q * 45) * .15, CATCH)
# voices
for k, v in tl['lines'].items(): put(load(L[k]['file']), v['start'])
put(load(L['L17']['file'], LAUGH_SRC), LAUGH)
out = out / np.abs(out).max() * .9
# LINEAR loudness normalisation (one fixed gain + peak limiter). The old one-pass loudnorm was dynamic: it pumped the
# room tone up to speech level in every pause, so the dialogue sounded buried.
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', 'pre.wav'], input=out.tobytes(), check=True)
import re
m = subprocess.run(['ffmpeg', '-i', 'pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = -14 - I
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'pre.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=false', '-ar', '48000', 'int_audio.wav'], check=True); print('gain', round(g, 2))
print('audio ok', END)
