# Builds music bed + sound effects from timeline.json, ducks them under the voice, writes audio/mix.wav
import json, numpy as np, soundfile as sf, subprocess
SR = 44100; TL = json.load(open('timeline.json')); LN = {l['id']: l for l in TL['lines']}; DUR = TL['duration']; N = int(DUR * SR) + SR
rng = np.random.default_rng(3)
def wt(i, word, nth=0):
    n = 0
    for w in LN[i]['words']:
        nw = ''.join(ch for ch in w['w'].lower() if ch.isalnum() or ch in "'-")
        if (nw == word.lower() or (len(word) >= 4 and word.lower() in nw)) and n == nth: return w['s']
        if (nw == word.lower() or (len(word) >= 4 and word.lower() in nw)): n += 1
    return LN[i]['start']
def env(n, a=0.005, d=0.3): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def note(f, dur=0.5, kind='pluck', vol=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == 'pluck': y = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * env(n, 0.004, dur * 0.35)
    elif kind == 'bass': y = np.sin(2 * np.pi * f * t) * env(n, 0.01, dur * 0.6)
    else: y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4)
    return y * vol
def put(buf, y, t, vol=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    y = y[:len(buf) - i]; buf[i:i + len(y)] += y * vol
music = np.zeros(N); sfx = np.zeros(N)
NOTE = lambda semis: 261.63 * 2 ** (semis / 12)
def bed(t0, t1, bpm, chords, pattern, vol, kind='pluck', bass=True):
    beat = 60 / (bpm * 0.87); k = 0; t = t0
    while t < t1 - 0.05:
        ch = chords[(k // 8) % len(chords)]; step = pattern[k % len(pattern)]
        if step is not None: put(music, note(NOTE(ch[step % len(ch)] + 12 * (step // len(ch))), beat * 0.9, kind), t, vol)
        if bass and k % 4 == 0: put(music, note(NOTE(ch[0] - 24), beat * 1.8, 'bass'), t, vol * 1.3)
        k += 1; t += beat / 2
def drone(t0, t1, semis, vol):
    for sm_ in semis: put(music, note(NOTE(sm_), t1 - t0, 'pad'), t0, vol)
S0 = lambda i: LN[i]['start']
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
def waltz(t0, t1, bpm, chords, vol, lead=True):
    beat = 60 / bpm; k = 0; t = t0
    while t < t1 - beat * 2.5:
        ch = chords[k % len(chords)]
        put(music, note(NOTE(ch[0] - 24), beat * 2.6, 'bass'), t, vol * 1.3)
        for b in (1, 2):
            for n_ in ch[1:]: put(music, note(NOTE(n_ - 12), beat * 0.7, 'pluck'), t + b * beat, vol * 0.55)
        if lead:
            for b, n_ in enumerate((ch[2] + 12, ch[1] + 12, ch[0] + 12) if k % 2 else (ch[0] + 12, ch[1] + 12, ch[2] + 12)): put(music, note(NOTE(n_), beat * 0.95, 'pluck'), t + b * beat, vol * 0.8)
        k += 1; t += beat * 3
TENDER = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
bed(0.3, S0(5) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
bed(S0(5), S0(14) - 0.3, 100, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5)
drone(S0(14), S0(18) - 0.1, (-27, -20, -15), 0.5); bed(S0(14) + 0.4, S0(18) - 0.4, 66, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)
bed(S0(18), S0(21) - 0.2, 104, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.48)
drone(S0(21), S0(25) - 0.2, (-24, -17, -12, -5), 0.42); bed(S0(21) + 0.4, S0(25) - 0.5, 70, TENDER, [2, None, None, 1, None, 0, None, None], 0.32, bass=False)
waltz(S0(25), S0(28) - 0.1, 132, TENDER, 0.3, lead=False)
waltz(S0(28), wt(33, 'Not') + 0.4, 138, TENDER, 0.52)
drone(wt(33, 'Not') + 0.5, S0(35) - 0.1, (-24, -17, -12), 0.42)
bed(S0(35), DUR - 2.4, 84, TENDER, [0, None, 2, None, 1, None, 2, None], 0.4); put(music, sum(note(NOTE(x), 2.6, 'pad') for x in (0, 4, 7, 12)), DUR - 3.0, 0.28)
# --- sound effects ---
def whoosh(dur=0.35, lo=500, hi=4000):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; f = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); lp = 0.0
    for i in range(n): a = min(1, 2 * np.pi * f[i] / SR); lp += a * (x[i] - lp); y[i] = lp
    return y * np.sin(np.pi * t / dur) ** 2 * 0.9
def thud(f=70, dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
def pop(f=900): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 3 * t)) * np.exp(-t / 0.03)
def tick(): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2200 * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.012)
def flap(): n = int(0.16 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(8) / 8, 'same')) * np.sin(np.pi * t / 0.16) ** 2 * 0.9
def creak(dur=0.45, f0=420): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.5 * t / dur + 0.04 * np.sin(2 * np.pi * 31 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.35 + np.sin(ph) * 0.6) * np.sin(np.pi * t / dur) ** 1.5
def thunder(dur=2.6): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 400; y = np.convolve(x, np.ones(k) / k, 'same') * 14; return (y + 0.25 * x * np.exp(-t / 0.05)) * np.minimum(1, t / 0.02) * np.exp(-t / 0.9)
def rain(dur): n = int(dur * SR); x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(5) / 5, 'same'); t = np.arange(n) / SR; return y * np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 1.0) * 0.5
W = whoosh()
def chime(f=1320, dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.5 * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / 0.28)
EL = lambda i: LN[i]['end']
def tweet(): n = int(0.22 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (3200 + 900 * np.sin(2 * np.pi * 18 * t)) * t) * np.sin(np.pi * t / 0.22) ** 2 * 0.5
def ticks(t0, t1, every, vol=0.32):
    for tt in np.arange(t0, t1, every): put(sfx, tick(), tt, vol)
STEP6 = np.pi / 6
ticks(S0(1), S0(2) - 0.2, STEP6, 0.34)                                   # Milo's counter going down as he walks
for k_ in range(3): put(sfx, tick(), wt(2, 'zero') + 0.12 - (2 - k_) * np.pi / 7.2, 0.5)
put(sfx, thud(55, 0.6), wt(2, 'zero') + 0.14, 0.7)
put(sfx, tweet(), wt(3, 'six') + 0.1, 0.5); put(sfx, tweet(), S0(4) + 0.55, 0.45); put(sfx, tweet(), S0(4) + 0.8, 0.4)
put(sfx, chime(1320, 0.6), wt(6, 'Exactly'), 0.5)
put(sfx, W, wt(7, 'throws') - 0.1, 0.5); put(sfx, pop(700), wt(7, 'throws') + 0.8, 0.5)
put(sfx, W, S0(10), 0.4); put(sfx, pop(1300), S0(10) + 0.05, 0.6)
put(sfx, whoosh(0.9, 300, 2200), S0(11), 0.45); ticks(wt(11, "He's"), S0(12) - 0.1, np.pi / 12, 0.3); put(sfx, pop(1200), S0(12) + 0.05, 0.5)
put(sfx, chime(1568, 0.5), wt(13, 'Nine'), 0.4)
put(sfx, chime(660, 1.6), wt(14, 'Two'), 0.7); put(sfx, thud(60, 0.5), wt(14, 'Two') + 0.05, 0.45)
put(sfx, thud(110, 0.25), wt(15, 'Believe'), 0.4)
for w_, n_ in (('kitchen', 0), ('mailbox', 0), ('week', 0)): put(sfx, tick(), wt(16, w_, n_), 0.45)
put(sfx, pop(1000), wt(17, 'I', 1), 0.5)
for nth_ in (0, 1, 2): put(sfx, pop(900 + nth_ * 120), wt(18, 'I', nth_) + 0.05, 0.45)
put(sfx, W, S0(19), 0.4); put(sfx, pop(1300), S0(19) + 0.05, 0.6)
ticks(S0(20), wt(20, 'I', 1), np.pi / 5.6, 0.3)
put(sfx, chime(660, 1.2), wt(21, 'two'), 0.5)
put(sfx, chime(1320, 1.0), wt(24, 'Saturday'), 0.5)
for tt in np.arange(wt(25, 'The', 1) + 0.2, S0(26) - 0.2, 60 / 132): put(sfx, thud(95, 0.16), tt, 0.3)
ticks(wt(26, 'She'), wt(26, 'and') - 0.1, np.pi / 7, 0.3)
for nth_, f_ in ((0, 1047), (1, 1175), (2, 1319)): put(sfx, chime(f_, 0.5), wt(28, 'One', nth_), 0.45); ticks(wt(28, 'One', nth_), wt(28, 'One', nth_) + 1.0, np.pi / 5, 0.3)
put(sfx, chime(1568, 1.6), S0(29) + 0.2, 0.6)
for nth_, f_ in ((0, 900), (1, 1050), (2, 1250)): put(sfx, pop(f_), wt(30, 'And', nth_) + 0.25, 0.5)
ticks(wt(30, 'Even'), S0(31) - 0.1, np.pi / 5.5, 0.28)
put(sfx, thud(70, 0.4), S0(31) + 1.2, 0.5); put(sfx, tweet(), S0(32) + 0.1, 0.4)
put(sfx, whoosh(1.2, 2500, 200), wt(33, 'Not') + 0.45, 0.5); put(sfx, thud(50, 0.7), wt(33, 'Not') + 0.9, 0.5)
for k_ in range(3): put(sfx, tick(), wt(34, 'chair') - 0.25 - (2 - k_) * np.pi / 4.2, 0.5)
put(sfx, chime(523, 2.0), wt(34, 'chair') - 0.2, 0.7)
put(sfx, chime(1047, 1.4), S0(35) + 0.1, 0.5); put(sfx, tweet(), S0(36) + 0.2, 0.35); put(sfx, tweet(), S0(36) + 0.5, 0.3)
put(sfx, whoosh(0.9, 300, 2200), S0(37), 0.4); ticks(wt(37, 'Sixty'), wt(37, 'He') - 0.1, np.pi / 11, 0.28)
put(sfx, chime(784, 1.2), S0(38), 0.45); put(sfx, chime(1047, 2.0), S0(138) + 0.1, 0.5); put(sfx, chime(1319, 2.0), S0(138) + 0.45, 0.4)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
