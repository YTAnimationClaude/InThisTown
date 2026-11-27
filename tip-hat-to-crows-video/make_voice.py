# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [
 (0, 'milo', 'In this town, everyone tips their hat to the crows.', 0.30),
 (1, 'milo', 'Every fence on our street has crows on it. And every morning, everybody who walks past tips their hat and says good morning.', 0.25),
 (2, 'milo', 'The mailman tips his cap at every single fence. It takes him two hours to do one street.', 0.15),
 (3, 'mailman', 'Morning. Morning. Lovely morning.', 0.25),
 (4, 'milo', "Grandma tips her sun hat. Mom tips her bike helmet. My little sister Mochi doesn't have a hat, so she tips her ears.", 0.25),
 (5, 'milo', 'Grandma says crows remember faces. Every face. Forever.', 0.15),
 (6, 'gran', 'Be polite to a crow, dear, and a crow will be polite to you.', 0.30),
 (7, 'milo', "I thought that was silly. They're birds. Birds don't care about hats.", 0.25),
 (8, 'milo', 'So on Monday, I walked right past them. No tip. No good morning. Nothing.', 0.30),
 (9, 'milo', 'The biggest crow turned its head and watched me, all the way down the street.', 0.35),
 (10, 'milo', 'On Tuesday, a twig fell on my head. Then another one. Then a whole bunch.', 0.15),
 (11, 'dash', "Dude. They're aiming.", 0.30),
 (12, 'milo', 'On Wednesday, they followed me. Every fence. Every lamppost. All the way to school.', 0.15),
 (13, 'zara', 'You know you can just say sorry, right?', 0.30),
 (14, 'milo', "I didn't. And on Thursday, the biggest crow swooped down and took my cap. Right off my head.", 0.30),
 (15, 'milo', 'I chased it down the street, past the blue house, all the way to the very end.', 0.20),
 (16, 'milo', "To Mister Pell's house.", 0.30),
 (17, 'milo', 'In the tree in his front yard, there was a nest. A giant nest, made of hats.', 0.25),
 (18, 'milo', 'Straw hats. Wool hats. Fancy hats. And my cap, right on top.', 0.30),
 (19, 'milo', 'Mister Pell was sitting on a bench under the tree, without a hat, frowning up at it.', 0.20),
 (20, 'pell', 'Thirty years. One hat. Every single morning.', 0.30),
 (21, 'milo', 'Mister Pell had never tipped his hat to a crow. Not once.', 0.15),
 (22, 'pell', "I don't bow to birds.", 0.30),
 (23, 'milo', 'So every morning, he bought a new hat. And every morning, the crows took it.', 0.30),
 (24, 'milo', 'Mochi looked up at the nest. Then at his head.', 0.15),
 (25, 'mochi', 'Your head looks cold.', 0.30),
 (26, 'milo', 'It took us all afternoon. Mochi did most of the talking. Mostly, she said please.', 0.35),
 (27, 'milo', 'The next morning, the whole street came out to watch. Mister Pell walked up to the biggest fence, in a brand new hat.', 0.25),
 (28, 'milo', 'Every crow went quiet.', 0.35),
 (29, 'milo', 'He took a deep breath. And very, very stiffly, he tipped his hat.', 0.20),
 (30, 'pell', 'Good morning.', 0.40),
 (31, 'milo', 'For a second, nothing happened. Then the biggest crow flew down, and landed right on top of his bald head.', 0.30),
 (32, 'milo', 'It fluffed its feathers. It sat down. And it stayed.', 0.30),
 (33, 'milo', 'Everybody waited for him to shoo it away. He didn\'t.', 0.25),
 (34, 'pell', "Hm. It's warmer, anyway.", 0.40),
 (35, 'milo', 'That afternoon, the crows dropped every hat back on his porch. Thirty years of them. My cap too.', 0.30),
 (36, 'milo', "He gave them all away. He doesn't need one.", 0.30),
 (37, 'milo', 'Now, when we tip our hats to Mister Pell, his hat tips back.', 1.20),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, crow, crows, hat, hats, lamppost.')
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
