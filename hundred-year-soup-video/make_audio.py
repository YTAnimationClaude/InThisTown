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
SWEET = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; SAD = [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-3, 0, 4]]
bed(0.3, S0(6) - 0.1, 108, HAPPY, [0, None, 2, 1, None, 2, 4, None], 0.42)                                   # the town and its rule
bed(S0(6), S0(9) - 0.1, 96, SWEET, [0, None, 2, None, 1, None, 2, None], 0.36, bass=False)                     # Mochi's drawing
drone(S0(9), S0(13) - 0.1, (-27, -20, -15), 0.42)                                                               # the mean thing, the ding
bed(S0(13), S0(17) - 0.1, 70, SAD, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)                   # a whole evening of crackers
drone(S0(16), S0(17) - 0.1, (-24, -17, -12), 0.3)
bed(S0(17), S0(22) - 0.1, 84, SWEET, [0, None, 2, None, 4, None, 2, None], 0.34, bass=False)                  # Grandma and the gold tray
bed(S0(22), S0(25) - 0.1, 100, HERO, [0, 2, 1, 2, 0, 3, 2, 1], 0.36)                                          # the longest compliment
bed(S0(26), S0(30) - 0.1, 116, HAPPY, [0, None, 2, 1, 4, None, 2, None], 0.42)                                 # the tray that kept coming
bed(S0(30), S0(33) - 0.1, 76, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.28, bass=False)                   # Mister Pell at the window
bed(S0(34) + 0.2, TL['duration'] - 0.2, 92, SWEET, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)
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
def buzz(dur=0.1, f=110): n = int(dur * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + 0.5 * rng.standard_normal(n)) * np.sin(np.pi * t / dur)
def knockw(f=260): n = int(0.14 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.4 * t) + 0.2 * rng.standard_normal(n) * np.exp(-t / 0.006)) * np.exp(-t / 0.035)
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def steps(t0, t1, every=0.71, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)
def woof(): n = int(0.22 * SR); t = np.arange(n) / SR; f = 380 * (1 - 0.45 * t / 0.22); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * rng.standard_normal(n)) * np.sin(np.pi * t / 0.22) ** 0.6 * np.exp(-t / 0.12)
def rustle(dur=0.8): n = int(dur * SR); x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); t = np.arange(n) / SR; return y * np.exp(-t / (dur * 0.35)) * np.minimum(1, t / 0.01) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * t)))
def cricket(dur): n = int(dur * SR); t = np.arange(n) / SR; g = (np.sin(2 * np.pi * 30 * t) > 0.2) * (np.sin(2 * np.pi * 0.9 * t) > -0.1); return np.sin(2 * np.pi * 4400 * t) * g * 0.25
def engine(dur): n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 42 * t) + 0.5 * np.sin(2 * np.pi * 84 * t) + 0.3 * np.convolve(rng.standard_normal(n), np.ones(60) / 60, 'same') * 6; return x * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.6) * 0.5
def crunch(dur=0.22): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); g = (rng.random(n) < 0.08) * 1.0; y = np.convolve(x * (0.3 + g), np.ones(3) / 3, 'same'); return y * np.exp(-t / 0.07) * np.minimum(1, t / 0.004)
def ring(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; tr = (np.sin(2 * np.pi * 20 * t) > 0); return (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1420 * t)) * tr * 0.4 * np.minimum(1, (dur - t) / 0.05)
def bell(): return chime(1760, 1.2) + 0.6 * chime(2350, 1.2)
def clink(): n = int(0.25 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2600 * t) + 0.5 * np.sin(2 * np.pi * 3900 * t)) * np.exp(-t / 0.05)
def birds(dur):
    n = int(dur * SR); out = np.zeros(n); m = int(0.12 * SR)
    for k in range(int(dur * 2)):
        i = int(rng.random() * (n - SR // 4)); out[i:i + m] += sweep(2600 + rng.random() * 900, 3600 + rng.random() * 800, 0.12)[:m] * 0.4
    return out
EW = lambda i, w, nth=0: wt(i, w, nth)
def ding(t, vol=0.7): put(sfx, chime(1760, 1.4), t, vol); put(sfx, chime(2637, 1.0), t, vol * 0.5)                              # the oven's bell
def crunches(t0, n=3, every=0.24, vol=0.6):
    for k_ in range(n): put(sfx, crunch(0.16), t0 + k_ * every, vol * (0.7 + 0.3 * (k_ % 2)))
put(sfx, rustle(0.6), S0(0) + 0.2, 0.0)
crunches(EW(0, 'eat') + 0.35, 3, 0.22, 0.5)                                                                     # a grown-up eats a cracker
ding(EW(1, 'ding') + 0.05)                                                                                        # the nearest oven goes ding
put(sfx, creak(0.5, 380), S0(2) + 0.15, 0.35)                                                                    # the oven door swings open
for k_ in range(3): crunches(S0(3) + 0.55 + 1.1 * k_, 2, 0.2, 0.55)                                              # every single one
crunches(EW(3, 'burnt') + 0.1, 3, 0.2, 0.45)
steps(EW(4, 'mailman'), EW(4, 'Twice'), 0.45, 0.12, 110)
put(sfx, rustle(0.3), EW(5, 'bucket') - 0.3, 0.3); crunches(EW(5, 'bucket') + 0.5, 3, 0.22, 0.5)               # dunk, crunch
ding(S0(11) + 0.05, 0.85)                                                                                         # Ding.
put(sfx, creak(0.5, 380), S0(13) + 0.1, 0.35); put(sfx, whoosh(0.5, 300, 1200), S0(13) + 0.4, 0.3)               # Mom pulls out the tray
crunches(S0(14) + 1.3, 3, 0.22, 0.5); crunches(S0(15) + 0.45, 3, 0.2, 0.5); crunches(EW(15, 'B') + 0.45, 3, 0.2, 0.5); crunches(EW(15, 'Y') + 0.35, 3, 0.2, 0.55)
for k_ in range(int((EL(14) - EW(14, 'All')) / 0.5)): put(sfx, tick(), EW(14, 'All') + k_ * 0.5, 0.25)          # the clock runs through the evening
put(sfx, rustle(0.7), EW(17, 'took'), 0.35); put(sfx, rustle(0.9), EW(17, 'smoothed'), 0.3)                       # the crumpled drawing, smoothed flat
ding(S0(19) + 0.05, 0.85)
put(sfx, creak(0.5, 420), S0(20) + 0.05, 0.3); put(sfx, whoosh(0.6, 300, 1400), S0(20) + 0.5, 0.3)
put(sfx, crunch(0.12), EW(20, 'spelling') + 0.5, 0.3)
for k_ in range(int((EW(24, 'socks') - S0(24)) / 0.5)): put(sfx, tick(), S0(24) + k_ * 0.5, 0.22)
ding(S0(25) + 0.02, 1.0); put(sfx, bell(), S0(25) + 0.02, 0.4)                                                   # the biggest ding
put(sfx, creak(0.6, 360), S0(26), 0.3); put(sfx, whoosh(EL(26) - S0(26), 200, 900), S0(26) + 0.2, 0.35)          # the tray keeps coming
for k_ in range(int((EL(28) - S0(28)) / 1.1)): crunches(S0(28) + 0.6 + k_ * 1.1, 2, 0.2, 0.3)                   # all four of us
put(sfx, cricket(EL(33) - S0(30)), S0(30), 0.08)
put(sfx, chime(2637, 0.6), S0(34) + 0.03, 0.35)                                                                    # a very small ding
crunches(S0(35) + 0.1, 2, 0.2, 0.35)
put(sfx, pop(700), EL(36) + 0.25, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
