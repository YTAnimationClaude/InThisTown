# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, you only get three warnings. Then they take you up the hill.', 0.35),
 (1, 'milo', 'The officer keeps a card for everyone in town. Every warning gets a red stamp.', 0.25),
 (2, 'milo', 'Three stamps, and that is it. At dawn, they walk you up the hill, to the grey house.', 0.30),
 (3, 'milo', 'Nobody up there is ever seen coming down by day.', 0.35),
 (4, 'milo', 'Mister Pell has two stamps. He has walked very carefully since nineteen ninety.', 0.15),
 (5, 'pell', 'Two. And two is how I intend to stay.', 0.35),
 (6, 'milo', 'I had two stamps as well. One broken window, and one bike that was not mine.', 0.25),
 (7, 'milo', 'I was ten. So I was careful. I said please. I never, ever ran.', 0.30),
 (8, 'mom', 'One more, Milo, and nobody can help you. Not even me.', 0.30),
 (9, 'milo', 'From my window, I could see the grey house. One light, in the top window. Always on.', 0.40),
 (10, 'milo', 'Then, one freezing Saturday, Mochi\'s boots were by the door. Her hat was gone.', 0.25),
 (11, 'zara', 'Milo! She is out on the pond!', 0.30),
 (12, 'milo', 'The sign said it in red. No running. No shouting. Never on the ice.', 0.25),
 (13, 'milo', 'And right in the middle, very small, stood Mochi, holding a snowball.', 0.35),
 (14, 'milo', 'I thought about my two stamps. I thought about them for exactly one second.', 0.40),
 (15, 'milo', 'Then I ran. I screamed her name. And I stepped onto the ice.', 0.30),
 (16, 'milo', 'It cracked like a plate. But I got her, and dragged us both back, soaked and shaking.', 0.30),
 (17, 'mochi', 'I just wanted to see if it would hold.', 0.35),
 (18, 'milo', 'Behind us, a pencil scratched. The officer stood there, with his little red stamp.', 0.30),
 (19, 'mailman', 'Running. Shouting. The ice. Three rules, one stamp. I am sorry, Milo. It is your third.', 0.35),
 (20, 'milo', 'He stamped the card. Mom put both hands over her mouth.', 0.40),
 (21, 'milo', 'At dawn, the whole street stood in the snow, and nobody said a word.', 0.30),
 (22, 'milo', 'We climbed, up and up, until the grey house was right above us.', 0.30),
 (23, 'milo', 'The door opened. And it smelled like warm bread.', 0.40),
 (24, 'milo', 'Inside, people were wide awake in the middle of their night. The baker. The lamplighter. The woman who watches the woods.', 0.30),
 (25, 'gran', 'Welcome, Milo. Somebody has to keep this town safe while it sleeps.', 0.30),
 (26, 'milo', 'Everyone with a third warning lives up here. They light the lamps, bake before dawn, and guard the dark.', 0.35),
 (27, 'milo', 'They gave me a lantern. It was heavy, and warm, and mine.', 0.40),
 (28, 'milo', 'That evening, I stood on the hill and watched the little roofs go dark.', 0.30),
 (29, 'milo', 'And then I saw somebody climbing the hill, alone, in the snow, with a card in her hand.', 0.35),
 (30, 'mom', 'I ran a red light. I shouted at the officer. I stood on the pond. You are not doing this alone.', 0.35),
 (31, 'milo', 'She sat beside me, and I gave her half my bread.', 0.30),
 (32, 'mom', 'Is it always this quiet?', 0.30),
 (33, 'milo', 'No. In an hour, the bakers start to sing.', 0.40),
 (34, 'milo', 'Mochi leaves a candle in the window now. So I always know which roof is ours.', 1.20),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, warnings, officer, lantern, grey house.')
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
# Stutter check (owner, 2026-12-08: "it says the first letter of the new word, like a stutter"): no short piece of a word
# left alone before a pause. Stops here; fix the trim and rebuild from the saved lines (free), never generate a line again.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools')); from stray_check import strays
_found = strays(np.clip(voice * 2.2, -1, 1), SR)
for _x in _found: print(f"STUTTER at {_x['at']:.2f}s: a {_x['length'] * 1000:.0f} ms sound alone before a {_x['pause_after']:.2f}s pause")
if _found and os.environ.get('STUTTER_OK') != '1': sys.exit('STOP: the voice stutters (see above); fix the trim and rebuild from the saved lines, never a new generation')
