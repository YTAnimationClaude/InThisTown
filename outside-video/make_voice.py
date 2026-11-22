# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody goes outside. Ever.', 0.30),
 (1, 'milo', "You see, every door stays shut. Every street is empty. It's been that way since before Grandma was born.", 0.25),
 (2, 'milo', "We don't need outside. Every house has a hallway to the next one. School is down the hall. The bakery is down two.", 0.25),
 (3, 'milo', 'The mailman has brought our letters for twenty years. He has never seen the front of our house.', 0.25),
 (4, 'milo', "Nobody remembers why. Zara says it's the weather. Dash says it's wolves.", 0.15),
 (5, 'gran', "We just don't, dear.", 0.30),
 (6, 'milo', 'Me? I liked to look. Every day after school, I sat at the window and watched the street.', 0.25),
 (7, 'milo', 'Nothing ever moved. Not a bird. Not a leaf. Even the clouds stayed exactly where they were. My whole life.', 0.35),
 (8, 'milo', "Then one Tuesday, at four o'clock, the sun flickered. Just once.", 0.30),
 (9, 'milo', 'And somebody walked down the middle of the road.', 0.30),
 (10, 'milo', 'A long coat. A big hat. And on one shoulder, a ladder.', 0.25),
 (11, 'milo', "He didn't look left. He didn't look right. He just walked. And then he was gone.", 0.35),
 (12, 'milo', 'I told my mom.', 0.12),
 (13, 'mom', 'Milo. Close the curtains.', 0.25),
 (14, 'milo', 'I told Grandma.', 0.12),
 (15, 'gran', "We don't look, either, dear.", 0.30),
 (16, 'milo', 'So I told Zara and Dash. The next day at four, all three of us were at the window.', 0.25),
 (17, 'milo', 'The sun flickered. And there he was.', 0.15),
 (18, 'dash', 'Wolf!', 0.12),
 (19, 'zara', "Wolves don't carry ladders, Dash.", 0.12),
 (20, 'dash', "That's what makes him dangerous.", 0.30),
 (21, 'milo', 'Where does a man go with a ladder, in a town where nobody goes outside? I had to know.', 0.30),
 (22, 'milo', 'So on Thursday, I did something nobody here had ever done. I opened the front door.', 0.35),
 (23, 'milo', "The air smelled like nothing. The grass didn't bend. It was the quietest place I had ever been.", 0.30),
 (24, 'milo', 'I followed him. Past the bakery. Past the school. All the way to the end of the road.', 0.25),
 (25, 'milo', "And that's where the road stopped. And so did the sky.", 0.35),
 (26, 'milo', 'It was a wall. Painted blue. I put my hand on a cloud. It was wood.', 0.30),
 (27, 'milo', 'My whole life, I had been looking at a painting.', 0.35),
 (28, 'milo', 'The man leaned his ladder against the sky. He climbed to the top. And he unscrewed the sun.', 0.30),
 (29, 'milo', 'Everything went dark. Then, click. A new one.', 0.30),
 (30, 'milo', 'He climbed down, and he took off his hat. There was another hat under it. It was Mister Pell.', 0.20),
 (31, 'pell', "Bulb was going. Somebody's got to change it.", 0.25),
 (32, 'milo', "We're... inside?", 0.20),
 (33, 'pell', "Course we're inside. Whole town is. Nobody goes outside.", 0.30),
 (34, 'milo', 'Then he pointed. In the corner of the sky, there was a little door. It said, outside.', 0.20),
 (35, 'pell', 'Never opened it. Rules are rules.', 0.30),
 (36, 'milo', 'I put my hand on the handle. It was cold. I had never felt cold before.', 0.35),
 (37, 'milo', 'And then, from the other side, somebody knocked.', 0.55),
 (38, 'pell', "Huh. That's new.", 0.80),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, wolves, ladder, curtains.')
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
