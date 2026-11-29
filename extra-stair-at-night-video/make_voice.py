# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 # lines 16, 18, 20, 22 and 25 are the girl in the old kitchen: Grandma's own voice, five semitones younger (fx)
 (0, 'milo', 'In this town, the stairs have one extra step at night.', 0.30),
 (1, 'milo', "Our stairs have twelve steps. I've counted them a thousand times. Twelve up, twelve down.", 0.25),
 (2, 'milo', 'But after dark, there are thirteen.', 0.35),
 (3, 'milo', "Every house in town is the same. The extra one is always at the bottom, and it's a little darker than the others.", 0.25),
 (4, 'milo', 'And nobody ever steps on it. Not ever. You just take a big step over it, like a puddle.', 0.25),
 (5, 'mom', 'Big step, you two. Then bed.', 0.20),
 (6, 'mochi', 'Big step!', 0.25),
 (106, 'milo', "Mochi always jumps it with both feet. It's her favorite part of the day.", 0.30),
 (7, 'milo', "Nobody knows where it goes. Mom says it's just the house settling. Grandma never says anything. She just smiles, and steps over it like everybody else.", 0.30),
 (8, 'milo', 'Then one night, I woke up really thirsty.', 0.25),
 (9, 'milo', 'The house was dark. I went down in my socks, counting in a whisper.', 0.15),
 (10, 'milo', 'Ten. Eleven. Twelve.', 0.30),
 (11, 'milo', 'I was so sleepy, I forgot to take the big step.', 0.20),
 (12, 'milo', 'My foot came down on the thirteenth step. And it creaked. Not like the others. Like a door opening, very far away.', 0.40),
 (13, 'milo', "Then I was standing in our kitchen. Except it wasn't our kitchen.", 0.25),
 (14, 'milo', 'The fridge was gone. There was a big black stove with a fire inside, an oil lamp, and wallpaper with little yellow flowers.', 0.25),
 (15, 'milo', 'And at the stove, stirring a pot, was a girl my age, in a nightgown and round glasses.', 0.30),
 (16, 'gran', "You came down the thirteenth step, didn't you?", 0.25, {'fx': 'asetrate=44100*1.335,aresample=44100,atempo=0.82'}),
 (17, 'milo', "I nodded. She didn't look scared at all.", 0.15),
 (18, 'gran', 'Nobody ever comes down that one. Sit. You look thirsty.', 0.30, {'fx': 'asetrate=44100*1.335,aresample=44100,atempo=0.82'}),
 (19, 'milo', 'She made cocoa in the pot, with real milk.', 0.15),
 (20, 'gran', 'How many marshmallows?', 0.20, {'fx': 'asetrate=44100*1.335,aresample=44100,atempo=0.82'}),
 (21, 'milo', 'Two, please.', 0.20),
 (22, 'gran', "Two! That's greedy. I like it.", 0.30, {'fx': 'asetrate=44100*1.335,aresample=44100,atempo=0.82'}),
 (23, 'milo', "We talked for a long time. About school, and little sisters, and checkers. She asked my name, and said she'd remember it.", 0.30),
 (123, 'milo', 'She laughed at all my jokes. Even the bad ones. Especially the bad ones.', 0.30),
 (24, 'milo', 'Then the window started turning grey. She got very serious.', 0.20),
 (25, 'gran', "Go back up before the sun comes. And step over it this time, or you'll stay here.", 0.30, {'fx': 'asetrate=44100*1.335,aresample=44100,atempo=0.82'}),
 (26, 'milo', 'I ran up those stairs so fast. I took the biggest step of my life.', 0.30),
 (27, 'milo', 'And I woke up in my own bed. My socks were cold. My mouth tasted like cocoa.', 0.35),
 (28, 'milo', 'In the morning, I counted the stairs again. Twelve. Just twelve.', 0.30),
 (29, 'milo', 'Grandma was already at the kitchen table. Before I could say good morning, she slid a mug across to me.', 0.25),
 (30, 'gran', 'Two marshmallows. Like you asked.', 0.40),
 (31, 'milo', 'I had never told anybody how I like my cocoa.', 0.35),
 (32, 'milo', 'Well. Almost nobody.', 0.40),
 (33, 'gran', "Drink it while it's hot, dear. I've waited a long time to make you that one.", 0.90),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, thirteenth step, cocoa, marshmallows, nightgown.')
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
