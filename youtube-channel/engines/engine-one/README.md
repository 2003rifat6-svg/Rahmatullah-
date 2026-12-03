# Brevane — ENGINE ONE (স্থির, পরীক্ষিত ইঞ্জিন)

**নিয়ম:** এই ফোল্ডারের কোনো ফাইল মালিকের স্পষ্ট অনুমতি ছাড়া বদলানো, মোছা বা ওভাররাইট করা নিষেধ।
Engine Two (ভবিষ্যৎ) কখনো এখান থেকে import করবে না; দরকার হলে কপি করে নেবে।
ফেরার স্থায়ী বিন্দু: git ট্যাগ `engine-one-v1`। যাচাই: `./verify.sh`।

## কী এটা
Ep1–3 যে ইঞ্জিনে বানানো তার শেষ সংস্করণ (Ep3 v3 + ফাঁকা-স্ক্রিন গার্ড + বাঁকা গোঁফ)।
three.js 0.169.0, headless Chromium (Playwright, swiftshader, শুধু CPU), Gemini TTS, Python (numpy, pocketsphinx), ffmpeg।

## ফাইল
| ফাইল | কাজ |
|---|---|
| `core.js` | রেন্ডারার, আলো, চরিত্র (makeChar/poseChar/standPose/sitPose), ফোন |
| `sets.js`, `sets2.js` | লোকেশন: বেডরুম, স্কুল, রাস্তা, বাড়ি, হাইওয়ে, টাউন, জিম, extras |
| `ui.js` | ওভারলে (দিন/ঘড়ি/কাউন্টার/কার্ড) |
| `contrast.js` | কনট্রাস্ট পাস + ইঙ্ক আউটলাইন (ep03.js-এর ভেতরেও বসানো আছে) |
| `ep03.js` | এপিসোড স্ক্রিপ্ট: শট S[0..N], `window.frame(t)` |
| `script.json` | সংলাপ/লাইন; `timing.json` লাইনের সময়; `final_bounds.json` সাবটাইটেল সীমা |
| `tts_ep3.py` | Gemini TTS দিয়ে লাইন রেকর্ড (কী: `../.gemkey` বা env `GK`; কী কখনো রিপোতে নয়) |
| `build_timing.py`, `cut3.py`, `fa2.py`, `fa_helpers.py`, `n2w.py` | লাইন কাটা, টাইমিং, forced alignment |
| `mix3.py` | ভয়েস + মিউজিক + SFX মিক্স → `audio.wav` |
| `make_srt.py` | SRT সাবটাইটেল (ভিডিওতে বসানো হয় না) |
| `render.js` | ফ্রেম রেন্ডার → mp4; `preview3.js` নির্দিষ্ট শটের স্থিরচিত্র |
| `run.sh` | ৩ ভাগে সমান্তরাল রেন্ডার → `video.mp4` |

## চালানো (নতুন কন্টেইনারে)
```bash
cd youtube-channel/engines/engine-one
npm install                      # three 0.169.0
pip install -r requirements.txt  # numpy, pocketsphinx
# ভয়েস: python3 tts_ep3.py → build_timing.py / cut3.py → timing.json
python3 mix3.py                  # audio.wav
ffmpeg -i audio.wav -af "volume=0.5dB,alimiter=limit=0.84" audio_final.wav   # ≈ -14 LUFS
bash run.sh                      # video.mp4 (৪ CPU-তে ৭ মিনিটে ≈ ৭৫–৮০ মিনিট)
ffmpeg -i video.mp4 -i audio_final.wav -c:v copy -c:a aac -b:a 192k -shortest final.mp4
```
Playwright ও Chromium সিস্টেমে আগে থেকে থাকতে হবে (`require('playwright')`)। আউটপুট ফাইল (.mp4/.wav) git-এ যায় না।
