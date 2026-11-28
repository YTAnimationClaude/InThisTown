# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, somebody has to pull the moon up every night.', 0.30),
 (1, 'milo', 'And that somebody is my grandma.', 0.25),
 (2, 'milo', "Behind our house, there's a big old rope. It runs up to a hook in the sky, and down behind the hill, where the moon sleeps all day.", 0.30),
 (3, 'milo', 'Every evening at eight, Grandma puts on her gloves, and she pulls. Hand over hand.', 0.20),
 (4, 'gran', 'Up you come, old thing.', 0.30),
 (5, 'milo', 'And slowly, over the hill, the moon comes up.', 0.35),
 (105, 'milo', "Grandma says it's lighter than it looks.", 0.35),
 (6, 'milo', "She has done it every night for sixty years. Rain or snow. She's always up before everybody else, and she has never once been late.", 0.35),
 (7, 'milo', "Then last Tuesday, Grandma's shoulder went crick.", 0.20),
 (8, 'gran', 'Ooh. I think I slept on it funny.', 0.25),
 (9, 'mom', 'No pulling tonight, Mother. Doctor said so.', 0.20),
 (10, 'gran', "Then who's going to bring up the moon?", 0.30),
 (11, 'milo', 'I said I would. How hard could it be?', 0.45),
 (12, 'milo', 'Very. It was very hard.', 0.30),
 (13, 'milo', 'Dash and Mochi helped. We pulled until our faces went red.', 0.20),
 (113, 'mochi', 'My arms are noodles.', 0.25),
 (14, 'dash', 'Is it up yet?', 0.25),
 (15, 'milo', 'It was not up yet. Over the hill, you could only see the top of it, peeking.', 0.30),
 (115, 'milo', 'Dash tried pulling it backwards. Mochi sat down on it. That did not help.', 0.30),
 (16, 'milo', 'The whole town stayed dark. One by one, porch lights came on, and people came out to look.', 0.30),
 (116, 'milo', 'Mister Pell walked straight into his own mailbox.', 0.30),
 (17, 'milo', 'Zara came first, still holding her toothbrush.', 0.15),
 (18, 'zara', "You're doing it wrong. You have to lean back.", 0.25),
 (19, 'milo', 'She grabbed the rope behind us. Then the mailman grabbed it behind her.', 0.15),
 (20, 'mailman', 'Nobody gets their mail in the dark.', 0.25),
 (21, 'milo', 'Then Mister Pell, with a sore nose. Then the painter from the corner. And then, even Mom.', 0.25),
 (22, 'pell', 'All together now. On three. One, two...', 0.15),
 (23, 'milo', 'Nobody waited for three.', 0.30),
 (24, 'milo', 'The whole street leaned back at once. And over the hill, big and bright and a little bit crooked, the moon came up.', 0.35),
 (124, 'milo', 'Dash cried a little. He says it was moon dust.', 0.30),
 (25, 'milo', 'Everybody cheered. Grandma watched from the back porch with a cup of tea.', 0.20),
 (26, 'gran', 'A little to the left, dears.', 0.35),
 (27, 'milo', 'We tied the rope to the post, and the whole street went to bed proud.', 0.45),
 (127, 'milo', 'Grandma went to bed early. Her shoulder still hurt.', 0.40),
 (28, 'milo', 'The next morning, I woke up, and it was still dark.', 0.30),
 (29, 'milo', "Seven o'clock. Eight o'clock. Nine. No sun.", 0.30),
 (30, 'milo', 'Grandma looked at the clock. Then she looked, very slowly, at Mom.', 0.25),
 (31, 'gran', 'Well, dear. Somebody has to do the mornings.', 0.40),
 (32, 'milo', 'Mom sighed. And she went to get the gloves.', 0.80),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the moon, the rope, pajamas.')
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
