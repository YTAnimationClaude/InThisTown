# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9), 'pell': ('pqHfZKP75CvOlQylNhV4', 1.5, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s), optional {say: text actually spoken, fx: extra ffmpeg filter}
 (0, 'milo', 'In this town, being smart is against the rules.', 0.30),
 (1, 'milo', "You see, every Friday, there's a test. And whoever comes top of the class gets sent away.", 0.25),
 (2, 'milo', 'A bus comes. They get on. And nobody has ever come back to say where it goes. Not even a postcard.', 0.15),
 (3, 'mailman', 'I just drive.', 0.30),
 (4, 'milo', 'So in this town, everybody fails. On purpose.', 0.20),
 (5, 'pell', 'What is two plus two?', 0.15),
 (6, 'dash', 'Purple.', 0.15),
 (106, 'pell', 'Zero. Good. Next.', 0.25),
 (7, 'milo', 'I spell my own name wrong. Just to be safe.', 0.25),
 (8, 'milo', 'And Zara studies all week, to make sure she misses every single one.', 0.15),
 (9, 'zara', 'You have to know the right answer to get it properly wrong.', 0.30),
 (10, 'milo', 'Every week, the whole class scores zero. Nobody on top. And the bus goes home empty.', 0.25),
 (11, 'milo', 'It was the perfect system. It had worked for as long as anybody could remember.', 0.35),
 (12, 'milo', 'Then my little sister Mochi started school.', 0.25),
 (13, 'milo', "I explained the rule. Twice. But Mochi can't get things wrong. She has never even tried.", 0.20),
 (14, 'pell', 'Two plus two?', 0.12),
 (15, 'mochi', 'Four!', 0.30),
 (16, 'milo', 'Nobody breathed. Dash fell off his chair. And Mister Pell smiled. He had not smiled in years.', 0.25),
 (116, 'mochi', 'Was that wrong?', 0.30),
 (17, 'milo', 'We tried to teach her. All week. Flash cards. Bribes. Zara even drew a diagram.', 0.15),
 (18, 'dash', 'Say purple.', 0.12),
 (19, 'mochi', "But it's four.", 0.35),
 (20, 'milo', 'Then Friday came. Mister Pell handed out the test. Ten questions. And outside, I could hear the bus pull up.', 0.30),
 (21, 'milo', 'Mochi finished in one minute. Every answer right. Mister Pell was already writing her name on the list.', 0.30),
 (121, 'milo', 'I looked down at mine. Blank. Like always.', 0.35),
 (22, 'milo', 'And then I thought about the rule. The top kid gets sent away. The top kid. One.', 0.35),
 (23, 'milo', 'My hand was shaking. But I did something I had never done in school. I wrote down the right answer.', 0.30),
 (24, 'milo', 'Then I passed a note to Zara. Four words. Get them all right.', 0.15),
 (25, 'zara', 'Finally.', 0.25),
 (26, 'milo', 'She passed it on. Desk by desk. Row by row. Dash stared at it for a long time.', 0.15),
 (27, 'dash', "It's not purple?", 0.35),
 (28, 'milo', 'Mister Pell marked the papers. One hundred. One hundred. One hundred. All six of us.', 0.20),
 (29, 'pell', 'Impossible. Somebody has to be on top!', 0.15),
 (30, 'zara', 'We all are. Check the rule.', 0.30),
 (31, 'milo', 'He checked the rule. He checked it twice. The top kid gets sent away. But the bus only has one seat. And there were six of us.', 0.30),
 (32, 'milo', 'The mailman honked. Nobody moved. And the bus went home empty.', 0.40),
 (33, 'milo', 'The next week, he changed the rule. Bottom of the class gets sent away. We all got a hundred again.', 0.25),
 (133, 'milo', 'The week after that, it was the middle of the class. Same thing.', 0.30),
 (34, 'milo', "He has changed it eleven times now. It doesn't matter. You can't send away a tie.", 0.30),
 (35, 'milo', 'And it turns out, when nobody has to hide it, this whole town is pretty smart.', 0.30),
 (36, 'zara', 'He really should have studied.', 1.75),
]
def tts(i, spk, text):  # text = what is actually spoken
    f = f'audio/raw_{i:03d}.mp3'
    if os.path.exists(f) and os.path.getsize(f) > 2000: return
    vid = VOICES[spk][0]
    body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': 0.3, 'similarity_boost': 0.75, 'style': 0.6, 'speed': 1.2}})
    for attempt in range(4):
        r = subprocess.run(['curl', '-sS', '-m', '40', '-o', f, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
                            '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
        if r.stdout == '200': return
        print('retry', i, r.stdout, flush=True)
    sys.exit('TTS failed for line %d' % i)
import difflib
_wm = None
def wm():
    global _wm
    if _wm is None:
        from faster_whisper import WhisperModel; _wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('WTHREADS', '4')))
    return _wm
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm().transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, purple, test, Friday.')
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
