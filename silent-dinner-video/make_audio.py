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
WS = lambda i, w, n=0: wt(i, w, n)
bed(0.3, S0(4) - 0.1, 84, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.45)                                  # the rule: a hushed tiptoe tune
bed(S0(4), S0(8) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                           # daytime: kids, Mister Pell
bed(S0(8), S0(11) - 0.1, 112, HAPPY, [0, 2, 4, 2, 0, 3, 4, 3], 0.5)                                           # Mochi's first joke
drone(S0(11), S0(19) - 0.1, (-27, -20, -15), 0.45); bed(S0(12), S0(19) - 0.2, 70, TENSE, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # the quiet table
drone(WS(26, 'snorted') + 0.1, S0(27), (-24, -17, -12), 0.3)
bed(S0(27) - 0.1, S0(31) - 0.2, 132, HAPPY, [0, 2, 4, 2, 1, 3, 4, 3], 0.55)                                  # everybody laughs
drone(S0(31), S0(32) - 0.1, (-24, -17, -12, -5), 0.5); bed(S0(31) + 0.3, S0(32) - 0.3, 70, HERO, [2, None, None, 3, None, 2, None, None], 0.3, bass=False)
drone(S0(32), DUR - 0.3, (-27, -20, -16), 0.4)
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
def clink(f=2600, dur=0.25): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.48 * t) + 0.3 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t / 0.05)
def bark(): n = int(0.18 * SR); t = np.arange(n) / SR; f = 420 * (1 - 0.4 * t / 0.18); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.4 + 0.3 * rng.standard_normal(n)) * np.sin(np.pi * t / 0.18) ** 0.5
def snort(): n = int(0.22 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.convolve(x, np.ones(30) / 30, 'same') * 6; return (y * (1 + np.sign(np.sin(2 * np.pi * 38 * t)))) * np.sin(np.pi * t / 0.22)
def squeak(): return sweep(1800, 2600, 0.18)
def boing(): n = int(0.6 * SR); t = np.arange(n) / SR; f = 220 * (1 + 0.5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2)); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.exp(-t / 0.25)
def splat(): n = int(0.4 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.convolve(x, np.ones(60) / 60, 'same') * 10; return (y + np.sin(2 * np.pi * 90 * t)) * np.exp(-t / 0.08)
def swish(): return whoosh(0.3, 1200, 5000)
def steps(t0, t1, every=0.71, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)
def every(t0, t1, gap, fn, vol, jit=0.15):
    for tt in np.arange(t0, t1, gap): put(sfx, fn(), tt + rng.uniform(0, jit), vol)
EL = lambda i: LN[i]['end']
put(sfx, clink(2800), WS(0, 'dinner') + 0.1, 0.5)
every(S0(1) + 0.2, WS(1, 'At') - 0.2, 0.9, lambda: clink(rng.uniform(2300, 3200)), 0.35)
put(sfx, chime(392, 1.6), WS(1, "o'clock"), 0.6)                                                         # the town clock strikes six
every(S0(101) + 0.1, EL(101), 0.45, lambda: clink(rng.uniform(2300, 3400)), 0.45, 0.2)                     # spoons on plates
for k_ in range(4): put(sfx, bark(), S0(2) + 0.1 + k_ * 0.28, 0.6)
for tt in np.arange(WS(2, 'mailman'), EL(2) + 0.2, 0.42): put(sfx, pop(rng.uniform(900, 1300)), tt, 0.18)    # tiptoe
every(S0(3) + 0.3, EL(3), 1.3, lambda: clink(2200), 0.3)
for k_ in range(3): put(sfx, swish(), S0(6) + 1.2 + k_ * 0.9, 0.25); put(sfx, swish(), S0(7) + 0.2 + k_ * 0.9, 0.2)   # Mister Pell's broom
put(sfx, pop(1200), WS(4, 'Zara'), 0.3); put(sfx, pop(900), WS(4, 'Dash'), 0.3)
put(sfx, W, WS(9, 'whispered'), 0.3)
steps(S0(11), WS(11, 'At'), 0.5, 0.18)
put(sfx, chime(1047, 0.8), WS(12, 'Peas'), 0.25); put(sfx, chime(880, 0.8), WS(12, 'Gravy'), 0.25); put(sfx, chime(523, 1.4), WS(12, 'watching'), 0.35)
put(sfx, squeak(), WS(113, 'squeak') + 0.15, 0.6)
put(sfx, clink(2400), WS(14, 'spoon') + 0.1, 0.35)
put(sfx, chime(1568, 1.2), WS(15, 'ceiling'), 0.3)
put(sfx, clink(2400), S0(18) + 0.5, 0.35)
put(sfx, thud(60, 0.6), S0(19) - 0.08, 0.7)                                                                 # knock knock: the room stops
put(sfx, clink(1900, 0.4), EL(21) - 0.2, 0.6)                                                               # Grandma's spoon goes down
put(sfx, boing(), S0(25) + 0.05, 0.5)
put(sfx, snort(), WS(26, 'snorted') + 0.05, 0.6); put(sfx, snort(), WS(26, 'snorted', 1) + 0.05, 0.6); put(sfx, pop(1500), WS(26, 'pea') + 0.2, 0.5)
every(S0(27), WS(27, 'peas') + 0.6, 0.12, lambda: clink(rng.uniform(1800, 3600), 0.15), 0.35, 0.05)        # the table rattles
put(sfx, clink(1500, 0.5), WS(27, 'gravy') - 0.1, 0.5)
put(sfx, whoosh(0.7, 300, 2400), S0(28) + 0.05, 0.7)
put(sfx, splat(), S0(29) + 0.02, 1.0); every(S0(29) + 0.2, S0(29) + 1.2, 0.1, lambda: pop(rng.uniform(1400, 2200)), 0.25, 0.05)
put(sfx, chime(1047, 0.8), WS(31, 'dots'), 0.3); put(sfx, chime(1319, 0.8), WS(31, 'duck'), 0.3); put(sfx, chime(1568, 0.8), WS(31, 'chair'), 0.3); put(sfx, chime(784, 1.6), WS(31, 'Somebody'), 0.4)
put(sfx, sweep(2400, 900, 0.9), S0(32) + 0.5, 0.35); put(sfx, pop(1700), WS(32, 'landed') + 0.1, 0.6)
put(sfx, pop(900), S0(33) + 0.25, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
