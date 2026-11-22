# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.0), 'pell': ('pqHfZKP75CvOlQylNhV4', -1.0, 0.95)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, everyone wears a paper bag.', 0.30),
 (1, 'milo', "On your head. From the day you're born. Nobody here has ever seen a face. Not even their own.", 0.30),
 (2, 'milo', "You can see through the paper, a little. Everything looks sort of brown. I thought that's just what colour the world was.", 0.30),
 (3, 'milo', "And since nobody can see your face, you draw one on. That's the fun part.", 0.25),
 (4, 'milo', 'Dash drew sunglasses. Mochi drew whiskers. Mister Pell drew a frown, in permanent marker.', 0.15),
 (5, 'pell', "It's accurate.", 0.30),
 (6, 'milo', "Mom draws a new one every morning. Mostly the one that means, don't talk to me yet.", 0.30),
 (7, 'milo', 'And my best friend Zara has the best one in school. The biggest smile you ever saw. She never changes it.', 0.15),
 (8, 'zara', 'Why would I?', 0.40),
 (9, 'milo', "Then this morning, on the way to school, the wind picked up. Zara's bag caught on the fence. And it tore.", 0.40),
 (10, 'milo', 'Just a little. Right across the smile.', 0.40),
 (11, 'milo', 'And through the hole, I saw an eye. A real one. I had never seen one before.', 0.40),
 (12, 'milo', 'It was crying. I think it had been crying for a while. Under the biggest smile in school.', 0.35),
 (13, 'zara', "Don't look!", 0.30),
 (14, 'milo', 'She ran. I found her behind the bakery, holding the tear shut with both hands.', 0.25),
 (15, 'zara', 'Go away. You saw.', 0.40),
 (16, 'milo', 'I had tape. I had a spare bag in my backpack. Everybody does.', 0.35),
 (17, 'milo', 'But I kept thinking about that eye. All by itself in there.', 0.45),
 (18, 'milo', 'So I sat down next to her. And I took mine off.', 0.50),
 (19, 'milo', 'It was cold. Faces are cold. Nobody tells you that. And the sky was blue. Nobody tells you that, either.', 0.40),
 (20, 'zara', 'You have freckles.', 0.25),
 (21, 'milo', 'I do?', 0.30),
 (22, 'milo', "I didn't know. I had never seen me.", 0.45),
 (23, 'milo', "Then Zara took hers off. She wasn't smiling. Not even a little. And it was the best face I had ever seen.", 0.35),
 (24, 'milo', 'It was also the only face I had ever seen. But still.', 0.35),
 (25, 'zara', "My smile got tired. I didn't know how to draw anything else.", 0.45),
 (26, 'milo', "We sat there until the bell rang. We didn't talk much. You don't have to, when you can see.", 0.50),
 (27, 'milo', 'The next day, we cut holes in our bags. Just for the eyes. Mom nearly fainted.', 0.30),
 (28, 'milo', 'By Friday, Dash had holes too. He put his sunglasses over them.', 0.15),
 (29, 'dash', 'Baby steps.', 0.30),
 (30, 'milo', 'Grandma cut hers on Sunday.', 0.20),
 (31, 'gran', 'Blue! All this time, it was blue!', 0.35),
 (32, 'milo', "Mister Pell says we've ruined everything. But last night I saw him on his porch, lifting up one corner. Just to check.", 0.40),
 (33, 'milo', 'Zara still draws on her bag. Smiles, sometimes. But first she lifts it up, and looks in a puddle. To make sure it matches.', 1.30),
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
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=2)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, a paper bag, freckles.')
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
