# Post-process Engine Two proof tests: audio (real voice lines, footsteps, room tone), on-screen labels, and for TEST D a
# waveform strip + the live viseme/phoneme letters so lip-sync can be checked against the sound.
import json, subprocess, numpy as np, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
SR = 48000; FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LN = json.load(open('lines2.json'))
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
rng = np.random.default_rng(5)
def step():
    n = int(.09 * SR); t = np.arange(n) / SR; e = np.exp(-t * 55)
    sc = np.convolve(rng.normal(0, 1, n) * np.exp(-t * 80), np.ones(12) / 12, 'same')
    return (np.sin(2 * np.pi * (90 - 300 * t) * t) * e * .5 + sc * .35) * .35
def room(n):  # quiet hallway room tone: filtered noise + very soft distant murmur
    x = np.convolve(rng.normal(0, 1, n), np.ones(40) / 40, 'same') * .02
    t = np.arange(n) / SR; return x + np.sin(2 * np.pi * 180 * t) * .002 * (1 + np.sin(2 * np.pi * .3 * t))
def audio(name, dur, voices=(), steps=()):
    out = room(int(SR * dur))
    for f, at in voices: x = load(f); i = int(at * SR); n = min(len(x), len(out) - i); out[i:i + n] += x[:n]
    for at, g in steps: x = step(); i = int(at * SR); n = min(len(x), len(out) - i); out[i:i + n] += x[:n] * g
    out = out / max(1e-9, np.abs(out).max()) * .89
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', f'{name}.wav'], input=out.tobytes(), check=True)
def esc(s): return s.replace(':', r'\:').replace("'", r"\'").replace(',', r'\,')
def labels(title, segs):  # segs: [(t0, t1, text)]
    f = [f"drawtext=fontfile={FONT}:text='{esc(title)}':x=40:y=34:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=14"]
    for a, b, txt in segs: f.append(f"drawtext=fontfile={FONT}:text='{esc(txt)}':x=40:y=h-110:fontsize=46:fontcolor=#ffe14d:box=1:boxcolor=black@0.55:boxborderw=14:enable='between(t,{a},{b})'")
    return ','.join(f)
CLEAN = {'D', 'F', 'G'}   # owner review: no debug text / labels / waveform over the picture for these
def finish(name, title, segs, extra_inputs=(), complex_filter=None):
    if name[-1] in CLEAN:
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', f'test/{name}.mp4', '-i', f'{name}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', f'../previews/EngineTwo_{name}.mp4']
        subprocess.run(cmd, check=True); print('ok clean', name); return
    if complex_filter is None:
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', f'test/{name}.mp4', '-i', f'{name}.wav', '-vf', labels(title, segs), '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', f'../previews/EngineTwo_{name}.mp4']
    else:
        cmd = ['ffmpeg', '-y', '-v', 'error', '-i', f'test/{name}.mp4', '-i', f'{name}.wav', '-filter_complex', complex_filter + ',' + labels(title, segs) + '[v]', '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', f'../previews/EngineTwo_{name}.mp4']
    subprocess.run(cmd, check=True); print('ok', name)

walk_steps = [(.75, .6), (1.3, .8), (1.82, .7), (2.33, .8), (2.85, .7), (3.35, .55), (3.85, .45), (4.25, .4)]
jobs = sys.argv[1:] or list('ABCDEFG')
if 'A' in jobs:
    audio('testA', 9.5, steps=walk_steps)
    finish('testA', 'TEST A - body rig & movement', [(0, 3.6, 'walk: feet locked to the floor, heel-toe, arms swing opposite'), (3.6, 4.5, 'stop + turn with steps'),
        (4.5, 5.6, 'raise arm: shoulder + elbow bend (IK)'), (5.6, 6.6, 'both arms up'), (6.6, 9.5, 'real skeleton: 19 bones, skinned body')])
if 'B' in jobs:
    audio('testB', 9)
    finish('testB', 'TEST B - hands & fingers (AnimationMixer clip)', [(0, .9, 'open hand'), (.9, 1.6, 'fist'), (1.6, 2.2, '1'), (2.2, 2.8, '2'), (2.8, 3.4, '3'), (3.4, 4.0, '4'),
        (4.0, 4.7, '5 (thumb out)'), (4.7, 5.4, 'point'), (5.4, 6.2, 'open'), (6.2, 9, 'talking gestures (springs, fingers follow)')])
