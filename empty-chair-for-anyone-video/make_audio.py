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
EL = lambda i: LN[i]['end']
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
WARM = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; SOFT = [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]]
bed(0.3, S0(7) - 0.1, 84, WARM, [0, None, 2, None, 1, None, 2, None], 0.42)                                  # a family dinner
drone(S0(7), S0(8) - 0.05, (-27, -20, -15), 0.55)                                                            # "It's waiting."
bed(S0(8), S0(13) - 0.1, 100, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                          # the ghost theory
bed(S0(13), S0(15) - 0.1, 76, SNEAK, [0, None, 2, None, 1, None, None, None], 0.36, bass=False)               # the stakeout
drone(S0(15), S0(18) - 0.1, (-29, -22, -17), 0.6)                                                             # something in the hall
drone(S0(18), S0(23) - 0.1, (-24, -17, -12), 0.42); bed(S0(18) + 0.3, S0(23) - 0.3, 60, SOFT, [2, None, None, 1, None, 0, None, None], 0.28, bass=False)   # Grandma explains
drone(S0(23), S0(26) - 0.1, (-27, -20, -15, -8), 0.45); bed(S0(23) + 0.3, S0(26) - 0.3, 58, TENSE, [0, None, None, 2, None, None, 1, None], 0.24, bass=False)   # Mister Pell, alone
drone(S0(26), S0(32) - 0.1, (-29, -24, -17), 0.6)                                                             # the storm, the knock
bed(S0(32), S0(35) - 0.2, 80, WARM, [0, None, 2, None, 4, None, 2, None], 0.34, bass=False)                    # he sits down
drone(S0(35), EL(37) + 0.05, (-24, -17), 0.35)                                                                # the long pause
bed(EL(37) + 0.15, DUR - 0.2, 72, [[0, 4, 7, 12]], [0, 1, 2, 3, None, None, None, None], 0.4, bass=False)     # "Please."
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
def clink(f=2600): n = int(0.12 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t / 0.03)
def crunch(dur=0.5):
    n = int(dur * SR); y = np.zeros(n); x = rng.standard_normal(n)
    for k_ in range(9): i = int(rng.random() * (n - 2000)); y[i:i + 1600] += x[i:i + 1600] * np.exp(-np.arange(1600) / 300)
    return y * 0.6
for i_, w_ in ((0, 'dinner'), (0, 'chair'), (1, 'night'), (3, 'family'), (27, 'halfway'), (34, 'ate'), (34, 'potatoes'), (34, 'peas')):
    put(sfx, clink(2400 + 300 * (len(w_) % 3)), wt(i_, w_) + 0.1, 0.25)
put(sfx, thud(190, 0.16), wt(1, 'Mashed') - 0.25, 0.35)                                       # the plate goes down
put(sfx, crunch(0.6), wt(14, 'crackers') - 0.1, 0.5); put(sfx, crunch(0.5), wt(14, 'crackers') + 0.6, 0.4)
put(sfx, creak(0.7, 260), wt(15, 'creaked') - 0.15, 0.5)
steps(wt(15, 'Something') + 0.2, LN[17]['start'] + 2.0, 0.62, 0.18, 85)                       # Grandma's slippers
rs = S0(26); put(sfx, rain(DUR - rs) * 0.5, rs, 0.55)                                           # rain from the storm to the end
for tt in (S0(26) + 0.5, wt(26, 'every') + 0.15, wt(28, 'Grandma') - 0.3): put(sfx, thunder(2.6), tt, 0.8)
put(sfx, sweep(420, 60, 0.6), wt(26, 'out') + 0.05, 0.5)                                       # the lights go out
tk = wt(27, 'knocked') + 0.05
for k_ in (0.0, 0.32, 0.64): put(sfx, knockw(170) + thud(75, 0.14), tk + k_, 1.0)              # somebody knocks (the door shakes on screen)
put(sfx, creak(1.0, 300), S0(29) + 0.14, 0.55)                                                 # Mom opens the door
put(sfx, creak(0.6, 230), wt(32, 'sat') + 0.6, 0.45)                                            # the chair takes his weight
for k_ in range(3): put(sfx, pop(380 + 40 * k_), wt(34, 'drank') + 0.75 + 0.33 * k_, 0.3)      # gulp, gulp, gulp
ts = EL(37) + 0.1 + 0.15; put(sfx, whoosh(0.6, 300, 1500), ts, 0.35); put(sfx, clink(3000), ts + 0.62, 0.35)   # the salt slides over
put(sfx, chime(1047, 1.4), ts + 0.75, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
