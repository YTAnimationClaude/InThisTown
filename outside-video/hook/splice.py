# Replaces only the opening line in audio/voice.wav with a chosen take, keeping every later line where it was, and re-times that line's words in timeline.json
import json, re, sys, os, numpy as np, soundfile as sf, librosa, difflib
os.environ['HF_HUB_DISABLE_XET'] = '1'
SR = 44100; TAKE = 'hook/full_10.wav'; PAUSE = 0.40; SLOW = 0.85      # take 10: "Ever" level with the rest of the line and 9 dB over it; a 0.40 s pause before it; the word slowed a little for weight
import subprocess; sys.path.insert(0, 'hook'); from an3 import an
y, sr = sf.read(TAKE, dtype='float32'); assert sr == SR; m = an(TAKE); pe, s0 = m['pe'], m['s']
fade = lambda v, n=220: v * np.concatenate([np.linspace(0, 1, n), np.ones(len(v) - 2 * n), np.linspace(1, 0, n)]).astype(np.float32)
A = fade(y[:int((pe + 0.03) * SR)]); sf.write('hook/_w.wav', fade(y[int((s0 - 0.03) * SR):]), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'hook/_w.wav', '-af', f'atempo={SLOW}', 'hook/_w2.wav'], check=True); W, _ = sf.read('hook/_w2.wav', dtype='float32')
y = np.concatenate([A, np.zeros(int((PAUSE - 0.06) * SR), np.float32), W]); print('first part %.2f s, pause %.2f s, word %.2f s' % (len(A) / SR, PAUSE, len(W) / SR))
y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1
tl = json.load(open('old/timeline_v1.json')); L0, L1 = tl['lines'][0], tl['lines'][1]; t0 = L0['start']; n0 = int(round(t0 * SR)); n1 = int(round(L1['start'] * SR))
assert n0 + len(y) < n1 - int(0.1 * SR), 'new line does not fit before line 1'
voice, _ = sf.read('old/voice_v1.wav', dtype='float32'); voice[n0:n1] = 0; voice[n0:n0 + len(y)] = np.clip(y * 2.2, -1, 1); sf.write('audio/voice.wav', voice, SR); sf.write('audio/line_000.wav', y, SR)
from faster_whisper import WhisperModel
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=2); norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
segs, _ = wm.transcribe(librosa.resample(y, orig_sr=SR, target_sr=16000), word_timestamps=True, beam_size=5, condition_on_previous_text=False, language='en')
hw = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]; script = L0['text'].split(); out = [None] * len(script); dur = len(y) / SR
for blk in difflib.SequenceMatcher(a=[norm(w) for w in script], b=[h[0] for h in hw], autojunk=False).get_matching_blocks():
    for k in range(blk.size): out[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
assert all(o is not None for o in out), (out, hw)
L0['end'] = round(t0 + dur, 3); L0['words'] = [{'w': w, 's': round(t0 + s, 3), 'e': round(t0 + min(dur, e), 3)} for w, (s, e) in zip(script, out)]
json.dump(tl, open('timeline.json', 'w'), indent=0)
print('line 0 now %.2f-%.2f; line 1 still starts %.3f' % (L0['start'], L0['end'], L1['start'])); print([(w['w'], w['s'], w['e']) for w in L0['words']])