if 'C' in jobs:
    audio('testC', 9)
    finish('testC', 'TEST C - facial acting', [(0, 1.2, 'blink'), (1.2, 1.9, 'look left (eyes lead, head follows)'), (1.9, 2.6, 'look right'), (2.6, 3.3, 'look up'),
        (3.3, 4.5, 'happy'), (4.5, 5.7, 'surprised'), (5.7, 6.9, 'worried'), (6.9, 8.1, 'angry'), (8.1, 9, 'neutral')])
if 'D' in jobs:
    L = LN['34']; ST = .6
    audio('testD', 7.2, voices=[(L['file'], ST)])
    # phoneme -> viseme subtitles (ASS) shown live under the face
    sys.path.insert(0, HERE)
    P2V = {'P': 'A', 'B': 'A', 'M': 'A', 'F': 'G', 'V': 'G', 'EH': 'C', 'AE': 'C', 'AH': 'C', 'EY': 'C', 'AA': 'D', 'AY': 'D', 'AW': 'D', 'AO': 'E', 'ER': 'E', 'OY': 'E', 'UW': 'F', 'UH': 'F', 'OW': 'F', 'W': 'F', 'R': 'F', 'L': 'H', 'SIL': 'X'}
    def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h}:{m:02d}:{s:05.2f}'
    ass = ['[Script Info]', 'PlayResX: 1920', 'PlayResY: 1080', '', '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV',
        'Style: V,DejaVu Sans,64,&H0000FFFF,&H00000000,&H80000000,1,3,6,0,3,40,60,250', '', '[Events]', 'Format: Layer, Start, End, Style, Text']
    for ph, a, b in L['phones']: ass.append(f'Dialogue: 0,{ts(ST + a)},{ts(ST + b)},V,{ph} -> mouth {P2V.get(ph, "B")}')
    open('testD.ass', 'w').write('\n'.join(ass))
    cf = "[1:a]showwaves=s=1920x200:mode=cline:rate=30:colors=#7CFFB2,format=rgba,colorchannelmixer=aa=0.85[w];[0:v][w]overlay=0:H-200,ass=testD.ass"
    finish('testD', 'TEST D - real lip-sync (pocketsphinx phonemes from the real voice)', [(0, ST, 'line: Hola. Me llamo Nev. Son las... six fifty-nine.')], complex_filter=cf)
if 'E' in jobs:
    audio('testE', 10.2, voices=[(LN['36']['file'], .5), (LN['22']['file'], 5.0)])
    finish('testE', 'TEST E - two-character acting (automatic from the audio)', [(.5, 3.0, 'Jake: gestures on stressed syllables / Nev: surprised'), (3.0, 5.0, 'Nev nods at phrase ends'),
        (5.0, 7.6, 'Nev: worried, hand to chin'), (7.6, 10.2, 'Jake laughs (driven by the laugh audio) - Nev laughs along')])
if 'F' in jobs:
    audio('testF', 11, voices=[(LN['45']['file'], 5.0)], steps=[(.9, .6), (1.45, .8), (1.98, .7), (2.5, .8), (3.02, .7), (3.5, .55), (4.2, .45), (4.55, .4)])
    finish('testF', 'TEST F - cinematic camera presets', [(0, 1.8, 'WIDE (establishing)'), (1.8, 4.2, 'TRACKING'), (4.2, 5.0, 'TWO-SHOT'), (5.0, 7.1, 'OVER-THE-SHOULDER'),
        (7.1, 8.1, 'CLOSE-UP'), (8.1, 9.6, 'REACTION'), (9.6, 11, 'MEDIUM')])
if 'G' in jobs:
    audio('testG', 8)
    finish('testG', 'TEST G - environment & lighting (school hallway kit)', [(0, 2.7, 'procedural set: lockers, notes, posters, clock'), (2.7, 5.4, 'trophy case, doors, exit sign, window light'), (5.4, 8, 'tiles, ceiling lights, contact shadows')])
