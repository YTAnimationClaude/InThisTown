# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, when the square bell rings, everybody freezes.', 0.30),
 (1, 'milo', "Not slows down. Freezes. Wherever you are, whatever you're doing, you stop. And you stay stopped until it rings again.", 0.25),
 (2, 'milo', 'Mom froze in the middle of a sneeze once. For twenty minutes.', 0.20),
 (3, 'milo', 'The mailman froze on one foot. He says it is good for his balance.', 0.15),
 (4, 'mailman', 'Eleven minutes on one leg. Personal best.', 0.25),
 (5, 'milo', 'Sometimes a freeze lasts two minutes. Sometimes forty. And nobody will tell us why.', 0.25),
 (6, 'milo', 'I asked Mister Pell.', 0.15),
 (7, 'pell', 'The bell rang. So we freeze. That is the why.', 0.25),
 (8, 'milo', 'I asked Grandma.', 0.15),
 (9, 'gran', 'Some things are worth holding still for, dear.', 0.30),
 (10, 'milo', "That's not an answer. So Zara made a plan.", 0.20),
 (11, 'zara', 'Next freeze, we move our eyes. Just our eyes. Nobody watches eyes.', 0.25),
 (12, 'milo', 'Dash wanted in. Dash always wants in.', 0.15),
 (13, 'dash', "I'm in! What are we doing?", 0.30),
 (113, 'milo', 'We picked the busiest time of the week.', 0.20),
 (14, 'milo', 'Saturday, noon. The square was full. Dash had just bought the biggest sandwich in town.', 0.20),
 (15, 'milo', 'He opened his mouth as wide as it would go, and took one enormous bite.', 0.15),
 (16, 'milo', 'And the bell rang.', 0.60),
 (17, 'milo', 'Everybody froze. The baker, holding a cake. Mister Pell, halfway through a wave. Dash, with his cheeks full of sandwich.', 0.30),
 (117, 'milo', 'Even Mochi froze. And Mochi has never held still in her whole life.', 0.30),
 (18, 'milo', 'I moved my eyes. Left. Right. Nobody noticed.', 0.20),
 (19, 'zara', 'Now heads. Slowly.', 0.20),
 (20, 'milo', 'We turned our heads toward Main Street. Very, very slowly. It took about a week.', 0.30),
 (21, 'milo', 'The street was empty. No cars. No bikes. Not one thing was moving.', 0.20),
 (22, 'milo', 'Except one.', 0.40),
 (23, 'milo', 'Right down the middle of the road, something small and green was walking. One step. A long wait. Another step.', 0.30),
 (24, 'milo', 'It was a tortoise. In a tiny knitted scarf.', 0.30),
 (25, 'milo', 'And at the edge of the road, holding the bell rope, was Grandma.', 0.20),
 (26, 'gran', 'Come on, Biscuit. Nearly there.', 0.30),
 (27, 'milo', "Biscuit is Grandma's tortoise. He's ninety-one years old. Twice a day, he crosses Main Street to the lettuce patch.", 0.25),
 (28, 'milo', 'And he only walks when nothing in the whole town is moving.', 0.25),
 (29, 'gran', "He's shy, dear. One wiggle, and he stops for an hour.", 0.30),
 (30, 'milo', 'So the whole town holds still for him. Every day. Twice. And nobody has ever complained.', 0.25),
 (31, 'milo', "Grandma saw me looking. She didn't say a word. She just winked.", 0.30),
 (32, 'milo', 'So I turned my head back, very slowly, and I held still with everybody else.', 0.25),
 (33, 'milo', 'It took forty minutes. Biscuit took four hundred and twelve steps. I counted every one.', 0.35),
 (34, 'milo', 'Behind me, a very small voice came out of a very full mouth.', 0.25),
 (35, 'dash', 'Can I chew?', 0.30),
 (36, 'pell', 'No.', 0.80),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, Biscuit, tortoise, sandwich, Main Street.')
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
