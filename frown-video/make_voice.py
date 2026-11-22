# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9),
          'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 2.0)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody is allowed to frown.', 0.30),
 (1, 'milo', 'You see, everybody smiles. All day. At breakfast. At the dentist. Mister Pell smiled when a tree fell on his car.', 0.15),
 (2, 'pell', 'Lovely.', 0.30),
 (3, 'milo', 'And if you do frown, even a little, the bell rings. And the whole town comes to cheer you up.', 0.25),
 (4, 'milo', 'With balloons. And a song. It has nine verses.', 0.25),
 (30, 'milo', 'Verse six is just the word smile, forty times.', 0.30),
 (5, 'milo', 'So you learn to hold it. My best time is a whole dentist visit.', 0.35),
 (6, 'milo', 'My little sister Mochi was the best smiler in her class. Until the Sunday her goldfish died.', 0.35),
 (7, 'milo', "His name was Captain. He was four. That's a hundred, for a fish.", 0.35),
 (8, 'milo', 'On Monday, she tried. She really did. But her smile kept falling off.', 0.15),
 (9, 'mochi', "It won't stay.", 0.30),
 (10, 'milo', 'So we helped. I told my best joke. Zara did the dance. Dash drew a smile on a balloon, and she held it in front of her face.', 0.30),
 (11, 'milo', 'It worked till lunch. Then the balloon popped. And the bell rang.', 0.35),
 (12, 'milo', 'They came from everywhere. The mailman. The baker. The whole town, smiling as hard as they could.', 0.15),
 (13, 'mailman', 'Turn that frown upside down!', 0.12),
 (29, 'mom', 'Think of puppies!', 0.25),
 (14, 'milo', 'They sang all nine verses. Mochi cried through every one.', 0.30),
 (15, 'milo', "And they didn't know what to do. Nobody had ever not cheered up before.", 0.35),
 (16, 'milo', "Then Grandma pushed through. She didn't have a balloon. She sat down on the curb, right next to Mochi. And she did something I had never seen a grown-up do.", 0.40),
 (17, 'milo', 'She frowned.', 0.45),
 (18, 'gran', 'I miss him too. He was a good fish. He always listened.', 0.45),
 (19, 'milo', "Nobody moved. The bell didn't even ring. I think it was confused.", 0.35),
 (20, 'milo', 'Then Mister Pell took off his hat.', 0.25),
 (21, 'pell', 'I really loved that car.', 0.40),
 (22, 'milo', "And his smile just went. Then the mailman's. Then the baker's. One by one, like porch lights at bedtime.", 0.30),
 (23, 'milo', "Zara cried about her old house. Dash took off his sunglasses. I didn't even know he had eyes.", 0.30),
 (24, 'milo', 'The whole town sat on the curb and frowned, till it got dark. It was the saddest day we ever had.', 0.45),
 (25, 'milo', 'And the next morning, everybody felt lighter. Like after rain.', 0.25),
 (31, 'milo', 'Even the bell slept in.', 0.35),
 (26, 'milo', 'We buried Captain under the big tree. The whole town came. Nobody brought a balloon.', 0.40),
 (27, 'milo', "The sign's still there. No frowning. But somebody painted a line underneath. Unless you need to.", 0.45),
 (28, 'milo', 'Mochi smiled again on Thursday. Nobody made her. It just came back. They do that.', 0.80),
]
def tts(i, spk, text):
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
from faster_whisper import WhisperModel
import difflib
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=2)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, Captain, goldfish, balloon.')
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
for i, spk, text, gap in L:
    tts(i, spk, text)
    ratio = 2 ** (VOICES[spk][1] / 12); tempo = (VOICES[spk][2] if len(VOICES[spk]) > 2 else T) / ratio
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'audio/raw_{i:03d}.mp3', '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={tempo:.4f}', '-ac', '1', f'audio/line_{i:03d}.wav'], check=True)
    y, _ = sf.read(f'audio/line_{i:03d}.wav', dtype='float32')
    y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1
    cf = f'audio/align_{i:03d}.json'; al = None   # word alignment is slow: reuse it when the line's text and length are unchanged
    if os.path.exists(cf):
        c = json.load(open(cf)); al = c['words'] if c['text'] == text and abs(c['dur'] - len(y) / SR) < 0.02 else None
    if al is None:
        al = align(librosa.resample(y, orig_sr=SR, target_sr=16000), text); json.dump({'text': text, 'dur': len(y) / SR, 'words': al}, open(cf, 'w'))
    ws = [{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in al]
    lines.append({'id': i, 'spk': spk, 'text': text, 'start': round(t, 3), 'end': round(t + len(y) / SR, 3), 'words': ws})
    voice = np.concatenate([voice, y, np.zeros(int(gap * GAPK * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
