# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, you have to eat your words.', 0.30),
 (1, 'milo', 'Say something mean, and a minute later, the nearest oven goes ding.', 0.25),
 (2, 'milo', 'Inside, there is a tray of crackers. One for every letter you said. Grey, lumpy, and still warm.', 0.25),
 (3, 'milo', 'And you have to eat every single one. They taste like burnt socks.', 0.30),
 (4, 'milo', 'So people here are very polite. The mailman says good morning to everybody. Twice.', 0.25),
 (5, 'milo', 'Except Mister Pell. Mister Pell buys his jam by the bucket, just to get them down.', 0.35),
 (6, 'milo', 'Last Tuesday, Mochi drew a picture of me. She gave me a nose like a potato.', 0.20),
 (7, 'mochi', "It's you! Do you like it?", 0.30),
 (8, 'milo', 'I should have said thank you. Instead, I said this.', 0.20),
 (9, 'milo', "That's a baby drawing. You're such a baby.", 0.40),
 (10, 'milo', "Mochi didn't cry. She just looked at the oven.", 0.45),
 (11, 'milo', 'Ding.', 0.35),
 (12, 'mom', 'Milo. Oven. Now.', 0.30),
 (13, 'milo', "Mom pulled out the tray. Fourteen crackers. You're such a baby. Even the little apostrophe.", 0.30),
 (14, 'milo', 'Do you know how long it takes to eat a whole sentence? All evening.', 0.25),
 (114, 'mom', 'Chew, Milo. Every letter.', 0.30),
 (15, 'milo', 'The S tasted like a sock. The B tasted like two socks. And the Y had pointy bits.', 0.30),
 (16, 'milo', "And the whole time, Mochi didn't say a word. Her drawing was in the bin.", 0.45),
 (17, 'milo', 'Then Grandma came in, took the drawing out of the bin, and smoothed it flat.', 0.25),
 (18, 'gran', 'Well. What a lovely drawing.', 0.40),
 (19, 'milo', 'Ding.', 0.35),
 (20, 'milo', "This time the tray was gold. Cookies, warm and sweet, spelling every word she'd said.", 0.25),
 (21, 'gran', 'Kind words bake too, dear. Nobody ever mentions that part.', 0.40),
 (22, 'milo', 'So I took a big breath.', 0.20),
 (23, 'milo', "Mochi, I'm sorry. Your drawing is the best drawing in the whole town. You're the funniest, bravest, kindest little sister ever, and your potatoes are amazing, and...", 0.30),
 (24, 'milo', 'I kept going for six whole minutes. I even said her socks were nice. Mom had to sit down.', 0.35),
 (25, 'milo', 'Ding.', 0.30),
 (26, 'milo', 'The tray came out. And kept coming out. Along the counter, off the end, and across the kitchen floor.', 0.30),
 (27, 'mochi', "That's a lot of nice.", 0.35),
 (28, 'milo', 'We ate it together, all four of us, sitting on the floor. Mochi started with the word sorry. It took all evening again. Nobody minded.', 0.30),
 (29, 'milo', "Mochi's drawing went back on the fridge. Potato nose and all.", 0.35),
 (30, 'milo', 'Then Mister Pell leaned in at the window.', 0.15),
 (31, 'pell', 'What is all that dinging?', 0.30),
 (32, 'milo', 'Mochi held up her drawing. Mister Pell looked at it for a long time.', 0.30),
 (33, 'pell', 'Nice drawing.', 0.45),
 (34, 'milo', 'Ding. One cookie. A very small one.', 0.35),
 (35, 'pell', 'Hm. Not bad.', 0.55),
 (36, 'pell', 'The drawing, I mean.', 0.80),
]
def keep(i, spk, text, f):
    """Right after a line is generated: record what it says (audio/voiced.json, as tools/episode.py voice-record does) and,
    with VOICE_COMMIT=1 (the Idea Board's voice job), commit and push it on the episode branch at once, so a session that
    dies half way never makes the next one pay for this line again (ideas/AUTOMATION.md, job voice)."""
    vj = 'audio/voiced.json'
    rec = json.load(open(vj)) if os.path.exists(vj) else {}
    rec[str(i)] = [spk, text, VOICES[spk][0]]
    json.dump(rec, open(vj, 'w'), indent=0)
    if os.environ.get('VOICE_COMMIT') != '1': return
    for cmd in (['git', 'add', '-f', f, vj], ['git', 'commit', '-q', '-m', f'Voice line {i} ({os.path.basename(os.getcwd())})', '--', f, vj],
                ['git', 'push', '-q', 'origin', 'HEAD']):
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode: print('! could not', cmd[1], f, (r.stderr or r.stdout).strip()[-200:], flush=True); return
def tts(i, spk, text):  # text = what is actually spoken
    f = f'audio/raw_{i:03d}.mp3'
    if os.path.exists(f) and os.path.getsize(f) > 2000: return
    vid = VOICES[spk][0]
    body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': 0.3, 'similarity_boost': 0.75, 'style': 0.6, 'speed': 1.2}})
    part = f[:-4] + '.part.mp3'  # written here first, so a failed or cut-off request never leaves a file that looks like a finished line
    for attempt in range(4):
        r = subprocess.run(['curl', '-sS', '-m', '40', '-o', part, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
                            '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
        if r.stdout == '200' and r.returncode == 0:
            os.replace(part, f); keep(i, spk, text, f); return
        print('retry', i, r.stdout, flush=True)
    sys.exit('TTS failed for line %d' % i)
import difflib
_wm = None
def wm():
    global _wm
    if _wm is None:
        os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # cloud sessions: the Xet download backend's host is blocked, plain https works
        from faster_whisper import WhisperModel; _wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('WTHREADS', '4')))
    return _wm
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Mom, Mister Pell, the mailman, the oven goes ding, crackers, cookies, apostrophe, eat your words.')
    hw = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    out = [None] * len(script)
    sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[h[0] for h in hw], autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): out[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
    # fill unmatched runs by spreading them evenly between known neighbours
    i = 0
    while i < len(out):
        if out[i] is None:
            j = i
            while j < len(out) and out[j] is None: j += 1
            t0 = out[i - 1][1] if i > 0 else 0.0; t1 = out[j][0] if j < len(out) else dur
            for k in range(i, j): out[k] = (t0 + (t1 - t0) * (k - i) / (j - i), t0 + (t1 - t0) * (k - i + 1) / (j - i))
            i = j
        else: i += 1
    return [(w, max(0, s), min(dur, e)) for w, (s, e) in zip(script, out)]
import librosa
t = 0.25; voice = np.zeros(int(t * SR), np.float32); lines = []
for i, spk, text, gap, *opt in L:
    opt = opt[0] if opt else {}; tts(i, spk, opt.get('say', text))
    ratio = 2 ** (VOICES[spk][1] / 12); tempo = (VOICES[spk][2] if len(VOICES[spk]) > 2 else T) / ratio
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'audio/raw_{i:03d}.mp3', '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={tempo:.4f}' + (',' + opt['fx'] if 'fx' in opt else ''), '-ac', '1', f'audio/line_{i:03d}.wav'], check=True)
    y, _ = sf.read(f'audio/line_{i:03d}.wav', dtype='float32')
    y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1
    cf = f'audio/align_{i:03d}.json'; key = [spk, text, len(y)]
    if 'say' in opt:   # the shown words are not the spoken ones: spread them evenly over the line
        dw = text.split(); n_ = len(dw); al = [[w, len(y) / SR * k / n_, len(y) / SR * (k + 0.9) / n_] for k, w in enumerate(dw)]
    elif os.path.exists(cf) and json.load(open(cf))['key'] == key: al = json.load(open(cf))['words']
    else:
        al = align(librosa.resample(y, orig_sr=SR, target_sr=16000), text); json.dump({'key': key, 'words': al}, open(cf, 'w'))
    ws = [{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in al]
    lines.append({'id': i, 'spk': spk, 'text': text, 'start': round(t, 3), 'end': round(t + len(y) / SR, 3), 'words': ws})
    voice = np.concatenate([voice, y, np.zeros(int(gap * GAPK * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
