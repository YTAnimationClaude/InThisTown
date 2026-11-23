# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.5, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, you only get a million steps.', 0.30),
 (1, 'milo', "You see, there's a little counter on your shoe. Every step you take, it goes down by one.", 0.25),
 (2, 'milo', 'And when it hits zero, you stop. Right where you are. For good.', 0.30),
 (3, 'milo', "Mister Pell ran out at the bus stop. He's been waiting for the nine fifteen for six years.", 0.15),
 (4, 'pell', 'Any minute now.', 0.30),
 (5, 'milo', 'So nobody here wastes a step. Zara counts every single one.', 0.15),
 (6, 'zara', 'School is four hundred and twelve. Exactly.', 0.25),
 (7, 'milo', 'The mailman never leaves the road. He just throws.', 0.15),
 (8, 'mailman', 'Close enough.', 0.25),
 (9, 'milo', 'My little sister Mochi makes me pull her everywhere in a wagon.', 0.15),
 (10, 'mochi', 'Faster!', 0.25),
 (11, 'milo', "And Dash runs. Everywhere. He's already down to half.", 0.15),
 (12, 'dash', 'Worth it!', 0.30),
 (13, 'milo', 'Me? I had plenty. Nine hundred thousand and something. I never even looked.', 0.35),
 (14, 'milo', 'Then one night, Grandma left her shoes by the door. And I saw her number. Two hundred and twelve.', 0.35),
 (15, 'milo', "You can't share steps. You can't give them away. Believe me, I asked.", 0.25),
 (16, 'milo', 'So I did the math. The kitchen and back is thirty. The mailbox is forty-four. She had about a week.', 0.30),
 (17, 'milo', 'And I made a plan. I would do her walking for her.', 0.25),
 (18, 'milo', "I brought her tea. I got the mail. I pulled her to the bakery in Mochi's wagon.", 0.15),
 (19, 'gran', 'Faster!', 0.25),
 (20, 'milo', "I was burning through mine twice as fast. I didn't care.", 0.30),
 (21, 'milo', "And it worked. Ten days later, she still had two hundred and twelve. I thought she'd be happy.", 0.30),
 (22, 'gran', 'Milo. What do you think these are for?', 0.20),
 (23, 'milo', 'For keeping?', 0.25),
 (24, 'gran', "They're for spending, dear. And I've been saving mine for Saturday.", 0.40),
 (25, 'milo', 'Saturday was the town dance. Which is a funny thing to have, in a town where nobody dances. The band plays, and we all sit around the square, and tap one foot. Tapping is free.', 0.30),
 (26, 'milo', 'But Grandma stood up. She walked right out to the middle, and she held out her hand.', 0.20),
 (27, 'gran', 'Your grandfather asked me once. I told him I was saving up.', 0.35),
 (28, 'milo', 'So we danced. I counted for her. One ninety. One fifty. One hundred.', 0.30),
 (29, 'milo', 'Then I stopped counting.', 0.40),
 (30, 'milo', 'And then Zara stood up. And Dash. And Mochi. Even the mailman came off the road.', 0.25),
 (31, 'milo', 'Somebody carried Mister Pell over, bus stop and all.', 0.15),
 (32, 'pell', 'Is this the bus?', 0.30),
 (33, 'milo', 'The whole town danced until the lights went out. And nobody looked down. Not once.', 0.40),
 (34, 'milo', 'I pulled Grandma home in the wagon. She had three steps left. She used them to get to her chair on the porch.', 0.25),
 (35, 'gran', 'Best seat in town.', 0.40),
 (36, 'milo', "She's still there. And it is. Because sooner or later, everybody walks past it.", 0.30),
 (37, 'milo', "Dash goes the long way to school now, just to wave. Sixty extra steps, every single day. He says he's got plenty.", 0.35),
 (38, 'milo', "He doesn't.", 0.55),
 (138, 'milo', 'He goes anyway.', 0.80),
]
def tts(i, spk, text):
    f = f'audio/raw_{i:03d}.mp3'
    if os.path.exists(f) and os.path.getsize(f) > 2000: return
    vid = VOICES[spk][0]
    body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': 0.3, 'similarity_boost': 0.75, 'style': 0.6, 'speed': 1.2}})
    for attempt in range(4):
        r = subprocess.run(['curl', '-sS', '-m', '40', '-o', f, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
                            '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
        if r.stdout == '200': return
        print('retry', i, r.stdout, flush=True)
    sys.exit('TTS failed for line %d' % i)
import difflib
_wm = None
def wm():
    global _wm
    if _wm is None:
        from faster_whisper import WhisperModel; _wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
    return _wm
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, wagon, porch.')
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
for i, spk, text, gap in L:
    tts(i, spk, text)
    ratio = 2 ** (VOICES[spk][1] / 12); tempo = (VOICES[spk][2] if len(VOICES[spk]) > 2 else T) / ratio
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'audio/raw_{i:03d}.mp3', '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={tempo:.4f}', '-ac', '1', f'audio/line_{i:03d}.wav'], check=True)
    y, _ = sf.read(f'audio/line_{i:03d}.wav', dtype='float32')
    y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1
    cf = f'audio/align_{i:03d}.json'; key = [spk, text, len(y)]
    if os.path.exists(cf) and json.load(open(cf))['key'] == key: al = json.load(open(cf))['words']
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
