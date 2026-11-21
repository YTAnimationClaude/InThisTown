# Generates every line with ElevenLabs (with character timings), pitches it up tape-style, and assembles voice.wav + timeline.json
import json, subprocess, base64, os, re, sys
import numpy as np, soundfile as sf
SR = 44100; T = 1.0; GAPK = 1.2
VOICES = {'milo': ('TX3LPaxmHKxFdv7VOQHJ', 5.5), 'zara': ('FGY2WhTYpPnrIDTdsKH5', 2.5), 'dash': ('bIHbv24MWmeRgasZH58o', 6.5), 'mochi': ('cgSgspJ2msm6clMCkdW9', 1.5), 'mailman': ('cjVigY5qzO86Huf0OWal', 3.5), 'stick': ('nPczCjzI2devNBz1zQrb', -3.0, 0.92), 'gran': ('XrExE9yKIg1WjnnlVkGX', 0.5, 0.9)}
L = [  # id, speaker, text, gap after (s)
 (0, 'milo', 'In this town, you only get one lie. One. For your whole life.', 0.25),
 (1, 'milo', "You see, when you're born, they give you a ticket. Tell a lie, and the mailman punches it. After that, you're done.", 0.15),
 (2, 'mailman', 'Ticket, please.', 0.25),
 (3, 'milo', 'So everybody here is very careful with theirs. Kids keep them in their lunchboxes. Grown-ups keep them in the bank.', 0.25),
 (4, 'milo', "Mister Pell used his when he was six. He said he didn't eat the cake.", 0.25),
 (5, 'milo', 'He has told the truth for sixty years. About your haircut. About your cooking. About your baby.', 0.20),
 (6, 'milo', 'Nobody invites him to parties.', 0.30),
 (7, 'milo', 'The mailman used his on a dog.', 0.15),
 (8, 'mailman', 'Nice doggy.', 0.20),
 (9, 'milo', 'It was not a nice doggy.', 0.30),
 (10, 'milo', 'So in this town, you never ask a question unless you want the answer.', 0.15),
 (11, 'dash', 'Do you like my hat?', 0.15),
 (12, 'zara', 'No.', 0.30),
 (13, 'milo', "Dash still has his ticket. He's saving it for something big.", 0.15),
 (14, 'dash', "The dog ate my homework. It's gonna be legendary.", 0.25),
 (15, 'milo', "Zara says she'll never use hers.", 0.12),
 (16, 'zara', "I don't need it.", 0.15),
 (17, 'milo', 'Which is exactly what a liar would say.', 0.30),
 (18, 'milo', 'Me? I kept mine in my shoe. For emergencies.', 0.35),
 (19, 'milo', "My mom works nights at the hospital. So after dark, it's just me, my little sister Mochi, and Grandma.", 0.30),
 (20, 'milo', 'Then last winter, Grandma got sick. Really sick. Mom took her to the hospital in the middle of the night.', 0.30),
 (21, 'milo', 'Mochi stood at the front door until morning.', 0.25),
 (22, 'mochi', 'Milo? Is Grandma going to be okay?', 0.40),
 (23, 'milo', "I didn't know. Nobody knew. And in this town, you don't say it unless you're sure.", 0.30),
 (24, 'milo', 'I looked at her. And I took off my shoe.', 0.35),
 (25, 'milo', 'Yes. I promise.', 0.35),
 (26, 'milo', 'The mailman was at the door before I finished the sentence.', 0.15),
 (27, 'mailman', 'Ticket, please.', 0.30),
 (28, 'milo', 'Click. One little hole. That was it. My one lie. Gone.', 0.30),
 (29, 'milo', "Mochi fell asleep in two minutes. I didn't sleep at all.", 0.40),
 (30, 'milo', 'But three days later, Grandma came home.', 0.20),
 (31, 'gran', "I'm fine. Never felt better.", 0.20),
 (32, 'milo', 'She could barely make it up the porch steps.', 0.30),
 (33, 'milo', 'That night, I hung up her coat, and something fell out of the pocket.', 0.30),
 (34, 'milo', 'Her ticket. Eighty years old. Not one hole.', 0.30),
 (35, 'milo', 'Which was impossible. Because Grandma says things. All the time.', 0.15),
 (36, 'gran', 'I already ate. You have the last one.', 0.20),
 (37, 'gran', "I'm not tired.", 0.20),
 (38, 'gran', 'I never liked that vase anyway.', 0.25),
 (39, 'milo', "That's three before lunch. So I asked her.", 0.20),
 (40, 'milo', "Grandma? Why isn't your ticket punched?", 0.30),
 (41, 'milo', 'She looked at me for a long time. Then she laughed.', 0.20),
 (42, 'gran', 'Milo. Who do you think printed the tickets?', 0.40),
 (43, 'milo', 'Eighty years ago, everybody in this town lied. About fish. About fences. About who ate the cake.', 0.25),
 (44, 'milo', 'So one night, a little girl printed a ticket for every person in town, and told them all the same thing.', 0.20),
 (45, 'gran', 'You only get one.', 0.35),
 (46, 'milo', 'That was the lie. The only one that ever mattered.', 0.25),
 (47, 'milo', 'For eighty years, a whole town told the truth, because nobody was brave enough to try a second one.', 0.30),
 (48, 'milo', 'What about the mailman?', 0.15),
 (49, 'gran', 'He just likes the hole punch.', 0.30),
 (50, 'milo', 'She made me promise I would never tell a single soul. And I said, I promise.', 0.35),
 (51, 'milo', "Which is why I'm telling you.", 0.25),
 (52, 'mailman', 'Ticket, please.', 0.30),
 (53, 'milo', 'He really does like that hole punch.', 0.9),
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
    segs, _ = wm.transcribe(y16, word_timestamps=True, beam_size=5, condition_on_previous_text=False, initial_prompt='Milo, Mochi, Grandma, Zara, Dash, Mister Pell, the mailman, ticket.')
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
    ws = [{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in align(librosa.resample(y, orig_sr=SR, target_sr=16000), text)]
    lines.append({'id': i, 'spk': spk, 'text': text, 'start': round(t, 3), 'end': round(t + len(y) / SR, 3), 'words': ws})
    voice = np.concatenate([voice, y, np.zeros(int(gap * GAPK * SR), np.float32)]); t = len(voice) / SR
    print(i, spk, f'{lines[-1]["start"]:.2f}-{lines[-1]["end"]:.2f}', len(ws), text[:40], flush=True)
voice = np.concatenate([voice, np.zeros(int(0.4 * SR), np.float32)])
sf.write('audio/voice.wav', np.clip(voice * 2.2, -1, 1), SR)
json.dump({'duration': round(len(voice) / SR, 3), 'lines': lines}, open('timeline.json', 'w'), indent=0)
print('TOTAL', len(voice) / SR, 'words', sum(len(l['words']) for l in lines))
