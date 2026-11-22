# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.0), 'pell': ('pqHfZKP75CvOlQylNhV4', -1.0, 0.95)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody is allowed to stand up.', 0.30),
 (1, 'milo', 'Not ever. We sit. We scoot. We roll. And on a really good day, we crawl.', 0.25),
 (2, 'milo', 'The mailman delivers everything from an office chair.', 0.12),
 (3, 'mailman', 'Coming through!', 0.25),
 (4, 'milo', "Grandma put wheels on her rocking chair. She's the fastest thing in town.", 0.12),
 (5, 'gran', 'Eat my dust!', 0.25),
 (6, 'milo', 'Mister Pell crawls everywhere. He says wheels are cheating.', 0.25),
 (7, 'milo', 'And my little sister Mochi has never stood up in her whole life.', 0.15),
 (8, 'mochi', "What's a knee?", 0.30),
 (9, 'milo', "Our school has no stairs. Our basketball hoop is on the ground. The tallest thing in town is a sunflower, and we're all a little bit scared of it.", 0.30),
 (10, 'milo', "Nobody remembers why. There's just a sign on every corner. No standing. Any time.", 0.25),
 (11, 'milo', 'Dash thinks the sky is lower here. Zara thinks legs are just for decoration.', 0.12),
 (12, 'zara', 'Look at them. So long. For what?', 0.30),
 (13, 'milo', 'Then last Tuesday, my kite got stuck on top of the fence.', 0.25),
 (14, 'milo', 'I reached. I stretched. I was this close.', 0.30),
 (15, 'milo', 'So I looked left. I looked right. And I stood up.', 0.40),
 (16, 'milo', 'It was amazing. Everything has a top! Fences. Hedges. Mister Pell.', 0.30),
 (17, 'milo', 'Then the whole street went quiet.', 0.35),
 (18, 'mailman', "Oh no. He's taller than her.", 0.20),
 (19, 'milo', 'Taller than who?', 0.30),
 (20, 'milo', "That's when I heard it.", 1.00),
 (21, 'milo', 'A goose. A very tall, very angry goose. Wearing a sash. It said, Mayor.', 0.30),
 (22, 'milo', 'See, the law says the mayor has to be the tallest one in town. And she got elected in nineteen eighty-seven.', 0.25),
 (23, 'milo', 'So for almost forty years, everybody just sat down. It was easier than another election.', 0.30),
 (24, 'milo', 'And now the tallest one in town was me. Which made me...', 0.12),
 (25, 'zara', 'Mayor Milo!', 0.25),
 (26, 'milo', 'The goose did not agree.', 0.30),
 (27, 'milo', 'She chased me past the bakery. Past the school. Twice around town hall.', 0.25),
 (28, 'milo', "I had never run before. Running is great! You go so fast. I don't know why we stopped.", 0.30),
 (29, 'milo', 'She cornered me against the fence. I thought, this is it. Bitten by the government.', 0.40),
 (30, 'milo', "But she didn't bite. She took off the sash. And she dropped it at my feet.", 0.35),
 (31, 'milo', "Then she honked, once, and waddled off toward the pond. Like she'd been waiting forty years for somebody to take the job.", 0.40),
 (32, 'milo', "So now I'm the mayor. I have a desk. I get four hundred letters a day. Mister Pell wants wheels banned. Mochi wants a law against bedtime.", 0.30),
 (33, 'milo', "Everybody's allowed to stand up now. Nobody does.", 0.15),
 (34, 'gran', 'Have you felt this chair?', 0.30),
 (35, 'milo', "I tried to give the sash back. But she's retired. She has a tiny sun hat now.", 0.30),
 (36, 'milo', 'She does send me a postcard, every single week. They all say the same thing.', 1.60),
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
from faster_whisper import WhisperModel
import difflib
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the mayor, a goose.')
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
    ws = [{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in align(librosa.resample(y, orig_sr=SR, target_sr=16000), text)]
    lines.append({'id': i, 'spk': spk, 'text': text, 'start': round(t, 3), 'end': round(t + len(y) / SR, 3), 'words': ws})
    voice = np.concatenate([voice, y, np.zeros(int(gap * GAPK * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
