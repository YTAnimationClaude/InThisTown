# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 1.08)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, something comes out of the woods every night, and it has to obey every sign it reads.', 0.25),
 (1, 'milo', "You see, it can't help it. If a sign says stop, it stops. If a sign says keep out, it keeps out.", 0.20),
 (2, 'milo', 'We call it the Stickler. And every single night, it looks for a house with no sign.', 0.25),
 (3, 'milo', 'So every door in town has one. No monsters.', 0.30),
 (4, 'milo', "That's the good news.", 0.20),
 (5, 'milo', 'The bad news is, it only does exactly what the sign says. Not one word more.', 0.25),
 (6, 'milo', 'Mister Pell wrote, do not use this door. It used the window.', 0.25),
 (7, 'milo', 'The bakery wrote, no monsers. No T.', 0.15),
 (8, 'stick', 'I am not a monser.', 0.20),
 (9, 'milo', 'It ate every donut in the shop.', 0.30),
 (10, 'milo', 'So in this town, spelling tests are a matter of life and death.', 0.20),
 (11, 'milo', 'The sign painter is the richest man in town.', 0.20),
 (12, 'milo', 'And at recess, every kid plays the same game. Loophole.', 0.20),
 (13, 'milo', 'One kid makes a rule. Everyone else has to find a way around it.', 0.15),
 (14, 'zara', 'No running.', 0.15),
 (15, 'dash', "I'm skipping.", 0.25),
 (16, 'milo', "I've never lost. Not once.", 0.35),
 (17, 'milo', "My mom works nights at the hospital. So after dark, it's just me, my little sister Mochi, and Grandma.", 0.20),
 (18, 'milo', 'Every night at eight, Grandma checks the sign on our door. Every night.', 0.30),
 (19, 'milo', 'Until the night of the storm.', 0.30),
 (20, 'milo', 'The biggest storm in fifty years. At midnight, the wind ripped our sign right off the door.', 0.25),
 (21, 'milo', 'I watched it fly over the rooftops. Then I heard the porch steps. Creak. Creak. Creak.', 0.45),
 (22, 'milo', 'The front door opened by itself.', 0.35),
 (23, 'milo', 'It was taller than the doorway. It had to fold itself in half to get inside.', 0.30),
 (24, 'stick', 'No sign.', 0.40),
 (25, 'milo', 'Grandma was asleep in her chair. Mochi was asleep upstairs. I had a marker, and three sheets of paper.', 0.20),
 (26, 'milo', 'I wrote as fast as I could. Go away. And I held it up.', 0.30),
 (27, 'milo', 'It read it. It nodded. And it went a way. Just not the way out. It went up the stairs.', 0.25),
 (28, 'milo', "Toward Mochi's room.", 0.30),
 (29, 'milo', 'Second sheet. Stop. It stopped. One foot in the air.', 0.25),
 (30, 'stick', 'For how long?', 0.30),
 (31, 'milo', "I hadn't written how long. It counted to three, and kept climbing.", 0.25),
 (32, 'milo', "One sheet left. My hands were shaking. Mochi's door was opening.", 0.15),
 (33, 'mochi', "Milo? Who's there?", 0.35),
 (34, 'milo', 'And then I thought about recess.', 0.30),
 (35, 'milo', "You can't beat a loophole with a bigger rule. It'll always find a way around.", 0.25),
 (36, 'milo', 'But what if the rule never ends?', 0.35),
 (37, 'milo', 'I wrote four words. Then I flipped the page over, and I wrote the same four words on the back.', 0.20),
 (38, 'milo', 'I ran up the stairs, right under its arm, and I held it up to its face.', 0.30),
 (39, 'milo', 'It read the front. Read the other side.', 0.30),
 (40, 'milo', 'It turned the page over. Read the other side.', 0.30),
 (41, 'milo', 'It turned it back.', 0.25),
 (42, 'milo', 'And over. And back. And over.', 0.20),
 (43, 'stick', 'Read the other side. Read the other side.', 0.30),
 (44, 'milo', 'It stood on our stairs flipping that page all night long. It never looked up. Not even when Mochi poked it.', 0.15),
 (45, 'mochi', 'Boop.', 0.35),
 (46, 'milo', 'When the sun came up, it had to go back to the woods. It took the page with it.', 0.30),
 (47, 'milo', 'Grandma woke up and looked at the open door.', 0.15),
 (48, 'gran', 'Did I miss something?', 0.40),
 (49, 'milo', 'Now every door in town has a new sign, with the same four words on both sides.', 0.25),
 (50, 'milo', 'And every night, way out in the woods, you can hear it.', 0.30),
 (51, 'milo', 'Flip. Flip. Flip.', 0.50),
 (52, 'milo', 'Mister Pell still locks his window, though.', 0.60),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, the Stickler, Mister Pell, monsers.')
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
    voice = np.concatenate([voice, y, np.zeros(int(gap * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
