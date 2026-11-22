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
bed(0.3, S0(8) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                   # the rule, the gags, Mister Pell's card
bed(S0(8), S0(12) - 0.25, 88, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)          # Grandma, the trunk
drone(S0(12), S0(14) - 0.1, (-24, -17, -12, -5), 0.5)                                               # the reveal
bed(S0(14), S0(15) - 0.1, 108, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.45)                                # I tried everything
bed(S0(15), S0(17) - 0.1, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                  # the back way
drone(S0(17), S0(20), (-27, -20, -15), 0.5); bed(S0(17) + 0.2, S0(20) - 0.3, 132, TENSE, [0, 1, 2, 1, 0, 1, 2, 3], 0.45)   # the town runs
drone(S0(20), S0(23) - 0.1, (-27, -22, -15), 0.35)
bed(S0(23), S0(25) - 0.2, 84, HERO, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)
drone(S0(25), S0(28), (-27, -20, -15, -8), 0.55); bed(S0(25) + 0.4, S0(28) - 0.3, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # sixty years ago
drone(S0(28), S0(32) - 0.1, (-24, -17, -12), 0.4); bed(S0(28) + 0.2, S0(32) - 0.3, 76, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.4)
bed(S0(32), S0(35) - 0.2, 96, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.45)
bed(S0(35), DUR - 0.9, 112, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5); put(music, sum(note(NOTE(x), 1.6, 'pad') for x in (0, 4, 7, 12)), DUR - 1.9, 0.25)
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
def steps(t0, t1, every=0.16, vol=0.22, f=110):
    k = 0
    for tt in np.arange(t0, t1, every): put(sfx, thud(f + (k % 2) * 25, 0.14), tt, vol); k += 1
def horn(): n = int(0.5 * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * 330 * t)) * 0.3 + np.sin(2 * np.pi * 415 * t) * 0.6) * np.minimum(1, t / 0.02) * np.minimum(1, (0.5 - t) / 0.08)
for w_, n_, f_ in (('apples', 0, 900), ('Our', 1, 1000)): put(sfx, pop(f_), wt(1, w_, n_), 0.55)
put(sfx, horn(), wt(1, 'And') + 0.15, 0.3); put(sfx, whoosh(1.0, 200, 1500), wt(1, 'And'), 0.3)
put(sfx, pop(850), S0(2) + 0.05, 0.5); put(sfx, thud(120, 0.2), wt(2, 'Strawberries'), 0.45)
put(sfx, thud(90, 0.3), wt(3, 'No'), 0.5); put(sfx, thud(70, 0.4), wt(3, 'Ever'), 0.6)
put(sfx, whoosh(0.6, 400, 3000), wt(37, 'He'), 0.4); steps(wt(37, 'He'), EL(37), 0.11, 0.2, 150)
put(sfx, flap(), wt(4, 'He'), 0.5)
for w_, f_ in (('Orange', 1100), ('Pink', 1250)): put(sfx, pop(f_), wt(5, w_), 0.5)
put(sfx, tick(), S0(7) + 0.05, 0.5)
for tt in np.arange(wt(8, 'Until'), EL(8), 0.18): put(sfx, tick(), tt, 0.3)
put(sfx, creak(0.6, 300), wt(9, 'She'), 0.35); put(sfx, chime(1047, 1.2), wt(9, 'yarn'), 0.4)
put(sfx, thud(60, 0.5), S0(11), 0.4)
put(sfx, chime(1320, 1.6), S0(12) + 0.05, 0.8); put(sfx, chime(1760, 1.6), S0(12) + 0.3, 0.6); put(sfx, chime(1568, 1.2), wt(12, 'It', 1), 0.5)
put(sfx, pop(1300), S0(13) + 0.05, 0.6)
for w_, n_, f_ in (('I', 1, 900), ('I', 2, 700)): put(sfx, pop(f_), wt(14, w_, n_), 0.45)
put(sfx, chime(880, 1.4), wt(14, 'She'), 0.4)
steps(wt(15, 'Behind', 0), EL(15), 0.3, 0.14, 160)
put(sfx, tick(), wt(16, 'The'), 0.6); put(sfx, thud(60, 0.5), wt(16, 'saw'), 0.4)
for k_ in range(6): put(sfx, flap(), wt(17, 'He', 2) + 0.05 + k_ * 0.07, 0.35)
put(sfx, whoosh(0.7, 300, 2600), wt(17, 'and'), 0.45); steps(wt(17, 'and'), S0(18), 0.13, 0.26)
put(sfx, whoosh(0.6, 300, 2600), S0(18), 0.4); put(sfx, whoosh(0.6, 300, 2600), wt(18, 'Then', 1), 0.4); steps(S0(18), wt(18, 'Then', 2), 0.13, 0.24)
steps(wt(18, 'Then', 2), S0(19) + 0.5, 0.055, 0.2, 100); put(sfx, whoosh(1.4, 200, 1800), wt(18, 'whole'), 0.45)
put(sfx, thud(55, 0.6), wt(19, 'closed'), 0.6)
put(sfx, chime(1568, 1.0), S0(22) + 0.1, 0.4)
put(sfx, pop(700), wt(23, 'pie'), 0.5)
put(sfx, thud(80, 0.3), wt(24, 'curb'), 0.35)
put(sfx, whoosh(2.2, 150, 900), wt(25, 'the'), 0.4)
put(sfx, chime(784, 1.8), S0(27) + 0.1, 0.5); put(sfx, chime(1175, 2.0), wt(27, 'red'), 0.8); put(sfx, chime(1568, 2.0), wt(27, 'red') + 0.25, 0.55)
put(sfx, chime(1320, 1.2), S0(28) + 0.2, 0.45)
for tt in np.arange(wt(28, 'And') + 0.5, EL(28), 0.28): put(sfx, thud(180, 0.12), tt, 0.3)
for k_ in range(4): put(sfx, flap(), S0(30) + 0.3 + k_ * 0.33, 0.3)
put(sfx, creak(0.7, 240), wt(30, 'They', 1), 0.3); put(sfx, chime(1320, 1.6), wt(30, 'So', 1), 0.5)
put(sfx, chime(1047, 1.6), wt(31, 'save'), 0.6)
put(sfx, pop(1000), wt(32, 'Then'), 0.4); put(sfx, pop(1200), wt(32, 'Green'), 0.5); put(sfx, tick(), wt(32, 'Probably'), 0.5)
for tt in np.arange(S0(33), wt(33, 'One'), 0.09): put(sfx, tick(), tt, 0.28)
for w_ in ('One', 'every', 'They'): put(sfx, pop(1100), wt(33, w_), 0.4)
put(sfx, chime(1568, 1.2), wt(33, 'Just'), 0.4)
put(sfx, pop(1300), S0(35) + 0.05, 0.6)
put(sfx, whoosh(1.2, 200, 2200), wt(36, 'I'), 0.5); steps(wt(36, 'I'), DUR - 0.5, 0.06, 0.24, 100)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
