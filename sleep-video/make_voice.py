# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.0), 'pell': ('pqHfZKP75CvOlQylNhV4', -1.0, 0.95)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody sleeps indoors.', 0.30),
 (1, 'milo', 'Every night, when the sun goes down, we carry our pillows to the town square. All of us. And we sleep there, together, under the stars.', 0.35),
 (2, 'milo', 'Grandma snores. The mailman sleeps with his hat on. Dash sleeps in his sunglasses.', 0.15),
 (3, 'dash', "I'm not asleep. I'm resting.", 0.25),
 (4, 'milo', 'Mochi sleeps in the middle, because she kicks.', 0.30),
 (5, 'milo', "Nobody locks a door. Nobody stays home. That's the rule.", 0.30),
 (6, 'milo', 'I asked Mom why.', 0.20),
 (7, 'mom', 'The houses need the night to themselves.', 0.25),
 (8, 'milo', "Which is not an answer. That's a riddle.", 0.35),
 (9, 'milo', 'Then I started noticing things. In the morning, our doormat was crooked. The mailbox was on the wrong side. One time, our whole house was facing the bakery.', 0.30),
 (10, 'milo', 'Zara said I was imagining it. Dash said, obviously, ghosts.', 0.12),
 (11, 'dash', 'Obviously.', 0.30),
 (12, 'milo', 'So I ran a test. I drew a chalk X on our front step before bed. In the morning, the X was around the back.', 0.40),
 (13, 'milo', "So one night, I didn't sleep. I waited until Grandma started snoring. And I crept back home.", 0.40),
 (14, 'milo', 'Our street was quiet. And our house was gone.', 0.50),
 (15, 'milo', 'Not broken. Not burned. Just gone. A square of flat grass, a doormat, and a mailbox.', 0.35),
 (16, 'milo', 'Every house on the street. Gone.', 0.45),
 (17, 'milo', 'Then I saw the footprints. Big, square ones. All heading the same way. Toward the square.', 0.35),
 (18, 'milo', 'I ran. Everybody I knew was asleep back there. And something very big was headed right for them.', 0.35),
 (19, 'milo', 'But when I got there, nobody was screaming. Nobody was even awake.', 0.45),
 (20, 'milo', 'The houses were standing in a circle. All of them. Around all of us. With their windows glowing, very low. Like night lights.', 0.45),
 (21, 'milo', 'The bakery was humming. The school had tucked in its flag. The sign shop had turned its sign around. It said, shhh.', 0.40),
 (22, 'milo', 'And number seven, my house, was bent over my empty sleeping bag. Looking for me.', 0.50),
 (23, 'milo', "I crawled back in. It didn't say anything. Houses don't. But the porch light blinked. Twice.", 0.50),
 (24, 'milo', "Here's what I think. All day long, they hold us. They keep the rain off. They put up with the door slamming.", 0.35),
 (25, 'milo', 'So at night, they just want to look at us. All in one place. Safe.', 0.50),
 (26, 'milo', 'By morning, they were all back. Ours was a little bit crooked.', 0.35),
 (27, 'milo', "I didn't tell anybody. But Mom fixed the doormat without a word. I think she knows.", 0.40),
 (28, 'milo', 'And now, every night, before I close my eyes, I wave at the dark. And something blinks back.', 1.50),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the town square, a doormat, footprints.')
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
