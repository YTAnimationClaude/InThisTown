# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, the pumpkins carve their own faces on Halloween night.', 0.35),
 (1, 'milo', "Nobody owns a carving knife. You put a plain pumpkin on the porch, you go to bed, and in the morning, it's done.", 0.25),
 (2, 'milo', 'And it always carves somebody who lives in the house.', 0.25),
 (3, 'milo', "The mailman's pumpkin has his mustache. Grandma's has her glasses.", 0.20),
 (4, 'milo', 'Last year, ours was Mochi. Mostly teeth.', 0.15),
 (5, 'mochi', 'It got my good side!', 0.30),
 (6, 'milo', "But nobody has ever seen a pumpkin carve. Grown-ups say it's rude to watch.", 0.15),
 (7, 'milo', "Not even Grandma knows how it works, and she's seen seventy Halloweens.", 0.30),
 (8, 'mom', 'Bed, Milo. Pumpkins need their privacy.', 0.30),
 (9, 'milo', 'So this Halloween, Zara slept over, and we made a plan.', 0.15),
 (10, 'zara', 'We stay in the living room. We take turns. And nobody blinks.', 0.30),
 (11, 'milo', 'We put our pumpkin on the windowsill, outside, facing in. Plain. Round. Waiting.', 0.35),
 (12, 'milo', "At ten o'clock, nothing.", 0.30),
 (13, 'milo', "At eleven, Zara fell asleep with her eyes open. I didn't know you could do that.", 0.35),
 (14, 'milo', "So I watched alone. Just me, the pumpkin, and Zara's snoring.", 0.35),
 (15, 'milo', 'And at midnight, the pumpkin shivered.', 0.30),
 (16, 'milo', 'A little curl of orange peeled away from the front. All by itself.', 0.25),
 (17, 'milo', 'Two round eyes. A grin so wide it ran out of pumpkin.', 0.15),
 (18, 'zara', "That's Mochi!", 0.30),
 (19, 'milo', 'Then the face smoothed itself over, like a pond, and started again.', 0.25),
 (20, 'milo', 'Kind eyes. A little worried line between them. Mom.', 0.30),
 (21, 'milo', 'Then a crooked smile, and a nose that was a bit too big. Me.', 0.15),
 (22, 'zara', "Your nose isn't that big.", 0.25),
 (23, 'milo', 'It was trying us on. One face at a time, like hats.', 0.35),
 (24, 'milo', 'I figured it was done.', 0.30),
 (25, 'milo', 'Then, at three in the morning, it carved one more.', 0.35),
 (26, 'milo', 'Freckles, made of tiny holes. One eyebrow up. A grin with one tooth missing.', 0.30),
 (27, 'milo', "It wasn't Mochi. It wasn't Mom. It wasn't anybody in our house.", 0.25),
 (28, 'zara', 'Milo. Who else lives at your house?', 0.30),
 (29, 'milo', 'Nobody. I checked. Twice. Under every bed.', 0.40),
 (30, 'milo', 'In the morning, Mom came downstairs, stopped, and looked at the pumpkin for a long time.', 0.25),
 (31, 'mom', "Huh. Well. They're never wrong.", 0.35),
 (32, 'milo', 'Then a moving van rumbled up the street and stopped across the road, at the house that had been empty my whole life.', 0.25),
 (33, 'milo', 'The back rolled up. Boxes. A lamp. A bike.', 0.20),
 (34, 'milo', 'And a boy hopped out. Freckles. One eyebrow up. A grin with one tooth missing.', 0.30),
 (35, 'milo', 'He looked at our window. Then he looked at me. And he waved.', 0.40),
 (36, 'milo', 'His name was Theo. By lunchtime, he was on our porch steps, and Mochi was teaching him her grin.', 0.20),
 (37, 'mochi', 'More teeth, Theo. More teeth!', 0.60),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Theo, Mom, the mailman, pumpkin, Halloween, windowsill.')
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
