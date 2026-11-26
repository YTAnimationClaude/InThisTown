# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, the same game of tag has lasted fifty years.', 0.30),
 (1, 'milo', 'Mister Pell has been it since he was nine years old. And in fifty years, he has never tagged anybody.', 0.20),
 (2, 'milo', 'Because the second he turns the corner, the whole town runs.', 0.25),
 (3, 'milo', 'Kids run. Dogs run. The mailman throws his letters in the air and runs.', 0.15),
 (4, 'mailman', 'Not today, Pell!', 0.25),
 (5, 'milo', 'Even Mom hides behind the hedge when he walks by with his groceries.', 0.15),
 (6, 'mom', "Get down! He's got bananas.", 0.30),
 (7, 'milo', 'He never runs. He never shouts. He just walks by, very slowly, with one hand out.', 0.20),
 (8, 'pell', 'Tag?', 0.30),
 (9, 'milo', 'And nobody is ever there.', 0.35),
 (10, 'milo', "My little sister Mochi is four. She's too small to run from anything.", 0.15),
 (11, 'mochi', 'Milo, why does nobody let Mister Pell catch them?', 0.30),
 (12, 'milo', "I didn't know. So I asked around.", 0.20),
 (13, 'zara', "If he tags you, you're it. Do you want to be it for fifty years?", 0.20),
 (14, 'dash', 'My uncle got close once. He still sleeps in his running shoes.', 0.30),
 (15, 'milo', 'So I asked Grandma. She was there when it started.', 0.25),
 (16, 'gran', "It was the last day of summer, dear. All of little Pell's friends were moving away that night. Every single one.", 0.25),
 (17, 'gran', 'So they played one last game of tag in the school yard. And the last one tagged was Pell.', 0.25),
 (18, 'gran', 'Then the trucks drove off. And nobody ever came back to tag him.', 0.30),
 (19, 'milo', 'But why is he still it?', 0.25),
 (20, 'gran', "As long as he's it, the game isn't over. And as long as the game isn't over, they're all still playing.", 0.40),
 (21, 'milo', 'That night, I looked out at his porch. Mister Pell was sitting all alone, counting to ten. Then he waited. Then he started again.', 0.40),
 (22, 'milo', "The next morning, Mochi walked straight down the middle of the street, to Mister Pell's gate.", 0.15),
 (23, 'milo', 'The whole street watched from behind the hedges.', 0.15),
 (24, 'dash', "She's not running. Why isn't she running?", 0.25),
 (25, 'milo', 'Mister Pell looked down at her. His hand was shaking.', 0.25),
 (26, 'mochi', "You can tag me. I'm slow anyway.", 0.30),
 (27, 'milo', 'And very, very gently, he did.', 0.20),
 (28, 'pell', 'Tag.', 0.40),
 (29, 'milo', "For the first time in fifty years, Mister Pell was not it. He just stood there. He didn't know what to do with his hands.", 0.25),
 (30, 'milo', 'So Mochi tagged him right back.', 0.15),
 (31, 'mochi', "Tag! You're it.", 0.20),
 (32, 'pell', 'Hey! No tag-backs!', 0.15),
 (33, 'mochi', "I'm four. I don't know that rule.", 0.35),
 (34, 'milo', 'And Mister Pell ran. Nobody had ever seen him run. He was surprisingly fast.', 0.20),
 (35, 'milo', 'He chased Dash over a fence. He chased the mailman around the mailbox. He chased Mom right through her own hedge.', 0.25),
 (36, 'milo', 'And he laughed the whole way. Nobody had ever heard him laugh, either.', 0.30),
 (37, 'milo', 'By sunset, he was lying in the grass, out of breath, still it.', 0.30),
 (38, 'pell', 'Fifty more years, then.', 0.80),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, tag, you\'re it, no tag-backs.')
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
