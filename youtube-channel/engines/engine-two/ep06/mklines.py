# cuts.json + script.json -> lines.json (phones, words, loudness envelope per line) for lip-sync
import json, subprocess, sys
C = json.load(open('cuts.json')); S = json.load(open('script.json')); out = {}
for k, c in C.items():
    s = S[int(k)]; r = json.loads(subprocess.run([sys.executable, '../phonemes.py', c['file'], s['text']], capture_output=True, text=True, cwd='.').stdout)
    out[k] = {**c, 'text': s['text'], 'scene': s['scene'], 'thought': s['thought'], 'recording': False, 'anchor': s.get('anchor'), **r}
json.dump(out, open('lines.json', 'w')); print('lines', len(out), 'no-phones', [k for k, v in out.items() if not v['phones']])
