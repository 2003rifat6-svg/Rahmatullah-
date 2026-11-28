# Phoneme alignment for lip-sync (free, offline, CPU): pocketsphinx forced alignment
# using the known line text. Output: [(phone, start_s, end_s), ...]
import sys, subprocess, json, re
from pocketsphinx import Decoder
from n2w import num2words

def norm_text(t):
    t = re.sub(r'(\d+)', lambda m: ' ' + num2words(int(m.group(1))) + ' ', t)
    t = t.lower().replace('’', "'")
    t = re.sub(r"[^a-z' ]+", ' ', t)
    return ' '.join(t.split())

# crude letter->phone guess for words missing from the dictionary (laughs, Spanish, names); enough for visemes
DIG = [('ch', 'CH'), ('sh', 'SH'), ('th', 'TH'), ('ll', 'Y'), ('ph', 'F'), ('ck', 'K'), ('qu', 'K W')]
LET = dict(a='AA', e='EH', i='IY', o='OW', u='UW', y='IY', b='B', c='K', d='D', f='F', g='G', h='HH', j='JH', k='K', l='L', m='M', n='N',
           p='P', q='K', r='R', s='S', t='T', v='V', w='W', x='K S', z='Z')
def guess(word):
    w, out, i = word.replace("'", ''), [], 0
    while i < len(w):
        for dg, ph in DIG:
            if w.startswith(dg, i): out.append(ph); i += 2; break
        else:
            if i and w[i] == w[i - 1]: i += 1; continue
            out.append(LET.get(w[i], '')); i += 1
    return ' '.join(x for x in out if x)

def align(wav, text):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    d = Decoder(samprate=16000, bestpath=False)
    words = []
    for w in norm_text(text).split():
        if d.lookup_word(w) is None:
            if re.fullmatch(r'(ha)+h?', w): words += ['ha'] * max(1, len(w) // 2); continue
            d.add_word(w, guess(w), False)
        words.append(w)
    d.set_align_text(' '.join(words))
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    d.set_alignment()                      # 2nd pass: phone-level alignment
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    a = d.get_alignment()
    out, words = [], []
    if a is None: return out, words
    for w in a:
        words.append((w.name, w.start / 100, (w.start + w.duration) / 100))
        for p in w:
            out.append((p.name, p.start / 100, (p.start + p.duration) / 100))
    return out, words

if __name__ == '__main__':
    ph, words = align(sys.argv[1], sys.argv[2])
    # loudness envelope, 50 frames/s, normalised 0..1 (drives laughing / emphasis)
    import numpy as np
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    env = [float(np.sqrt((x[i:i + 320] ** 2).mean())) for i in range(0, len(x) - 320, 320)]
    m = max(env) or 1
    print(json.dumps({'phones': ph, 'words': words, 'env': [round(e / m, 3) for e in env]}))
