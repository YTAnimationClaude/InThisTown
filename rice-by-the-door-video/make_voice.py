# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, every house keeps a bag of rice by the front door.', 0.35),
 (1, 'milo', "It isn't for dinner. It's for the thing that comes out of the woods at night.", 0.30),
 (2, 'milo', "Nobody knows what it is. It's tall, and grey, and it never runs.", 0.20),
 (3, 'milo', "It doesn't have to.", 0.35),
 (4, 'milo', 'But if you drop anything small in front of it, it has to stop. And count it. Every single one.', 0.30),
 (5, 'gran', "One handful of rice buys you a minute, dear. Two handfuls, and you're home.", 0.35),
 (6, 'milo', 'Last Thursday, Dash and I were building a fort at the edge of the woods. We forgot the time.', 0.25),
 (7, 'dash', "It's not dark yet. That's just a cloud.", 0.20),
 (8, 'milo', 'It was not a cloud.', 0.30),
 (9, 'milo', 'I grabbed my rice bag. It was empty. My little sister Mochi had borrowed the rice, for an art project.', 0.30),
 (109, 'mochi', "It's Grandma! Made of rice!", 0.30),
 (10, 'milo', 'Then, behind us, a branch snapped.', 0.40),
 (11, 'milo', 'It stepped out of the trees, and it looked right at us.', 0.30),
 (12, 'dash', 'Okay. Okay. What have we got?', 0.20),
 (13, 'milo', 'Dash had his marbles. Forty-two of them. He threw the whole bag.', 0.25),
 (14, 'milo', 'It stopped. It crouched down. And it counted. Out loud.', 0.30),
 (15, 'stick', 'One. Two. Three. Four.', 0.35, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (16, 'milo', 'We ran.', 0.25),
 (116, 'dash', 'I want those marbles back!', 0.25),
 (17, 'milo', 'Forty-two marbles got us as far as the bakery. Mister Pell was just closing up.', 0.15),
 (18, 'pell', 'Is that it? Here! Rainbow sprinkles! Thousands of them!', 0.25),
 (19, 'milo', 'He threw the whole jar into the street. And it knelt down in the middle of the road, and counted every single sprinkle.', 0.25),
 (20, 'stick', 'Two thousand and six. Two thousand and seven.', 0.30, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (21, 'milo', "That got us past the school. Then I found Mochi's sequins in my pocket. Don't ask.", 0.25),
 (22, 'milo', 'Three hundred sequins. One more street.', 0.30),
 (23, 'dash', "Milo. That was the last of it. And it's getting up.", 0.30),
 (24, 'milo', 'We were right by the town hall. On the notice board was the big list. Everybody who lives in this town.', 0.20),
 (25, 'milo', 'I ripped it down and threw it.', 0.30),
 (26, 'milo', 'It picked up the paper. It read every name. Then it stopped.', 0.30),
 (27, 'stick', 'Two hundred and eleven.', 0.35, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (28, 'milo', 'It counted again.', 0.25),
 (29, 'stick', 'Two hundred and eleven.', 0.35, {'fx': 'aecho=0.8:0.45:80:0.3'}),
 (30, 'milo', 'At the top of the page, it said, Population: two hundred and twelve.', 0.40),
 (31, 'milo', 'It folded the list, very carefully. And it walked back into the woods. Slowly. Like it was looking for someone.', 0.40),
 (32, 'milo', 'Grandma was waiting on our porch, with two bags of rice.', 0.20),
 (33, 'gran', 'You gave it the list, didn\'t you?', 0.30),
 (34, 'milo', "She didn't look scared. She looked sad.", 0.30),
 (35, 'milo', 'She never told me whose name was missing.', 0.30),
 (36, 'milo', 'But every night since, she leaves one grain of rice on her windowsill. Just one.', 0.40),
 (37, 'milo', "And every morning, it's gone.", 1.00),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Dash, Mister Pell, rice, marbles, sprinkles, sequins, town hall, population, two hundred and eleven.')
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
