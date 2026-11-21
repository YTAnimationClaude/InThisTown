# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nothing stays lost.', 0.30),
 (1, 'milo', 'You see, whatever you lose, it shows up by morning, in the box outside town hall. Keys. Socks. Teeth.', 0.25),
 (2, 'milo', "There's only one rule. Finders keepers.", 0.30),
 (3, 'milo', "And it's not just things. Mister Pell lost his temper in March. It's still in there. In a jar. Nobody wants it.", 0.25),
 (4, 'milo', 'Dash lost a race to Zara. She keeps it on her shelf.', 0.15),
 (5, 'zara', "It's mine now.", 0.25),
 (6, 'milo', 'The mailman lost his way once. We found him in the box at sunrise.', 0.15),
 (7, 'mailman', "Don't ask.", 0.25),
 (8, 'milo', 'And my little sister Mochi loses a tooth a week.', 0.15),
 (9, 'mochi', 'Forty-one!', 0.30),
 (10, 'milo', 'So every morning, before school, the whole town lines up at the box.', 0.30),
 (11, 'milo', "Me? I never lost anything. I'm careful.", 0.35),
 (12, 'milo', 'Then last spring, Grandma lost her keys. Easy. I brought them home.', 0.25),
 (13, 'milo', 'Then she lost her knitting. Then her slippers. Then the word for spoon.', 0.15),
 (14, 'gran', 'The... soup shovel.', 0.30),
 (15, 'milo', 'The next morning, there was something new in the box. A marble. Glowing. With a tiny label.', 0.30),
 (16, 'milo', 'I held it up to the light, and I could see inside. A cake. Five candles. And Grandma, singing.', 0.30),
 (17, 'milo', 'It was a memory. Hers.', 0.35),
 (18, 'milo', 'I ran all the way home, and I put it in her hand. And she remembered.', 0.20),
 (19, 'gran', 'You cried when the candles went out.', 0.15),
 (20, 'milo', 'I did not.', 0.30),
 (21, 'milo', 'After that, I got up early. Every day. Before anybody else could get to the box. Finders keepers, remember?', 0.25),
 (22, 'milo', 'Some days there was one marble. Some days there were ten. Her wedding. Her first bike. The recipe for the good soup.', 0.25),
 (23, 'milo', 'Zara and Dash started helping.', 0.12),
 (24, 'dash', 'Got three!', 0.12),
 (25, 'zara', 'I found her dog!', 0.25),
 (26, 'milo', 'We never missed one. Not once.', 0.35),
 (27, 'milo', 'Until the morning it rained. I got there late. And the box was empty. Except for one marble, right at the bottom.', 0.30),
 (28, 'milo', 'I picked it up, and I read the label. It said, Milo.', 0.35),
 (29, 'milo', 'Not a birthday. Not a day. Just me. All of me.', 0.35),
 (30, 'milo', 'I ran home. Grandma was in her chair. She looked up at me, and she smiled. The way you smile at the mailman.', 0.20),
 (31, 'gran', 'Hello, dear. Are you lost?', 0.40),
 (32, 'milo', "I held out the marble. She wouldn't take it.", 0.15),
 (33, 'gran', "Oh, I couldn't. That's not mine.", 0.35),
 (34, 'milo', 'So I did the only thing I could think of.', 0.30),
 (35, 'milo', 'The next morning, the whole town lined up at the box, like always. Grandma was third in line.', 0.25),
 (36, 'milo', 'She looked inside. And there I was. Sitting at the bottom, holding a marble.', 0.30),
 (37, 'milo', 'She looked at me for a long time. Then she reached in, and she took my hand.', 0.25),
 (38, 'gran', 'Finders keepers.', 0.40),
 (39, 'milo', 'She remembered on the walk home. All of it.', 0.20),
 (40, 'gran', 'You cried when the candles went out.', 0.15),
 (41, 'milo', 'I did not.', 0.35),
 (42, 'milo', 'Now I get up early every morning. Not to beat anybody to the box. Just to sit in it. In case she needs to find me again.', 0.35),
 (43, 'mochi', "Milo. You're sitting on my tooth.", 0.70),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, ticket.')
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
