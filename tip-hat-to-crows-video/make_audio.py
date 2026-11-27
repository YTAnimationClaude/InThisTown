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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; DREAM = [[-3, 0, 4, 7], [-7, -3, 0, 5], [-5, -1, 2, 7], [-4, 0, 3, 8]]
bed(0.3, S0(7) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                              # a polite town: everybody tips
bed(S0(7), S0(10) - 0.1, 88, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                               # Milo walks past them
bed(S0(10), wt(14, 'swooped') - 0.1, 96, TENSE, [0, None, 1, None, 2, None, 1, None], 0.42)                       # the crows get even
bed(wt(14, 'swooped'), S0(16) - 0.05, 132, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                   # the chase
drone(S0(16), S0(19) - 0.1, (-24, -17, -12, -5), 0.5); bed(S0(17), S0(19) - 0.2, 64, DREAM, [0, None, None, 2, None, 3, None, None], 0.3, bass=False)   # the nest of hats
bed(S0(19), S0(26) - 0.1, 80, SNEAK, [0, None, 2, None, 1, None, None, None], 0.35, bass=False)                  # Mister Pell's thirty years
bed(S0(26), S0(27) - 0.1, 92, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)                     # Mochi says please
drone(S0(27), wt(31, 'Then') - 0.05, (-27, -20, -15), 0.5); bed(S0(27), S0(28) - 0.1, 76, SNEAK, [0, None, None, None, 1, None, None, None], 0.3, bass=False)
bed(wt(31, 'Then'), S0(35) - 0.1, 76, DREAM, [0, None, 2, None, 3, None, 2, None], 0.32, bass=False)              # the crow comes down
bed(S0(35), DUR - 0.2, 100, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)                                                # hats come home
# --- sound effects ---
def whoosh(dur=0.35, lo=500, hi=4000):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; f = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); lp = 0.0
    for i in range(n): a = min(1, 2 * np.pi * f[i] / SR); lp += a * (x[i] - lp); y[i] = lp
    return y * np.sin(np.pi * t / dur) ** 2 * 0.9
def thud(f=70, dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
def pop(f=900): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 3 * t)) * np.exp(-t / 0.03)
def tick(): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2200 * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.012)
def chime(f=1320, dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.5 * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / 0.28)
def bong(f=196, dur=2.2): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.8)
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def peel(dur=0.7): return whoosh(dur, 150, 900) * 0.8 + sweep(90, 260, dur) * 0.35                                  # a shadow peeling up off the ground
def steps(t0, t1, every=0.71, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)
EL = lambda i: LN[i]['end']
def caw(f=560, dur=0.3, vol=1.0):                                                                               # a crow: a harsh, falling, buzzy note
    n = int(dur * SR); t = np.arange(n) / SR; ff = f * (1.15 - 0.4 * t / dur); ph = np.cumsum(ff) / SR; saw = 2 * (ph % 1) - 1
    y = np.tanh(3 * (saw + 0.35 * rng.standard_normal(n))) * np.minimum(1, t / 0.015) * np.exp(-t / (dur * 0.45)); return y * vol
def flaps(k=4, gap=0.11): y = np.zeros(int((k * gap + 0.2) * SR)); [y.__setitem__(slice(int(i * gap * SR), int(i * gap * SR) + int(0.14 * SR)), y[int(i * gap * SR):int(i * gap * SR) + int(0.14 * SR)] + whoosh(0.14, 300, 1600)) for i in range(k)]; return y
def tap(): y = thud(320, 0.09) * 0.6; y[:int(0.08 * SR)] += tick() * 0.3; return y
put(sfx, caw(), wt(0, 'crows') + 0.25, 0.35); put(sfx, caw(500, 0.25), wt(0, 'crows') + 0.6, 0.25)
put(sfx, chime(1568, 0.6), wt(4, 'ears') + 0.1, 0.18)                                                            # the crows bow back to Mochi
for k_ in range(3): put(sfx, pop(1200 + 200 * k_), wt(7, 'birds', 1) + 0.05 * k_, 0.18)                         # heads tilt
put(sfx, caw(430, 0.4), wt(9, 'watched') + 0.1, 0.3)
put(sfx, tap(), wt(10, 'fell') + 0.2, 0.5); put(sfx, tap(), wt(10, 'then', 0) + 0.55, 0.5)
for k_ in range(5): put(sfx, tap(), wt(10, 'whole') + 0.5 + 0.12 * k_, 0.4)
put(sfx, flaps(6), S0(12) + 0.1, 0.3); put(sfx, caw(600, 0.25), wt(12, 'lamppost') + 0.1, 0.25)
put(sfx, whoosh(0.5, 300, 2600), wt(14, 'swooped') - 0.1, 0.45); put(sfx, pop(700), wt(14, 'took') - 0.2, 0.4); put(sfx, flaps(5), wt(14, 'took'), 0.3); put(sfx, caw(640, 0.3), wt(14, 'right') + 0.2, 0.3)
steps(S0(15), S0(16) - 0.2, 0.23, 0.2, 110)                                                                       # running
put(sfx, chime(784, 1.4), wt(17, 'nest', 0) + 0.05, 0.25)
put(sfx, whoosh(0.4, 300, 2400), wt(21, 'not') + 0.05, 0.4); put(sfx, flaps(4), wt(21, 'not') + 0.45, 0.25)
put(sfx, whoosh(0.4, 300, 2400), wt(23, 'and') + 0.05, 0.4); put(sfx, flaps(4), wt(23, 'and') + 0.4, 0.25)
put(sfx, tick(), wt(28, 'quiet') + 0.3, 0.3)
put(sfx, flaps(7, 0.13), wt(31, 'then'), 0.35); put(sfx, thud(140, 0.2), wt(31, 'landed') - 0.05, 0.35)
put(sfx, whoosh(0.35, 800, 3000) * 0.6, wt(32, 'fluffed'), 0.3)
put(sfx, chime(523, 1.6), wt(34, 'warmer') + 0.1, 0.22)
for k_ in range(5): put(sfx, thud(180 + 20 * k_, 0.18), S0(35) - 0.06 + 0.2 + k_ * 0.35 + 0.9, 0.3)              # hats land on the porch
put(sfx, chime(1046, 1.2), wt(37, 'tips') + 0.15, 0.25); put(sfx, caw(700, 0.18), wt(37, 'back') + 0.3, 0.22)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
