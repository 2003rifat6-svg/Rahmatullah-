# Ep5 voices: one Gemini TTS call per character (all of that character's lines, one-second pauses), then forced
# alignment (pocketsphinx) of the whole take against the known text, cut in the gap between lines at the quietest
# 40 ms point, and every cut line re-aligned to its own text to verify nothing was clipped.
# Usage: python3 voice.py tts [GROUP,...]  |  python3 voice.py cut
import json, base64, urllib.request, time, sys, os, subprocess
import numpy as np
sys.path.insert(0, '..'); from fa_helpers import norm, PR
from pocketsphinx import Decoder
S = json.load(open('script.json'))
KEYF = os.environ.get('GK', '/tmp/claude-0/-home-user-Rahmatullah-/1be48efa-d371-5190-be39-2e8d523e5a02/scratchpad/.gemkey')
V = {  # voice, direction (NEV/JAKE/REX/MOM/LANE keep their Ep4 voices; new lines only)
 'NEV': ('Achird', 'a 13-year-old American boy, natural and warm, an underdog who works hard. Lines marked as thoughts are said quieter and closer, like thinking out loud. Out of breath and determined during the race. Leave a clear one-second pause between lines'),
 'JAKE': ('Puck', "a goofy, loyal, energetic 13-year-old best friend with great comic timing, cheering loudly during the race. Leave a clear one-second pause between lines"),
 'MIA': ('Leda', "a smart, confident, friendly 13-year-old girl who fixes bikes and loves science; quick and witty, shouts encouragement during the race. Leave a clear one-second pause between lines"),
 'REX': ('Algieba', 'a smug 13-year-old rival who thinks he is clever; later hurt in the mud, scared, and at the end honest and quietly grateful. Leave a clear one-second pause between lines'),
 'BROCK': ('Orus', "a big, slow-thinking 13-year-old sidekick, deep voice, unsure. Leave a clear one-second pause between lines"),
 'DASH': ('Zubenelgenubi', "a skinny 13-year-old sidekick who always agrees, eager and squeaky. Leave a clear one-second pause between lines"),
 'BO': ('Sadachbia', "an excited, funny sports announcer coach shouting into a megaphone at a kids bike race, big energy, comic timing, builds to a frantic photo finish. Leave a clear one-second pause between lines"),
 'MOM': ('Sulafat', 'a warm, caring American mom telling a proud family story with a smile. Leave a clear one-second pause between lines'),
 'LANE': ('Gacrux', 'a cheerful, formal school principal speaking to a crowd, warm and proud at the award. Leave a clear one-second pause between lines'),
 'MARSHAL': ('Alnilam', "a calm, kind adult race marshal, quick and reassuring. Leave a clear one-second pause between lines"),
}
def tts(group):
    out = f'vo/{group}.wav'
    if os.path.exists(out): print('have', out); return
    voice, style = V[group]; text = '\n\n'.join(s['text'] for s in S if s['who'] == group)
    body = {"model": "gemini-3.8-flash-tts", "store": False, "input": [{"type": "user_input", "content": [{"type": "text", "text": text, "annotations": [{"type": "speech_metadata", "style": style}]}]}],
            "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": voice}]}}
    KEY = open(KEYF).read().strip()
    for a in range(5):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': KEY}), timeout=300))
            b = [b for s in d.get('steps', []) if s.get('type') == 'model_output' for b in s.get('content', []) if b.get('type') == 'audio'][-1]
            open(out, 'wb').write(base64.b64decode(b['data'])); print('ok', out, flush=True); return
        except Exception as e:
            m = e.read()[:300] if hasattr(e, 'read') else b''; print(' retry', a, str(e)[:60], m, flush=True)
            if b'per day' in m.lower() or b'quota' in m.lower() and b'day' in m.lower(): sys.exit('DAILY_QUOTA')
            if b'high demand' in m.lower() or b'503' in str(e).encode(): time.sleep(30); continue
            time.sleep(25)
    sys.exit('FAIL ' + group)
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16)
def decoder():
    d = Decoder(samprate=16000)
    for k, v in PR.items():
        try: d.add_word(k, v, False)
        except RuntimeError: pass      # already in the dictionary
    return d
def align(x, words):
    d = decoder(); d.set_align_text(' '.join(words)); d.start_utt(); d.process_raw(x.tobytes(), full_utt=True); d.end_utt()
    if d.hyp() is None: return None
    return [(s.word.split('(')[0], s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]
def quietest(x, c, win=.12):
    h = 640; a = max(0, int((c - win) * 16000)); b = min(len(x) - h, int((c + win) * 16000)); xf = x.astype(float)
    e = [np.sqrt(np.mean(xf[i:i + h] ** 2)) for i in range(a, b, 80)]; return (a + 80 * int(np.argmin(e)) + h / 2) / 16000
def cut():
    res = {}; bad = 0
    for g in V:
        if not os.path.exists(f'vo/{g}.wav'): print('missing', g); continue
        idx = [s['i'] for s in S if s['who'] == g]; words, owner = [], []
        for n, i in enumerate(idx): w = norm(S[i]['text']); words += w; owner += [n] * len(w)
        x = pcm(f'vo/{g}.wav'); segs = align(x, words)
        if segs is None or len(segs) != len(words): print(g, 'ALIGN PROBLEM', None if segs is None else len(segs), len(words)); bad += 1; continue
        b = [max(0, segs[0][1] - .12)]
        for n in range(1, len(idx)):
            last = max(k for k in range(len(words)) if owner[k] == n - 1); e, s = segs[last][2], segs[last + 1][1]
            b.append(round(quietest(x, (e + s) / 2 if s > e else e, min(.12, max(.03, (s - e) / 2))), 3))
        b.append(min(len(x) / 16000, segs[-1][2] + .3))
        for n, i in enumerate(idx):
            a0, b0 = b[n], b[n + 1]; f = f'lines/L{i:02d}.wav'
            # 15 ms fade-in, 60 ms fade-out (no clicks, voices never stop dead)
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(a0), '-t', str(b0 - a0), '-i', f'vo/{g}.wav', '-af', f'afade=t=in:d=0.015,afade=t=out:st={max(0, b0 - a0 - .06):.3f}:d=0.06', f], check=True)
            ok = align(pcm(f), norm(S[i]['text'])) is not None
            if not ok: bad += 1
            res[i] = {'file': f, 'who': g, 'dur': round(b0 - a0, 3), 'verified': ok}
            print(f"{g:5s} L{i:02d} {b0 - a0:5.2f}s {'OK ' if ok else 'BAD'} {S[i]['text'][:60]}")
    json.dump(res, open('cuts.json', 'w'), indent=1); print('lines', len(res), 'problems', bad)
if __name__ == '__main__':
    if sys.argv[1] == 'tts':
        for g in (sys.argv[2].split(',') if len(sys.argv) > 2 else list(V)): tts(g); time.sleep(21)
    else: cut()
