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
CHEEKY = [[0, 4, 7], [2, 5, 9], [7, 11, 14], [0, 4, 7]]
bed(0.3, S0(5) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
bed(S0(5), S0(12) - 0.2, 100, CHEEKY, [0, None, 2, 1, None, 2, 4, None], 0.46)
bed(S0(12), S0(14) - 0.15, 108, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5)
# "Four!": the music stops dead, then a held breath
drone(S0(16), S0(17) - 0.1, (-27, -20, -15), 0.5); bed(S0(16) + 0.3, S0(17) - 0.4, 66, TENSE, [0, None, None, 2, None, 1, None, None], 0.32, bass=False)
bed(S0(17), S0(20) - 0.2, 96, SNEAK, [0, 2, 1, 2, 0, 2, 1, None], 0.46)
drone(S0(20), S0(23) - 0.1, (-27, -20, -15), 0.5); bed(S0(20) + 0.3, S0(23) - 0.3, 72, TENSE, [0, None, 2, None, 1, None, 2, None], 0.36, bass=False)
bed(S0(23), S0(28) - 0.2, 92, SNEAK, [0, 2, 1, 2, 3, 2, 1, 2], 0.46)
bed(S0(28), S0(33) - 0.2, 108, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.52)
bed(S0(33), DUR - 2.2, 112, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5); put(music, sum(note(NOTE(x), 2.4, 'pad') for x in (0, 4, 7, 12)), DUR - 2.6, 0.28)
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
def buzz(f=120, dur=0.32): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.5 * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.03)
def honk(dur=0.34): n = int(dur * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t))) * 0.3 * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.04)
def engine(dur, f0=55, f1=55): n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * t / dur; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.3 + np.sin(ph * 0.5) * 0.6 + 0.15 * rng.standard_normal(n)) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4) * (0.8 + 0.2 * np.sin(2 * np.pi * 13 * t))
def bell(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 1760 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.minimum(1, (dur - t) / 0.1) * 0.6
def scratch(dur=0.14): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(6) / 6, 'same')) * np.sin(np.pi * t / dur) * 0.7
def stop(dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; f = 900 * np.exp(-t / 0.12) + 60; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
put(sfx, engine(1.6, 45, 70), S0(2) - 0.1, 0.5); put(sfx, creak(0.3, 900), S0(2) + 1.0, 0.25); put(sfx, engine(2.2, 60, 95), wt(2, 'And'), 0.45)
put(sfx, pop(700), wt(2, 'Not'), 0.4); put(sfx, honk(0.16), S0(3) - 0.25, 0.35)
put(sfx, buzz(), wt(4, 'fails') + 0.05, 0.45); put(sfx, chime(1320, 0.5), wt(4, 'On'), 0.4)
for i_ in (5, 14): put(sfx, tick(), S0(i_) - 0.05, 0.5); put(sfx, tick(), S0(i_) + 0.12, 0.4)
put(sfx, pop(600), S0(6), 0.5); put(sfx, buzz(110, 0.25), S0(106), 0.4); put(sfx, chime(1568, 0.4), wt(106, 'Good'), 0.35)
for k_ in range(4): put(sfx, scratch(), S0(7) + 0.1 + k_ * 0.17, 0.4)
put(sfx, W, wt(8, 'to') - 0.1, 0.4); put(sfx, buzz(110, 0.25), wt(8, 'misses') + 0.1, 0.35)
for k_ in range(5): put(sfx, buzz(100 + k_ * 6, 0.12), S0(10) + 0.5 + k_ * 0.22, 0.3)
put(sfx, engine(2.4, 70, 45), wt(10, 'And'), 0.45)
put(sfx, chime(1047, 0.8), S0(11) + 0.1, 0.4); put(sfx, pop(1300), S0(12) + 0.1, 0.5); put(sfx, chime(1568, 0.6), wt(12, 'Mochi'), 0.4)
for k_ in range(7): put(sfx, pop(700 + k_ * 90), wt(13, 'She') + k_ / 2.4, 0.3)
put(sfx, chime(2093, 1.2), S0(15) + 0.05, 0.7); put(sfx, stop(), EL(15) + 0.02, 0.8)
put(sfx, thud(60, 0.5), wt(16, 'Dash') + 0.35, 0.8); put(sfx, creak(0.3, 500), wt(16, 'Dash') + 0.15, 0.4); put(sfx, chime(660, 1.4), wt(16, 'smiled'), 0.5)
put(sfx, pop(900), wt(17, 'Flash'), 0.45); put(sfx, pop(1100), wt(17, 'Bribes'), 0.45); put(sfx, W, wt(17, 'Zara') - 0.05, 0.4); put(sfx, pop(1300), wt(17, 'diagram'), 0.4)
put(sfx, bell(1.0), S0(20) - 0.05, 0.5); put(sfx, flap(), wt(20, 'handed'), 0.5); put(sfx, engine(1.8, 80, 45), wt(20, 'outside'), 0.5); put(sfx, creak(0.3, 900), wt(20, 'pull') + 0.2, 0.3)
put(sfx, chime(1568, 0.6), wt(21, 'minute'), 0.45); put(sfx, chime(2093, 0.6), wt(21, 'right'), 0.4)
for k_ in range(5): put(sfx, scratch(0.1), wt(21, 'writing') + k_ * 0.2, 0.35)
put(sfx, thud(50, 0.5), wt(121, 'Blank'), 0.45)
put(sfx, chime(880, 0.8), wt(22, 'The', 1), 0.35); put(sfx, chime(1175, 0.8), wt(22, 'The', 2), 0.4); put(sfx, chime(1568, 1.4), wt(22, 'One'), 0.6)
for tt in np.arange(S0(23), wt(23, 'But') - 0.1, 0.07): put(sfx, tick(), tt, 0.16)
for k_ in range(4): put(sfx, scratch(), wt(23, 'wrote') + k_ * 0.17, 0.45)
put(sfx, chime(1319, 0.9), wt(23, 'right') + 0.1, 0.5)
put(sfx, W, S0(24) + 0.25, 0.4); put(sfx, flap(), wt(24, 'Four'), 0.4); put(sfx, chime(1047, 1.0), wt(24, 'Get'), 0.5); put(sfx, pop(1300), S0(25), 0.4)
for k_ in range(4): put(sfx, whoosh(0.22, 800, 3000), S0(26) + 0.1 + k_ * (wt(26, 'Dash') - S0(26) - 0.2) / 4, 0.35)
put(sfx, pop(500), S0(27) + 0.05, 0.4)
for k_ in range(3): put(sfx, scratch(0.1), S0(28) + 0.3 + k_ * 0.25, 0.35)
for nth_, f_ in ((0, 1047), (1, 1319), (2, 1568)): put(sfx, flap(), wt(28, 'One', nth_) - 0.05, 0.4); put(sfx, chime(f_, 0.6), wt(28, 'One', nth_) + 0.08, 0.5)
put(sfx, chime(2093, 1.4), wt(28, 'All'), 0.6); put(sfx, thud(70, 0.4), S0(29) + 0.05, 0.6); put(sfx, pop(1300), wt(30, 'Check'), 0.4)
put(sfx, tick(), wt(31, 'He', 1), 0.4); put(sfx, tick(), wt(31, 'twice'), 0.4); put(sfx, chime(1568, 1.0), wt(31, 'one'), 0.5); put(sfx, chime(2093, 1.2), wt(31, 'six'), 0.5)
put(sfx, honk(), wt(32, 'honked') - 0.05, 0.6); put(sfx, honk(0.5), wt(32, 'honked') + 0.38, 0.6); put(sfx, engine(2.6, 60, 40), wt(32, 'And'), 0.45)
put(sfx, flap(), wt(33, 'changed'), 0.5); put(sfx, pop(900), wt(33, 'Bottom'), 0.4); put(sfx, chime(1568, 0.8), wt(33, 'hundred'), 0.5)
put(sfx, flap(), S0(133) + 0.1, 0.5); put(sfx, pop(1000), wt(133, 'middle'), 0.4); put(sfx, chime(1568, 0.8), wt(133, 'Same'), 0.45)
for k_ in range(9): put(sfx, flap(), S0(34) + 0.05 + k_ * 0.16, 0.4)
put(sfx, honk(0.14), wt(34, 'You') + 0.1, 0.25); put(sfx, chime(1047, 1.2), wt(35, 'smart'), 0.5)
put(sfx, thud(55, 0.5), wt(36, 'should') + 0.4, 0.4); put(sfx, chime(784, 1.8), DUR - 2.4, 0.4)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)

