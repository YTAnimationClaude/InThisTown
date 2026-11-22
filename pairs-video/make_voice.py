# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9),
          'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95), 'mom': ('EXAVITQu4vr4xnSDxMaL', 2.0)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, nobody goes anywhere alone.', 0.30),
 (1, 'milo', 'You see, you get a partner on your first day of school. And you keep them.', 0.25),
 (2, 'milo', 'To the bakery. To the mailbox. To the bathroom. Well. To the bathroom door.', 0.25),
 (3, 'milo', 'Benches have two seats. Bikes have two seats. And the crosswalk button only works if two people push it.', 0.30),
 (4, 'milo', 'My sister Mochi got Grandma. Dash got the mailman.', 0.15),
 (5, 'dash', 'He walks so slow.', 0.25),
 (6, 'milo', 'And I got Zara.', 0.12),
 (7, 'zara', 'Keep up.', 0.30),
 (8, 'milo', 'If you do go alone, they call you an odd. And everybody knows what happens to odds.', 0.15),
 (9, 'dash', 'You get evened.', 0.25),
 (10, 'milo', "Nobody knows what that means. That's the scary part.", 0.35),
 (11, 'milo', 'Then one Thursday, Zara got the flu.', 0.15),
 (12, 'zara', "Don't you dare go without me.", 0.30),
 (13, 'milo', 'Mom was at work. Grandma had already left with Mochi. And I had a spelling test.', 0.30),
 (14, 'milo', 'So I did it. I opened the door, and I stepped outside. One of me.', 0.40),
 (15, 'milo', 'The street went quiet. Pairs stopped. Pairs stared.', 0.35),
 (16, 'milo', "I walked fast. And that's when I heard it. Footsteps. Behind me. Just one set.", 0.35),
 (17, 'milo', 'I stopped. They stopped. I walked. They walked.', 0.30),
 (18, 'milo', 'I looked back. Nobody.', 0.30),
 (39, 'milo', 'Just a hat. Behind a hedge.', 0.35),
 (19, 'milo', 'At the crosswalk, I pushed the button. Nothing. It needs two, remember? Then the light turned green.', 0.35),
 (20, 'milo', "I didn't say thank you. I ran.", 0.25),
 (21, 'milo', 'Past the bakery. Past the bank. And I tripped. My lunchbox went one way. I went the other.', 0.30),
 (22, 'milo', 'The footsteps got closer. And closer. And a shadow fell right over me.', 0.50),
 (23, 'pell', 'You dropped this.', 0.40),
 (24, 'milo', 'It was Mister Pell. From number three. The one with Go Away on his door.', 0.30),
 (25, 'milo', "Mister Pell doesn't have a partner. Not since Missus Pell.", 0.20),
 (26, 'pell', 'Eleven years.', 0.35),
 (27, 'milo', 'So I asked him. Why were you following me?', 0.25),
 (28, 'pell', "Somebody's partner gets sick every week, kid. Did you think they walked alone?", 0.35),
 (29, 'milo', "Every odd in town, for eleven years. He'd walked behind all of them. Forty steps back. So the rule never broke. Not once.", 0.35),
 (30, 'milo', "I asked why he didn't just walk next to people.", 0.20),
 (31, 'pell', 'Nobody asked.', 0.45),
 (32, 'milo', 'So I asked.', 0.40),
 (33, 'milo', 'He was terrible at it. Too fast. Then too slow. He stepped on my shoe twice.', 0.30),
 (34, 'milo', 'But we got there. Then he turned around to go home. And I thought, who walks behind him?', 0.35),
 (35, 'milo', 'So I walked him back. Forty steps behind. Then twenty. Then none.', 0.40),
 (36, 'milo', 'I missed the spelling test. I got detention.', 0.30),
 (37, 'milo', "But here's the thing about detention. You can't do that alone either.", 0.30),
 (38, 'pell', 'I brought sandwiches.', 0.70),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, Missus Pell, detention, evened.')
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
