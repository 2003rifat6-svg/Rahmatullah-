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

def align(wav, text):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    d = Decoder(samprate=16000, bestpath=False)
    d.set_align_text(norm_text(text))
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    d.set_alignment()                      # 2nd pass: phone-level alignment
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    a = d.get_alignment()
    out = []
    if a is None: return out
    for w in a:
        for p in w:
            out.append((p.name, p.start / 100, (p.start + p.duration) / 100))
    return out

if __name__ == '__main__':
    print(json.dumps(align(sys.argv[1], sys.argv[2])))
