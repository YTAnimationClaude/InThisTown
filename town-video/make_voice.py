# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, gravity switches off every day at noon, for exactly one minute.', 0.24),
 (1, 'milo', "You see, at twelve o'clock, everything that isn't tied down floats. Cars. Dogs. Soup.", 0.26),
 (2, 'milo', 'So everybody here has a rope.', 0.18),
 (3, 'milo', 'Kids get clipped to their desks.', 0.18),
 (4, 'milo', 'Grandmas knit with one foot hooked under the couch.', 0.18),
 (5, 'milo', 'And the mailman wears boots full of bricks.', 0.18),
 (6, 'mailman', 'Best boots in town.', 0.26),
 (7, 'milo', "There's even a siren. One minute to noon, it howls, and the whole town clips in.", 0.21),
 (8, 'milo', 'Because floating is strictly forbidden.', 0.36),
 (100, 'milo', 'Float once, and you got detention. Float twice, and they bolted you to your chair.', 0.36),
 (9, 'milo', 'But I loved it.', 0.21),
 (10, 'milo', "Every day at noon, I'd sneak behind the school, unclip my rope, and swim through the air for sixty perfect seconds.", 0.21),
 (11, 'milo', 'I could do flips. I could do the backstroke. I could touch the top of the flagpole.', 0.26),
 (101, 'milo', 'For one minute a day, I was the only kid in town who could fly.', 0.31),
 (12, 'milo', 'My best friend Zara said I was crazy.', 0.16),
 (13, 'zara', 'You are crazy.', 0.21),
 (14, 'milo', "Dash said I'd end up on the moon.", 0.16),
 (15, 'dash', 'Send me a postcard.', 0.36),
 (16, 'milo', 'Then, last Friday, my little sister Mochi chased a butterfly out the front door.', 0.16),
 (17, 'mochi', 'Come back, butterfly!', 0.21),
 (18, 'milo', 'It was eleven fifty-nine. She had no rope.', 0.31),
 (19, 'milo', 'The clock struck twelve, and she lifted right off the grass.', 0.26),
 (20, 'milo', "I wasn't worried. One minute, and she'd float right back down. So I counted.", 0.26),
 (21, 'milo', 'Fifty-eight. Fifty-nine. Sixty.', 0.56),
 (22, 'milo', 'Nothing came down.', 0.41),
 (23, 'milo', 'Sixty-one. Sixty-two.', 0.26),
 (24, 'milo', 'I looked up at the clock tower. The big hand was stuck on twelve.', 0.26),
 (25, 'milo', 'The whole town was screaming, hanging onto their ropes. Nobody let go.', 0.21),
 (102, 'milo', 'The mailman just stood there, in his boots.', 0.16),
 (103, 'mailman', "Don't look at me.", 0.26),
 (26, 'milo', 'And Mochi was getting smaller and smaller.', 0.16),
 (27, 'mochi', 'Milo!', 0.41),
 (28, 'milo', 'So I unclipped.', 0.36),
 (29, 'milo', 'I kicked off the mailbox. Then a lamp post. Then the roof of the bakery.', 0.18),
 (30, 'milo', "I'd done this a thousand times.", 0.21),
 (104, 'milo', 'Just never this high.', 0.31),
 (31, 'milo', 'I caught Mochi by the tail of her hoodie and pulled her onto my back.', 0.16),
 (32, 'mochi', 'Again! Again!', 0.26),
 (33, 'milo', "But we were still going up. And that's when I saw it.", 0.26),
 (34, 'milo', 'A red kite, jammed in the gears of the clock.', 0.26),
 (35, 'milo', "I grabbed the big hand with both arms and pulled. It didn't move.", 0.21),
 (36, 'milo', 'My fingers were slipping. The town was getting tiny.', 0.36),
 (37, 'milo', 'Then I heard a click.', 0.31),
 (38, 'milo', 'Zara had unclipped.', 0.16),
 (39, 'zara', "Still think you're crazy.", 0.21),
 (40, 'milo', 'Then Dash.', 0.16),
 (41, 'dash', "I'm not going to the moon alone.", 0.26),
 (42, 'milo', 'The three of us pulled together. The kite popped out. And the big hand went tick.', 0.41),
 (43, 'milo', 'Twelve oh one.', 0.41),
 (44, 'milo', 'Everything fell. Cars. Dogs. Soup.', 0.21),
 (45, 'milo', 'We landed in the fountain.', 0.46),
 (105, 'zara', 'Never doing that again.', 0.18),
 (106, 'mochi', 'Do it again!', 0.18),
 (107, 'dash', 'My shades are wet.', 0.46),
 (46, 'milo', 'After that, everything changed.', 0.21),
 (47, 'milo', 'The mayor took down the siren. The school unbolted the desks.', 0.21),
 (48, 'milo', 'Now, every day at noon, the whole town unclips, and for one minute, everybody swims.', 0.21),
 (108, 'milo', 'Kids race to the top of the flagpole.', 0.21),
 (109, 'milo', 'And the baker gives out free soup. You just have to catch it.', 0.26),
 (49, 'milo', 'Grandmas do the backstroke. Dash does cannonballs off the bakery.', 0.26),
 (50, 'milo', 'Everyone except the mailman.', 0.21),
 (51, 'milo', "He still can't get his boots off.", 0.26),
 (52, 'mailman', 'A little help?', 0.56),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Zara, Dash, Mochi, mailman.')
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
    ratio = 2 ** (VOICES[spk][1] / 12); tempo = T / ratio
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'audio/raw_{i:03d}.mp3', '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={tempo:.4f}', '-ac', '1', f'audio/line_{i:03d}.wav'], check=True)
    y, _ = sf.read(f'audio/line_{i:03d}.wav', dtype='float32')
    y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1
    ws = [{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in align(librosa.resample(y, orig_sr=SR, target_sr=16000), text)]
    lines.append({'id': i, 'spk': spk, 'text': text, 'start': round(t, 3), 'end': round(t + len(y) / SR, 3), 'words': ws})
    voice = np.concatenate([voice, y, np.zeros(int(gap * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
