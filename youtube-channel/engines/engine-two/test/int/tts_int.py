# Integrated-test dialogue TTS (Gemini TTS free tier, same pipeline/voices as Ep3: Nev=Achird, Jake=Puck). One call per line.
import json, base64, urllib.request, time, sys, os
KEY = open('/tmp/claude-0/-home-user-Rahmatullah-/1be48efa-d371-5190-be39-2e8d523e5a02/scratchpad/.gemkey').read().strip()
V = {'NEV': ('Achird', 'a teenage boy, confident and a bit mischievous, natural and casual, like talking to his best friend'),
     'JAKE': ('Puck', 'a goofy, energetic teenage best friend, expressive; really laughs out loud where he writes hahaha')}
D = json.load(open('dialogue.json'))
for i, (scene, who, text) in enumerate(D):
    out = f'lines/D{i:02d}.wav'
    if os.path.exists(out): continue
    voice, style = V[who]
    body = {"model": "gemini-3.8-flash-tts", "store": False, "input": [{"type": "user_input", "content": [{"type": "text", "text": text, "annotations": [{"type": "speech_metadata", "style": style}]}]}],
            "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": voice}]}}
    for a in range(6):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': KEY}), timeout=300))
            b = [b for s in d.get('steps', []) if s.get('type') == 'model_output' for b in s.get('content', []) if b.get('type') == 'audio'][-1]
            open(out, 'wb').write(base64.b64decode(b['data'])); print('ok', out, flush=True); break
        except Exception as e:
            m = e.read()[:200] if hasattr(e, 'read') else b''; print(' retry', a, str(e)[:60], m, flush=True)
            if b'per day' in m.lower(): sys.exit('DAILY_QUOTA')
            time.sleep(25)
    else: sys.exit('FAIL ' + out)
    time.sleep(21)
print('ALL_OK')
