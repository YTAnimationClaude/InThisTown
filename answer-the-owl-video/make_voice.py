# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, you must answer the owl when it asks who.', 0.35),
 (1, 'milo', 'Every night, a big grey owl comes down our street. It lands on every windowsill, one by one, and it asks.', 0.25),
 (2, 'stick', 'Who?', 0.30, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (3, 'milo', 'And whoever is inside has to say their name. Out loud. Then it moves on to the next house.', 0.25),
 (103, 'milo', "It has done this every night for a hundred years. Grandma says it just likes to know who's who.", 0.30),
 (4, 'milo', 'The mailman answers in his nightcap.', 0.15),
 (5, 'mailman', "It's me. The mailman. Same as yesterday.", 0.25),
 (6, 'milo', 'Mister Pell answers without opening his eyes.', 0.15),
 (7, 'pell', 'Pell. Goodnight.', 0.25),
 (8, 'milo', 'Grandma tells it her whole name, every part of it.', 0.15),
 (9, 'gran', 'Rosemary Louise Abigail Plum. Lovely evening, dear.', 0.30),
 (10, 'milo', "Nobody knows what happens if you don't answer. Nobody has ever tried.", 0.35),
 (11, 'milo', "Until Thursday. It was the owl's fourth visit that week, and I was so tired. So I pulled the blanket over my head, and I pretended to be asleep.", 0.35),
 (12, 'stick', 'Who?', 0.40, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (13, 'milo', "I didn't move.", 0.30),
 (14, 'stick', 'Who?', 0.40, {'say': 'WHO?!', 'fx': 'atrim=start=0.64,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,aecho=0.8:0.45:80:0.3'}),   # trims a stray sound the take put before the word
 (15, 'milo', "It didn't move either. It just sat on our windowsill, and every time, it got louder.", 0.25),
 (16, 'stick', 'WHO?', 0.35, {'say': 'WHOOOO?!', 'fx': 'aecho=0.8:0.5:90:0.35'}),
 (17, 'milo', 'By midnight, the whole house was awake.', 0.20),
 (18, 'mom', 'Milo. Just tell it your name.', 0.25),
 (19, 'milo', 'Mochi put her pillow over her head. Grandma came in wearing earmuffs, and went straight back out.', 0.30),
 (20, 'milo', 'At three in the morning, I gave up.', 0.20),
 (21, 'milo', "Milo! It's Milo! Okay?", 0.30),
 (22, 'milo', 'The owl blinked at me, very slowly. Like I was the rude one. Then it flew away.', 0.40),
 (23, 'milo', 'At school the next day, I fell asleep at recess. Standing up.', 0.20),
 (24, 'dash', 'You ignored the owl? Dude. Nobody ignores the owl.', 0.25),
 (25, 'zara', "It asks the same question every single night. That's its whole job.", 0.30),
 (26, 'milo', "Mochi didn't say anything. She just sat on the bench out front and thought about it, all day long, with her thinking face on.", 0.35),
 (27, 'milo', 'That night, when the owl landed on our windowsill, Mochi was already sitting up in bed, waiting.', 0.30),
 (28, 'stick', 'Who?', 0.30, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (29, 'mochi', 'Mochi.', 0.30),
 (30, 'mochi', 'Who are you?', 0.50),
 (31, 'milo', 'The owl froze. Its eyes went huge. Its feathers puffed out like a pillow.', 0.25),
 (32, 'milo', 'Nobody had ever asked it before.', 0.35),
 (33, 'milo', 'It opened its beak. It closed its beak. Then it flapped off so fast, it left a feather behind.', 0.35),
 (34, 'milo', "For three nights, it didn't come back. No who. Nothing. The whole town slept like babies, and nobody liked it.", 0.30),
 (35, 'milo', 'Grandma left her window open. Mister Pell left his porch light on. Mochi kept the feather under her pillow.', 0.35),
 (36, 'milo', 'On the fourth night, there was a tap on our window.', 0.35),
 (37, 'milo', 'The owl was back. It shuffled its feet. It cleared its throat.', 0.40),
 (38, 'stick', 'Steve.', 1.40, {'fx': 'atrim=start=0.32,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,aecho=0.8:0.45:80:0.3'}),   # trims a stray sound the take put before the word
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the owl, who, windowsill, Steve.')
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
