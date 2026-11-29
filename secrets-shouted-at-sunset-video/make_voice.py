# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5), 'crier': ('Xb7hH8MSUJpSbSDYk0k2', 1.0)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, every secret gets shouted from the town hall steps at sunset.', 0.30),
 (1, 'milo', 'Every evening, when the sun touches the roofs, the town crier climbs to the top step. She rings her bell three times. Then she shouts one secret, as loud as she can.', 0.25),
 (2, 'crier', 'Mister Pell talks to his tomatoes!', 0.30),
 (3, 'pell', 'They listen.', 0.30),
 (4, 'crier', 'The mailman reads the postcards!', 0.30),
 (5, 'mailman', 'Only the nice ones.', 0.30),
 (105, 'crier', 'Grandma cheats at checkers!', 0.30),
 (205, 'gran', 'Only against Dash, dear.', 0.35),
 (6, 'milo', 'Nobody knows how she finds out. Zara thinks she has spies.', 0.15),
 (7, 'dash', 'Pigeons. They see everything.', 0.30),
 (8, 'milo', "Every morning, she pins tonight's name on the board at the bottom of the steps. On Thursday, the board said Milo.", 0.35),
 (9, 'milo', 'I knew exactly which secret it was.', 0.30),
 (10, 'milo', 'I still sleep with a night-light. It is a little yellow duck. His name is Gerald.', 0.25),
 (11, 'milo', 'Nobody knows about Gerald. Not even Zara and Dash.', 0.25),
 (12, 'zara', 'She always shouts your biggest secret. So you need a bigger one. Before sunset.', 0.30),
 (13, 'milo', 'So I made one. At breakfast, I told Mom I broke her favorite vase. Two years ago.', 0.25),
 (14, 'mom', 'I know, sweetie. I glued it.', 0.30),
 (15, 'milo', "At lunch, I walked across the whole square backwards, in Grandma's flowery hat.", 0.20),
 (16, 'zara', "That's not a secret, Milo. Everybody saw.", 0.15),
 (17, 'dash', 'That was just weird.', 0.30),
 (117, 'milo', 'At three, I told the baker I was the one who licked all the cupcakes in his window. He said that was Dash.', 0.20),
 (217, 'dash', 'Allegedly.', 0.35),
 (18, 'milo', 'By five o\'clock, I had nothing. The sun was going down, and the whole town was in the square.', 0.25),
 (19, 'milo', 'The crier climbed the steps. She rang her bell. Once. Twice. Three times.', 0.30),
 (20, 'crier', 'Tonight\'s secret! Milo still sleeps with a night-light!', 0.30),
 (21, 'crier', 'It is shaped like a duck! And its name is Gerald!', 0.40),
 (22, 'milo', 'Nobody laughed. That was the worst part. Nobody said anything at all. They just went home.', 0.30),
 (23, 'milo', 'So did I. I put Gerald in a drawer. I did not even turn him on. And I sat at my window in the dark.', 0.35),
 (24, 'milo', 'Then, across the street, a little light came on. A star, in Zara\'s window.', 0.25),
 (25, 'milo', "Then a rocket, in Dash's. A moon at Grandma's. A fish. A tiny lighthouse. One by one, all over town, the windows lit up.", 0.30),
 (26, 'milo', "They weren't laughing at me. They were keeping me company.", 0.35),
 (27, 'milo', 'I took Gerald out of the drawer, and I put him right in the middle of my window.', 0.35),
 (28, 'milo', 'And then, from the town hall steps, the bell rang one more time.', 0.25),
 (29, 'crier', 'And Mister Pell has always had one too!', 0.40),
 (30, 'milo', "Mister Pell's window went dark. Very fast.", 0.50),
 (31, 'milo', 'Two minutes later, it came back on.', 1.20),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the town crier, Gerald, night-light, pigeons, tomatoes, postcards.')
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
