# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9),
          'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 1.5)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nothing is allowed to be red.', 0.30),
 (1, 'milo', 'You see, our apples are green. Our stop signs are blue. And the fire truck is yellow.', 0.25),
 (2, 'milo', "Tomatoes get picked early. Strawberries aren't even allowed in.", 0.25),
 (3, 'milo', "Nobody knows why. There's just a sign at town hall. No red. Ever.", 0.30),
 (37, 'milo', 'I asked the mailman once. He just walked faster.', 0.30),
 (4, 'milo', 'Mister Pell checks. Every morning. He has a little card.', 0.15),
 (5, 'pell', 'Orange. Fine. Pink. Fine.', 0.25),
 (6, 'milo', "Dash's hat gets checked twice a day.", 0.15),
 (7, 'dash', "It's tangerine.", 0.30),
 (8, 'milo', 'I never thought about it. Until Grandma knitted my little sister Mochi a scarf.', 0.30),
 (9, 'milo', "Grandma's eyes aren't what they used to be. She found the yarn at the bottom of an old trunk.", 0.15),
 (10, 'gran', 'Such a lovely brown.', 0.20),
 (11, 'milo', 'It was not brown.', 0.30),
 (12, 'milo', 'It was the reddest thing I had ever seen. It was the only red thing I had ever seen.', 0.20),
 (13, 'mochi', 'I love it.', 0.25),
 (14, 'milo', 'I tried everything. I said it was itchy. I said it was haunted. She wore it to bed.', 0.30),
 (15, 'milo', 'So the next morning, I walked her to school the back way. Behind the bakery. Behind the bank.', 0.30),
 (16, 'milo', "It didn't work. The mailman saw us first.", 0.30),
 (17, 'milo', "He didn't shout. He didn't point. He dropped his letters, and he ran. Straight at us.", 0.25),
 (18, 'milo', 'Then the baker. Then my mom. Then everybody. The whole town, running, right at my sister.', 0.25),
 (19, 'milo', 'I stood in front of her, and I closed my eyes.', 0.55),
 (20, 'mailman', 'Is she hurt?', 0.12),
 (21, 'mom', 'Is she lost?', 0.25),
 (22, 'mochi', "I'm just cold.", 0.40),
 (23, 'milo', 'Nobody was angry. They were scared. And then they were just out of breath. The baker was still holding a pie.', 0.30),
 (24, 'milo', 'Mister Pell sat down on the curb. And he told us.', 0.30),
 (25, 'pell', "Sixty years ago, the fog came in. And my little brother didn't come home.", 0.30),
 (26, 'pell', "We looked all night. You can't see a thing in that fog. Not blue. Not green.", 0.30),
 (27, 'pell', 'Just his mittens. They were red.', 0.30),
 (38, 'pell', 'Brightest thing I ever saw.', 0.45),
 (28, 'milo', "That's how they found him. And the next day, the town made a rule.", 0.25),
 (29, 'pell', 'Red means one thing. Come quick. Somebody needs you.', 0.35),
 (30, 'milo', 'So they painted the doors. They changed the signs. They kept the whole town empty of red, for sixty years. So if it ever showed up, nobody could miss it.', 0.30),
 (31, 'milo', 'The rule was never, no red. It was, save it.', 0.40),
 (32, 'milo', 'Mochi looked at her scarf for a long time. Then she gave it back. Grandma knitted her a new one. Green. Probably.', 0.30),
 (33, 'milo', 'Then she kept going. One red scarf for every house in town. They hang by the front door. Just in case.', 0.30),
 (34, 'milo', "Nobody's needed one yet.", 0.30),
 (35, 'milo', 'Except Dash.', 0.15),
 (36, 'dash', 'It was an emergency! I forgot my lunch.', 0.70),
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
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def align(y16, text):
    """word timings for known text: whisper word stamps mapped onto the script words; gaps filled proportionally"""
    script = text.split(); dur = len(y16) / 16000
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, tangerine, scarf.')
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
