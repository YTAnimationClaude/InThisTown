# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, you have to tell the bees everything.', 0.30),
 (1, 'milo', 'Every house has a beehive in the front yard. Ours is yellow, with a little red roof.', 0.20),
 (2, 'milo', 'And every evening, the whole town walks outside and tells the bees about their day. Out loud.', 0.30),
 (3, 'milo', 'Mister Pell tells them about his tomatoes.', 0.15),
 (4, 'pell', 'Three new ones today. Very round.', 0.25),
 (5, 'milo', 'The mailman tells them about the mail.', 0.15),
 (6, 'mailman', 'Two letters, one parcel, and a very rude dog.', 0.25),
 (7, 'milo', 'Mochi tells them about her socks.', 0.15),
 (8, 'mochi', 'Both blue. Again.', 0.30),
 (9, 'milo', 'Nobody remembers why we do it. Grandma says the bees like to know. And you never, ever want to upset the bees.', 0.30),
 (10, 'milo', 'I had told them everything since I was two. Every scraped knee. Every pea I ever hid in a plant pot.', 0.30),
 (11, 'milo', 'Then, on Thursday, I was throwing my ball in the living room. Which is not allowed.', 0.20),
 (12, 'milo', "And I broke Mom's favorite vase.", 0.40),
 (13, 'milo', "It was blue, with little yellow flowers. Grandma's grandma brought it here. Now it was in eleven pieces.", 0.30),
 (14, 'milo', "I put the pieces in a shoebox. I put the shoebox under the sofa. And I didn't tell anyone.", 0.30),
 (15, 'milo', 'That evening, I walked out to our hive, like always.', 0.20),
 (16, 'milo', 'Hi, bees. Today was fine. Nothing happened. Bye.', 0.35),
 (17, 'milo', 'The buzzing stopped. Every bee in the hive went quiet at once.', 0.40),
 (18, 'milo', 'The next morning, a bee was sitting on my window. Then three. Then thirty.', 0.30),
 (19, 'milo', 'When I walked to school, they came with me. A little buzzing cloud, right over my head.', 0.20),
 (20, 'zara', 'Milo. There are bees on your head.', 0.15),
 (21, 'dash', "That's not bees. That's a swarm. You're being haunted by honey.", 0.30),
 (22, 'milo', 'And everywhere I went, there was Grandma.', 0.20),
 (23, 'milo', 'At the corner. At the bakery window. On the bench outside school.', 0.20),
 (24, 'milo', 'Just looking at me. Over her glasses.', 0.35),
 (25, 'milo', "By dinner, I couldn't take it anymore. Grandma was on the sofa, pouring tea.", 0.25),
 (26, 'gran', 'Sit down, dear. The bees say you broke the vase.', 0.25),
 (27, 'milo', "What? I didn't tell them!", 0.30),
 (28, 'gran', 'Exactly.', 0.50),
 (29, 'gran', 'Every evening for eight years, you told them everything. Last night, you told them nothing. Bees notice that, dear. So do grandmas.', 0.35),
 (30, 'milo', "That's how Grandma knows everything in this town. She doesn't ask. She just walks past the hives, and listens for who's quiet.", 0.30),
 (31, 'milo', 'So that night, I told Mom about the vase. And then I told the bees. All of it. The ball. The pieces. The shoebox.', 0.30),
 (32, 'milo', 'The cloud flew home. The hive started buzzing again. Mom glued the vase. You can only see the cracks if you look.', 0.35),
 (33, 'milo', 'Now, every evening, I stand by the hives a little longer than everybody else.', 0.30),
 (34, 'milo', 'Tonight, Dash told his bees that nothing happened.', 0.35),
 (35, 'milo', 'Dash. What did you break?', 0.25),
 (36, 'dash', 'How do you know?', 0.30),
 (37, 'milo', "I pushed my glasses up. I don't have glasses. I pushed them up anyway.", 0.80),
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
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, bees, beehive, hive, vase, shoebox.')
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
