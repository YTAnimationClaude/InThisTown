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
LULL = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
bed(0.3, S0(6) - 0.1, 92, HERO, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                                   # sunset on the town hall steps
bed(S0(6), S0(10) - 0.15, 96, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.4, bass=False)                       # how does she find out? (pigeons)
drone(S0(10), S0(12) - 0.1, (-12, -5, 0), 0.22); bed(S0(10) + 0.2, S0(12) - 0.2, 60, LULL, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)   # Gerald
bed(S0(12), S0(18) - 0.2, 116, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                              # the plan: a bigger secret
drone(S0(18), S0(20) - 0.05, (-27, -20, -15), 0.3); bed(S0(18) + 0.3, S0(20) - 0.2, 70, TENSE, [0, None, None, 2, None, None, 1, None], 0.32, bass=False)   # sunset again
drone(S0(20), S0(22) - 0.1, (-29, -22), 0.26)                                                                       # the shout
drone(S0(22) + 1.4, S0(24) - 0.1, (-24, -17, -12), 0.2)                                                             # nobody laughs; home in the dark
drone(S0(24), S0(28) - 0.2, (-12, -5, 0, 4), 0.2); bed(S0(24) + 0.3, S0(28) - 0.3, 66, LULL, [0, None, 2, None, 1, None, 2, 4], 0.34, bass=False)   # the town lights up
bed(S0(28), DUR - 0.4, 84, SNEAK, [0, None, 2, None, 1, None, None, None], 0.34, bass=False)                       # one more time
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
LAND = 0.88
def hopthud(vol=0.3, f=105): put_ = thud(f, 0.2); return put_ * vol
def boing(f0=260, f1=620, dur=0.22): return sweep(f0, f1, dur) * 0.6
def land(t, vol=0.32, f=105): put(sfx, thud(f, 0.2), t, vol)
def hops_along(t0, P, n, vol=0.32, f=105, t1=1e9):     # hopAlong in shots.js: hop k lands at t0 + (k + LAND) * P
    for k in range(n):
        tt = t0 + (k + LAND) * P
        if tt < t1: land(tt, vol, f)
def beats(ts, vol=0.4, f=100):
    for tt in ts: land(tt, vol, f); put(sfx, boing(240, 520, 0.16), tt - 0.42, vol * 0.25)
# --- this story's sounds ---
def handbell(f=1180, dur=1.1): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.55 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.25) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.15) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.05)) * np.minimum(1, t / 0.002) * np.exp(-t / 0.42)
def ding(t, vol=0.45): put(sfx, handbell(1180 * (1 + 0.01 * rng.standard_normal())), t, vol)
def swinging(t0, t1, vol=0.18, ph=0.0):   # ringUp(t, sw): the clapper hits at the ends of each swing (sin(t * 15))
    tt = t0 + ((np.pi / 2 - ph) / 15) % (np.pi / 15)
    while tt < t1: ding(tt, vol); tt += np.pi / 15
def coo(): n = int(0.7 * SR); t = np.arange(n) / SR; f = 420 * (1 + 0.08 * np.sin(2 * np.pi * 9 * t)) * (1 - 0.15 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.7) ** 2
def click(f=1800): n = int(0.05 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + rng.standard_normal(n) * 0.6) * np.exp(-t / 0.006)
def slide(dur=0.5): n = int(dur * SR); x = rng.standard_normal(n); y = np.convolve(x, np.ones(30) / 30, 'same') * 3; t = np.arange(n) / SR; return y * np.sin(np.pi * t / dur)
def murmur(t0, t1, vol=0.05):
    n = int((t1 - t0) * SR); x = rng.standard_normal(n); y = np.convolve(x, np.ones(60) / 60, 'same') * 6; t = np.arange(n) / SR; am = 0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.43 * t)
    put(sfx, y * am * np.minimum(1, t / 0.5) * np.minimum(1, (t1 - t0 - t) / 0.5), t0, vol)
def lightOn(t, f=1568, vol=0.3): put(sfx, click(2400), t, 0.25); put(sfx, chime(f, 1.2), t + 0.02, vol)
# the crier's bell, every time it is seen ringing
swinging(0.0, wt(0, 'shouted') - 0.05, 0.16); swinging(wt(0, 'shouted') - 0.05, S0(1) - 0.06, 0.24)
b0 = wt(1, 'rings'); [ding(b0 + k, 0.5) for k in (0.25, 0.75, 1.25)]
ding(wt(19, 'Once') + 0.05, 0.5); ding(wt(19, 'Twice') + 0.05, 0.5); ding(wt(19, 'Three') + 0.05, 0.55)
swinging(wt(21, 'Gerald') - 0.05, S0(22) - 0.06, 0.3)
ding(wt(28, 'rang') + 0.2, 0.55)
# the square's crowd, at sunset
murmur(0.2, S0(2) - 0.1, 0.035); murmur(wt(18, 'whole') - 0.05, S0(19) + 1.0, 0.04)
# footsteps: the crier up the steps
steps(wt(1, 'crier') - 0.05, wt(1, 'rings') - 0.1, 0.63, 0.12, 120); steps(S0(19) - 0.06, wt(19, 'rang') - 0.1, 0.63, 0.12, 120)
# pigeons
put(sfx, coo(), wt(7, 'They') + 0.1, 0.18); put(sfx, coo(), wt(7, 'everything') - 0.3, 0.12)
# the name pinned on the board, and Milo reading it
put(sfx, tick(), wt(8, 'pins') + 0.75, 0.35); put(sfx, thud(65, 0.5), wt(8, 'Milo') + 0.05, 0.4)
# Gerald's soft glow
put(sfx, chime(784, 1.6), S0(10) + 0.2, 0.18)
# the vase, glued
put(sfx, chime(1319, 0.9), wt(14, 'glued') + 0.25, 0.2)
# Dash: allegedly
put(sfx, pop(520), wt(217, 'Allegedly') + 0.55, 0.25)
# the shout lands
put(sfx, thud(55, 0.7), wt(20, 'Milo') + 0.05, 0.45)
# the drawer: shut on Gerald, opened again
put(sfx, slide(0.55), wt(23, 'not') - 0.75, 0.3); put(sfx, thud(110, 0.15), wt(23, 'not') - 0.2, 0.25)
put(sfx, slide(0.55), S0(27) + 0.05, 0.3)
# night-lights coming on, one by one
lightOn(wt(24, 'light') + 0.1, 1568); lightOn(S0(25) + 0.15, 1760); lightOn(wt(25, 'moon') + 0.1, 1319); lightOn(wt(25, 'fish') + 0.1, 1568, 0.25); lightOn(wt(25, 'lighthouse') + 0.1, 2093, 0.25)
for k, f in ((1, 1760), (2, 1568), (3, 2093)): lightOn(wt(25, 'One') + 0.45 * k, f, 0.18)
lightOn(wt(27, 'middle') + 0.85, 1047, 0.35)                                                                       # Gerald, back on
# Mister Pell's window
put(sfx, click(900), wt(30, 'dark') + 0.05, 0.5)
lightOn(wt(31, 'back') + 0.1, 1319, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
