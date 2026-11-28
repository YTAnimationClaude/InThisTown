# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, every grown-up has to hop on Tuesdays.', 0.30),
 (1, 'milo', 'Not skip. Not jump. Hop. Both feet together, like a bunny.', 0.25),
 (2, 'milo', "On Tuesday mornings, Mom hops down the porch steps with her coffee. She hasn't spilled a drop in twelve years.", 0.20),
 (3, 'mom', "Soft knees, sweetie. That's the secret.", 0.25),
 (4, 'milo', 'The mailman hops his whole route. Forty-two houses. His satchel goes up and down, up and down.', 0.15),
 (5, 'mailman', 'Tuesday letters come a little shaken up.', 0.25),
 (6, 'milo', 'The baker hops the cakes out to the window. And Mister Pell hops to his mailbox, very angrily.', 0.15),
 (7, 'pell', 'Every. Single. Tuesday.', 0.30),
 (8, 'milo', 'The mayor hops all the way up the town hall steps. All sixteen of them. Twice a day.', 0.30),
 (9, 'milo', 'Only kids are allowed to walk. Kids, and Grandma. She sits on her bench in the square and watches.', 0.15),
 (10, 'gran', "Doctor's orders, dear.", 0.30),
 (11, 'milo', "My little sister Mochi hops anyway. She says it isn't fair that grown-ups get all the fun.", 0.15),
 (12, 'mochi', 'Hop! Hop! Hop!', 0.30),
 (13, 'milo', 'Nobody in town ever asked why. Except Zara.', 0.20),
 (14, 'zara', 'Why Tuesdays? Why hopping? Who even made that up?', 0.20),
 (15, 'dash', 'Kangaroos?', 0.30),
 (16, 'milo', 'Zara said every rule in this town is written down somewhere. So that Tuesday, after school, we went to find it.', 0.30),
 (17, 'milo', 'We walked up the town hall steps. The mayor hopped past us, red in the face, puffing like a teakettle.', 0.30),
 (18, 'milo', 'Inside, in the middle of the big hall, there was a glass case. And under the glass, a very old piece of paper.', 0.25),
 (19, 'milo', 'The Town Rules. Written by the founders, a hundred and fifty years ago.', 0.25),
 (20, 'zara', 'There. Rule number seven.', 0.20),
 (21, 'milo', 'The ink had gone all brown. Zara pressed her nose right up against the glass.', 0.20),
 (22, 'zara', 'Every grown-up must hope on Tuesdays.', 0.30),
 (23, 'dash', 'Hop.', 0.20),
 (24, 'zara', "No. Hope. Look, there's a smudge. Right at the end.", 0.35),
 (25, 'milo', 'We all looked. And there it was. A tiny, faded, smudgy E.', 0.35),
 (26, 'milo', 'Not hop. Hope. One day a week, the founders wanted everybody to hope for something good.', 0.30),
 (27, 'milo', 'And for a hundred and fifty years, the whole town had been hopping instead.', 0.40),
 (28, 'milo', 'We ran back outside. The square was full of grown-ups, hopping.', 0.15),
 (29, 'milo', 'Zara stood at the top of the town hall steps and shouted as loud as she could.', 0.15),
 (30, 'zara', 'It says hope! Not hop! You can stop!', 0.40),
 (31, 'milo', 'Every grown-up in the square landed at the same time. Thump.', 0.40),
 (32, 'milo', 'Nobody said a word. The mayor looked down at his feet like he had never seen them before.', 0.30),
 (33, 'pell', 'My knees.', 0.40),
 (34, 'milo', 'Then Grandma spoke up from her bench.', 0.20),
 (35, 'gran', "Oh, I knew. I've known for years. I just liked watching the mayor hop.", 0.50),
 (36, 'milo', 'So now, on Tuesdays, the grown-ups hope. Mom hopes for sunshine. The mailman hopes for lighter letters. And the mayor hopes for an elevator.', 0.30),
 (37, 'milo', "And me? I'm hoping nobody ever reads rule number eight.", 0.30),
 (38, 'milo', 'Kids to bed at six. Not a single smudge.', 0.90),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, the mayor, hop, hope, Tuesdays, kangaroos.')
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
