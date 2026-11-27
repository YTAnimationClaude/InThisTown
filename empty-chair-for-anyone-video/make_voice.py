# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, every dinner table has one empty chair. Nobody sits in it.', 0.30),
 (1, 'milo', 'Every night, Mom sets one plate too many. Mashed potatoes. Peas. A glass of milk. Then we all just... try not to look at it.', 0.25),
 (2, 'milo', "Every house in town does it. Zara's house. Dash's house. Every single one.", 0.25),
 (3, 'milo', 'And nobody in the family is allowed to sit there. Not Mom. Not Grandma. Not me.', 0.25),
 (4, 'milo', 'My little sister Mochi tried once.', 0.12),
 (5, 'mom', 'Mochi. Not that one.', 0.15, {'say': 'Moe-chee. Not that one.'}),
 (6, 'mochi', "But it's empty!", 0.20),
 (7, 'mom', "It's not empty. It's waiting.", 0.40),
 (8, 'milo', 'Waiting for what? Nobody would say. So I figured it out myself.', 0.25),
 (9, 'milo', 'A chair nobody sits in. A plate nobody eats. And the plate stays out all night, in case they come late.', 0.25),
 (10, 'milo', 'It was for a ghost. Obviously.', 0.20),
 (11, 'mochi', 'A hungry ghost?', 0.15),
 (12, 'milo', 'The hungriest.', 0.35),
 (13, 'milo', 'So on Friday, Mochi and I stayed up to catch it. We hid behind the couch with a blanket and a bag of crackers.', 0.30),
 (14, 'milo', 'We waited. And waited. Mochi ate all the crackers.', 0.35),
 (15, 'milo', 'At midnight, the floor creaked. Something was coming down the hall.', 0.30),
 (16, 'mochi', 'Ghost!', 0.30),
 (17, 'milo', 'It was Grandma, in her robe. She looked at the chair. Then out the window. Then right at us.', 0.25),
 (18, 'gran', "Nobody tonight. That's a good night.", 0.30),
 (19, 'milo', 'Grandma, who is it for?', 0.25),
 (20, 'gran', 'For anybody who is alone tonight, dear. Anybody in town can walk into any house, sit in that chair, and eat. No knocking. No questions.', 0.30),
 (21, 'milo', 'Has anybody ever come?', 0.25),
 (22, 'gran', "Once. The winter your grandpa died. I didn't want to cook for one. So I sat in a lot of chairs.", 0.45),
 (23, 'milo', 'I looked out the window. Across the street, one porch light was still on.', 0.25),
 (24, 'milo', 'Mister Pell. Every night, he eats on his porch. Beans. Out of the can. All by himself.', 0.25),
 (25, 'gran', 'Every house in town has a chair for him. He has never come. Not once.', 0.45),
 (26, 'milo', 'Then on Sunday came the biggest storm in years. The rain came sideways. And every light on Mister Pell\'s side of the street went out.', 0.30),
 (27, 'milo', 'We were halfway through dinner when somebody knocked.', 0.25),
 (28, 'milo', "Nobody knocks. That's the whole point. Grandma just smiled.", 0.30),
 (29, 'milo', 'Mom opened the door. Mister Pell stood there, dripping, holding a can of beans.', 0.20),
 (30, 'pell', "Power's out. Can opener's electric.", 0.35),
 (31, 'milo', 'Nobody said a word. No questions. That is the rule.', 0.25),
 (32, 'milo', 'He walked to the empty chair. He sat down very slowly, like it might bite. And we all kept eating, like this happened every night.', 0.30),
 (33, 'milo', 'Mochi stared at him. I kicked her under the table.', 0.25),
 (34, 'milo', 'He ate everything. The potatoes. The peas. He even drank the milk.', 0.35),
 (35, 'milo', 'Then he cleared his throat.', 0.30),
 (36, 'pell', 'Pass the salt.', 1.10),
 (37, 'pell', 'Please.', 0.90),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, empty chair, mashed potatoes, peas, crackers, beans.')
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
