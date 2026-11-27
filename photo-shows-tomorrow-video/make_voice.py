# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, the class photo always shows tomorrow.', 0.30),
 (1, 'milo', 'Every morning, a man with a big camera comes to school and takes our picture in the hallway. Click.', 0.20),
 (2, 'milo', "By lunch, the photo is up on the wall. But it's never today. It's always tomorrow.", 0.30),
 (3, 'milo', 'On Monday, the photo showed June with a bandage on her nose. On Tuesday, she walked into a door.', 0.25),
 (4, 'milo', 'Pip had a big red nose. The next morning, he had a cold.', 0.20),
 (5, 'milo', 'And Mochi had a gap in her smile. So she wiggled her tooth all day, to make it true.', 0.15),
 (6, 'mochi', 'Got it!', 0.30),
 (7, 'milo', "Nobody minds. It's always little things. A bandage. A sneeze. A tooth.", 0.30),
 (8, 'milo', 'Then, on Thursday, the new photo went up, and everybody crowded around it.', 0.20),
 (9, 'milo', 'Zara was there. Mochi was there. I was there, with my eyes closed, like always.', 0.20),
 (10, 'milo', "But Dash wasn't. There was just a gap, right where Dash always stands.", 0.30),
 (11, 'dash', "Maybe I'm just really short tomorrow.", 0.15),
 (12, 'zara', 'Nobody gets shorter, Dash.', 0.30),
 (13, 'milo', 'Nobody laughed. So we made a plan. Dash would not leave our sight. Not for one second.', 0.30),
 (14, 'milo', 'We walked him around every puddle.', 0.20),
 (15, 'milo', 'We held his hands on the stairs. Both hands. Every step.', 0.15),
 (16, 'zara', 'Left foot. Right foot. Careful.', 0.25),
 (17, 'milo', 'At lunch, Mochi tasted his soup first.', 0.15),
 (18, 'mochi', 'Too hot. Blow on it.', 0.25),
 (19, 'milo', 'And when the big kids played ball in the yard, Zara and I stood in front of him the whole time.', 0.15),
 (20, 'dash', "Guys. I can't see anything.", 0.30),
 (21, 'milo', 'That night, Dash slept over at our house, so Grandma could keep an eye on him.', 0.25),
 (22, 'gran', 'Still here, dear?', 0.15),
 (23, 'dash', 'Still here.', 0.20),
 (24, 'milo', "She asked him every hour. All night long. Dash didn't sleep a wink.", 0.30),
 (25, 'milo', 'In the morning, we walked him to school like he was made of glass. Mochi even carried his backpack.', 0.20),
 (26, 'milo', 'Mister Pell was waiting in the hallway, holding the big camera.', 0.15),
 (27, 'pell', 'The photographer is sick today. Who wants to take the picture?', 0.20),
 (28, 'milo', "Every hand went up. But Dash's hand went up first.", 0.15),
 (29, 'dash', 'Me! Pick me!', 0.25),
 (30, 'milo', 'So Mister Pell gave Dash the camera, and the rest of us squeezed together and smiled.', 0.15),
 (31, 'dash', 'Everybody say cheese!', 0.15),
 (32, 'milo', 'Click.', 0.40),
 (33, 'milo', "And that's when we got it. Dash wasn't missing from the photo. He was the one taking it.", 0.25),
 (34, 'zara', 'I held his hand on forty stairs.', 0.35),
 (35, 'milo', 'By lunch, the new photo was up on the wall.', 0.25),
 (36, 'milo', "Half the class was cut off. And right over Mister Pell's face, there was a giant thumb.", 0.20),
 (37, 'pell', 'Who took this?', 0.35),
 (38, 'milo', 'Nobody said a word. Because that photo shows Monday. Which means, on Monday, Dash takes it again.', 0.30),
 (39, 'milo', 'So I found the safest spot in the whole school. Right behind Dash.', 1.20),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, June, Pip, class photo, cheese.')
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
