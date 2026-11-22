# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5), 'pickle': ('JBFqnCBsd6RMkjVDRZzb', -1.0, 0.92)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody eats after sundown. Not one bite.', 0.30),
 (1, 'milo', 'You see, the second the sun goes down, every fridge in town locks itself. Clunk.', 0.25),
 (2, 'milo', "The cupboards lock. The bakery locks. Even the snack machine at school pulls down a tiny steel shutter. Grandma's cookie jar screws its own lid on.", 0.25),
 (3, 'milo', 'So everybody here eats dinner at four thirty. The mailman eats his at four, just to be safe.', 0.15),
 (4, 'mailman', "I don't take chances.", 0.30),
 (5, 'milo', 'Nobody knows why. And my whole life, it was fine. Then last Tuesday, Dash slept over.', 0.25),
 (6, 'milo', "At nine o'clock, I heard a noise. It was his stomach.", 0.20),
 (7, 'dash', "Milo. I'm hungry.", 0.15),
 (8, 'milo', 'You had dinner.', 0.12),
 (9, 'dash', 'That was five hours ago. Five!', 0.30),
 (10, 'milo', 'Plan one. The fridge. Dash pulled the handle. Nothing. He pulled harder. The handle came off. The fridge did not care.', 0.30),
 (11, 'milo', "Plan two. Zara came over with my mom's stethoscope.", 0.15),
 (12, 'zara', "Left four. Right nine. Left... Milo, it's a fridge. It doesn't have a combination.", 0.30),
 (13, 'milo', 'Plan three. My little sister Mochi has very small hands. And the ice dispenser does not lock.', 0.15),
 (14, 'mochi', 'I got one!', 0.20),
 (15, 'milo', 'It was an ice cube. Dash ate it anyway.', 0.15),
 (16, 'dash', 'Needs salt.', 0.30),
 (17, 'milo', "Plan four. The bakery. There's a vent on the roof. And Dash had a fishing rod.", 0.25),
 (18, 'milo', 'He hooked a jelly donut on the very first try. He reeled it all the way up.', 0.25),
 (19, 'milo', 'It was a jelly donut. It was not a jelly donut vent. For a second, it rained jelly.', 0.35),
 (20, 'milo', 'Plan five. Grandma. She keeps one butterscotch in her purse. It is older than me.', 0.25),
 (21, 'milo', 'We were so quiet. Dash had his whole arm in the purse. And then the lamp came on.', 0.20),
 (22, 'gran', 'Nobody eats after sundown, dear.', 0.20),
 (23, 'milo', 'Even the purse went clunk.', 0.35),
 (24, 'milo', 'By midnight, Dash was lying on the kitchen floor, talking to the fridge.', 0.15),
 (25, 'dash', 'Please. One pickle. I am begging you.', 0.30),
 (26, 'milo', "And that's when Zara put the stethoscope back on. She went very quiet.", 0.20),
 (27, 'zara', "Guys. There's music in there.", 0.35),
 (28, 'milo', 'So Dash did the one thing nobody in this town had ever tried. He knocked.', 0.45),
 (29, 'milo', 'The door opened. Just a crack. Inside, the leftovers were having a party.', 0.25),
 (30, 'milo', 'The eggs were dancing. The broccoli was doing the worm. The milk was the DJ. And a pickle in a tiny bow tie looked right at us.', 0.20),
 (31, 'pickle', 'Private party.', 0.25),
 (32, 'milo', 'And he shut the door. Clunk.', 0.40),
 (33, 'milo', 'Nobody said anything for a very long time.', 0.45),
 (34, 'dash', 'Did that pickle have a bow tie?', 0.20),
 (35, 'zara', 'Yes.', 0.35),
 (36, 'milo', "Dash doesn't snack at night anymore. He eats dinner at four, with the mailman.", 0.30),
 (37, 'milo', 'But last Friday, something slid out from under the fridge. A tiny envelope. It said, Dash, plus one.', 0.30),
 (38, 'dash', "We're gonna need bow ties.", 0.80),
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
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('WTHREADS', '4')))
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, stethoscope, butterscotch, pickle, broccoli, jelly donut.')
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
