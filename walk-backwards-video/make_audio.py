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
bed(0.3, S0(2) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                              # every kid walks to school backwards
drone(S0(2), S0(4) - 0.1, (-24, -17, -12), 0.32); bed(S0(2) + 0.2, S0(4) - 0.2, 72, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.26, bass=False)   # Mom teaches him (a memory)
bed(S0(4), S0(11) - 0.1, 104, HAPPY, [0, 2, 1, 3, 0, 2, 4, 2], 0.42)                                            # lamp posts, Zara's steps, the mailman
bed(S0(11), S0(13) - 0.1, 84, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.34)                                # sick of it; the plan
drone(S0(13), S0(16) - 0.1, (-27, -20, -15), 0.4); bed(S0(13) + 0.2, S0(16) - 0.2, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.26, bass=False)   # Mochi will not move
bed(S0(16), S0(19) - 0.3, 80, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.3, bass=False)                     # he takes her hand
drone(S0(20) - 0.1, S0(23) - 0.1, (-24, -17, -12, -5), 0.42); bed(S0(20), S0(27) - 0.1, 76, HERO, [0, 2, 4, 2, 1, 2, 4, 2], 0.36)   # every doorstep, every grown-up
bed(S0(27), S0(30) - 0.1, 96, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.36)                                            # at the gate
drone(S0(30), S0(32) - 0.1, (-24, -17, -12), 0.36); bed(S0(30) + 0.2, S0(32) - 0.2, 70, HERO, [0, None, 2, None, 4, None, 2, None], 0.3, bass=False)   # Mister Pell on the last doorstep
bed(S0(32), S0(33) - 0.1, 132, HAPPY, [0, 1, 2, 3, 4, 3, 2, 1], 0.36)                                           # late!
drone(S0(33), DUR - 0.3, (-24, -17, -12), 0.3); bed(S0(33) + 0.2, DUR - 0.6, 80, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.26, bass=False)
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
def scratch(dur=0.22): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t))
page = lambda: whoosh(0.4, 900, 5000)
def peep(f=3400): n = int(0.09 * SR); t = np.arange(n) / SR; f_ = f * (1 + 0.35 * t / 0.09); ph = 2 * np.pi * np.cumsum(f_) / SR; return np.sin(ph) * np.sin(np.pi * t / 0.09) ** 1.2
def peeps(t0, t1, per_s, vol, seed=5):
    r = np.random.default_rng(seed); tt = t0
    while tt < t1: put(sfx, peep(2800 + r.random() * 1600), tt, vol * (0.6 + 0.4 * r.random())); tt += r.exponential(1 / per_s)
def tapq(f=1500): n = int(0.06 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.012)
def crack(dur=0.3): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(2) / 2, 'same'); g = (rng.random(n) < 0.02) * 1.0; g = np.convolve(g, np.exp(-np.arange(200) / 30), 'same'); return y * (0.3 + g) * np.exp(-t / (dur * 0.6))
def quack(dur=0.3, f0=430):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 - 0.3 * t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k * np.exp(-((k * f0 - 1150) / 600) ** 2) * 3 for k in range(1, 12))
    return y * np.minimum(1, t / 0.012) * np.exp(-t / (dur * 0.45)) * (1 + 0.4 * np.sin(2 * np.pi * 30 * t))
def cluck(): n = int(0.11 * SR); t = np.arange(n) / SR; f = 520 * (1 - 0.3 * t / 0.11); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.5) * np.exp(-t / 0.04)
def clang(f=520, dur=1.2): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t) + 0.35 * np.sin(2 * np.pi * f * 5.4 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.01)) * np.exp(-t / 0.35)
def rustle(dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(4) / 4, 'same'); return y * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * 0.7
steps(0.25, S0(2) - 0.2, 0.71, 0.16)                                                                # a whole street of small backwards steps
steps(S0(1) + 0.1, wt(1, 'all') - 0.1, 0.71, 0.22, 110)                                             # one step back, then another
steps(S0(2) + 0.2, S0(4) - 0.3, 0.87, 0.12, 120)                                                    # little steps on the front path
steps(S0(4), S0(5) + 0.6, 0.71, 0.14)
put(sfx, clang(470), S0(5) + 0.69, 0.55); put(sfx, thud(80, 0.3), S0(5) + 0.69, 0.4)                # Dash meets the lamp post
steps(S0(7), S0(9), 0.71, 0.14)
put(sfx, rustle(0.4), wt(10, 'letters') - 0.05, 0.5); put(sfx, rustle(0.3), wt(10, 'Mind', 1), 0.4)  # the letters held up high
steps(S0(9), S0(11), 0.65, 0.14)
steps(S0(11), S0(12) - 0.2, 0.71, 0.16)
put(sfx, chime(1175, 0.9), wt(12, 'turn') + 0.1, 0.12)                                              # the plan
put(sfx, chime(988, 0.9), wt(16, 'took') + 0.1, 0.18); put(sfx, chime(1319, 0.9), wt(16, 'hand') + 0.05, 0.14)   # he takes her hand
put(sfx, whoosh(0.5, 400, 2400), wt(17, 'house') + 0.05, 0.22)                                      # they turn round to face the house
steps(S0(18), S0(19) + 0.6, 0.71, 0.16)
put(sfx, chime(784, 1.6), S0(20) - 0.15, 0.25); put(sfx, chime(1175, 1.6), S0(20) + 0.05, 0.18)     # the doorsteps
steps(S0(22), S0(26), 0.71, 0.1)
put(sfx, clang(470), S0(26) + 0.89, 0.5); put(sfx, thud(80, 0.3), S0(26) + 0.89, 0.35)              # the lamp post again
put(sfx, chime(1046, 1.2), S0(27) + 0.05, 0.25); put(sfx, chime(1318, 1.2), S0(27) + 0.3, 0.2)      # the school bell at the gate
steps(S0(28) + 0.85, S0(29) - 0.2, 0.2, 0.18, 130)                                                  # Mochi runs up the path
put(sfx, thud(100, 0.22), wt(29, 'step') + 0.1, 0.45)                                               # one more step backwards
put(sfx, creak(0.6, 380), S0(32) + 0.2, 0.3)                                                        # Mister Pell's front door
steps(wt(32, 'teacher') - 0.1, wt(32, 'eleven') - 0.1, 0.16, 0.25, 120)                             # running in his shoes
for k_ in range(3): put(sfx, tick(), wt(32, 'eleven') + k_ * 0.5, 0.4)                               # the school clock
put(sfx, chime(784, 1.4), LN[33]['end'] + 0.25, 0.25); put(sfx, chime(1175, 1.4), LN[33]['end'] + 0.45, 0.16)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
