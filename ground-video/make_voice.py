# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5), 'pickle': ('JBFqnCBsd6RMkjVDRZzb', -1.0, 0.92)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody touches the ground. Not even with one toe.', 0.30),
 (1, 'milo', 'You see, everybody here lives up high. On rooftops. On rope bridges. On stilts.', 0.25),
 (2, 'milo', 'The mailman delivers by zip line.', 0.12),
 (3, 'mailman', 'Coming through!', 0.25),
 (4, 'milo', "Kids here learn to climb before they learn to walk. Grandma's house has a ladder. It stops halfway down.", 0.30),
 (5, 'milo', "Nobody knows what's wrong with the ground. Dash says it's lava. Zara says it's quicksand. Mom says, ask your grandmother.", 0.15),
 (6, 'gran', 'It took my left shoe in nineteen fifty-eight. And it never gave it back.', 0.30),
 (7, 'milo', 'So we never go down. Ever. Then last Saturday, my little sister Mochi was crossing the bridge with Captain Bun. And she sneezed.', 0.25),
 (8, 'milo', 'Captain Bun fell. Past the rooftops. Past the stilts. All the way down. He landed in the grass, forty feet below.', 0.30),
 (9, 'milo', 'Mochi looked over the edge for a long time.', 0.25),
 (10, 'mochi', "I'm going down.", 0.15),
 (11, 'milo', 'Nobody goes down, Mochi.', 0.15),
 (12, 'mochi', 'Captain Bun went down.', 0.30),
 (13, 'milo', 'She had a point. So we made a plan.', 0.25),
 (14, 'milo', 'Dash had a fishing rod. It was too short. Zara tied on her jump rope. I tied on my shoelaces. Still too short.', 0.25),
 (15, 'milo', 'So we asked the whole town. The mailman gave us his zip line. Mister Pell gave us his suspenders.', 0.15),
 (16, 'pell', 'I need those back.', 0.25),
 (17, 'milo', "And Grandma gave us the scarf she's been knitting since March. It was nine houses long.", 0.30),
 (18, 'milo', 'Fishing rod. Jump rope. Shoelaces. Zip line. Suspenders. Scarf. We lowered the hook. Down. Down. Down. One foot short.', 0.30),
 (19, 'milo', 'Somebody had to go down the rope. Somebody small.', 0.15),
 (20, 'mochi', 'Me.', 0.30),
 (21, 'milo', 'So we tied the rope around Mochi. Dash held the rope. Zara held Dash. I held Zara. And the mailman held all of us.', 0.30),
 (22, 'milo', 'We let the rope out, one hand at a time. Mochi went down. Past the rooftops. Past the stilts. She reached out, and she grabbed Captain Bun by the ear.', 0.30),
 (23, 'milo', "And that's when the suspenders snapped.", 0.30),
 (24, 'milo', 'Mochi dropped the last three feet. And she landed. On the ground. With both feet.', 0.35),
 (25, 'milo', 'The whole town stopped breathing.', 0.40),
 (26, 'milo', 'Mochi looked down. She wiggled her toes.', 0.20),
 (27, 'mochi', 'It tickles!', 0.35),
 (28, 'milo', 'Nobody moved. Then Dash looked at me. I looked at Zara. And we jumped.', 0.35),
 (29, 'milo', "It wasn't lava. It wasn't quicksand. It was just grass. Soft, and cold, and a little bit wet.", 0.30),
 (30, 'milo', 'One by one, the whole town came down the rope. The mailman. Mom. Mister Pell, holding up his pants.', 0.30),
 (31, 'milo', 'Grandma came down last. She took off her other shoe.', 0.20),
 (32, 'gran', 'Sixty-eight years. And nobody told me it tickles.', 0.40),
 (33, 'milo', 'We found her left shoe the next morning. A bird was living in it. She let him keep it.', 0.90),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, Captain Bun, zip line, suspenders, quicksand, scarf.')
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
