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
TT = wt(31, 'Thump')
bed(0.3, S0(13) - 0.1, 116, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                                 # Tuesday morning: everybody hops
bed(S0(13), S0(18) - 0.2, 96, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.42, bass=False)                      # why? who made this up?
drone(S0(18), S0(25) - 0.1, (-24, -17, -12), 0.32); bed(S0(18) + 0.4, S0(25) - 0.2, 64, SNEAK, [0, None, None, None, 2, None, None, None], 0.3, bass=False)   # the big quiet hall
bed(S0(25), S0(28) - 0.2, 72, HERO, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)                       # hope
bed(S0(28), TT - 0.05, 128, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                                 # back outside, the square still hopping... stops dead on Thump
drone(TT + 1.0, S0(35) - 0.1, (-27, -20, -15), 0.3)                                                               # nobody says a word
bed(S0(35) + 0.2, S0(37) - 0.1, 88, HERO, [0, None, 2, None, 1, None, 2, None], 0.42, bass=False)                # Grandma, and the town that hopes now
bed(S0(37), DUR - 0.4, 84, SNEAK, [0, None, 2, None, 1, None, None, None], 0.36, bass=False)                     # rule number eight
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
# the grown-ups' hops, as seen
hops_along(S0(1), 0.6, 13, 0.3, 110, wt(1, 'Both') - 0.05); hops_along(wt(1, 'Both') - 0.3, 0.6, 9, 0.34, 100, S0(2))
hops_along(wt(2, 'Mom') - 0.2, 0.62, 12, 0.3, 120, S0(3))
beats([wt(3, 'Soft') + 0.25, wt(3, 'sweetie') + 0.2, wt(3, 'secret') + 0.15], 0.25, 120)
hops_along(S0(4) - 0.4, 0.6, 29, 0.3, 95, S0(5))
beats([S0(5) + 0.45, wt(5, 'little') + 0.1, wt(5, 'shaken') + 0.2], 0.3, 95)
hops_along(S0(6) - 0.1, 0.66, 6, 0.28, 115, wt(6, 'Pell') - 0.05); hops_along(wt(6, 'Pell') - 0.15, 0.6, 6, 0.34, 90, S0(7))
beats([wt(7, 'Every') + 0.12, wt(7, 'Single') + 0.12, wt(7, 'Tuesday') + 0.12], 0.5, 85)                           # angrily
hops_along(S0(8) + 0.3, 0.5, 16, 0.32, 100, S0(9))                                                                  # the mayor's sixteen steps
hops_along(wt(11, 'Mochi') - 0.2, 0.55, 5, 0.22, 170, S0(12))
beats([wt(12, 'Hop') + 0.12, wt(12, 'Hop', 1) + 0.12, wt(12, 'Hop', 2) + 0.12], 0.32, 170)
beats([S0(13) + 0.6, S0(13) + 1.5], 0.18, 170)
# the square's crowd patter (each grown-up's hopLine: lands where T / P + ph crosses k + LAND)
CROWD = [(0.62, 0.1), (0.66, 0.5), (0.6, 0.8), (0.64, 0.3), (0.6, 0.65), (0.68, 0.2), (0.62, 0.9), (0.64, 0.45)]
for a_, b_ in ((S0(9), S0(17)), (wt(27, 'whole'), S0(31))):
    for P, ph in CROWD:
        k = int(a_ / P + ph)
        while True:
            tt = (k + LAND - ph) * P; k += 1
            if tt < a_: continue
            if tt > b_: break
            land(tt, 0.07, 95 + 20 * ph)
hops_along(wt(17, 'mayor') - 1.0, 0.48, 14, 0.26, 100, S0(18))
put(sfx, sweep(1400, 2300, 1.1) * 0.5, wt(17, 'teakettle') + 0.05, 0.35)                                          # the teakettle
put(sfx, creak(0.7, 180), S0(18) + 0.1, 0.12)                                                                      # the big hall's door
put(sfx, chime(1047, 1.2), wt(19, 'Rules'), 0.25)
put(sfx, pop(700), wt(23, 'Hop'), 0.2)
put(sfx, chime(1568, 1.4), wt(25, 'tiny'), 0.4); put(sfx, chime(2093, 1.4), wt(25, 'E') + 0.05, 0.35)
put(sfx, chime(1319, 1.2), wt(26, 'Hope'), 0.3)
put(sfx, W, S0(28), 0.25)                                                                                          # out the doors
for k in range(1, 6): land(TT - k * 0.7, 0.28, 90)                                                                # everybody hops together...
put(sfx, thud(55, 0.6), TT, 1.0); put(sfx, thud(80, 0.4), TT + 0.01, 0.6)                                       # ...and lands. Thump.
put(sfx, pop(420), wt(33, 'knees') + 0.1, 0.3); put(sfx, pop(380), wt(33, 'knees') + 0.24, 0.25)                 # creaky knees
put(sfx, boing(300, 700, 0.25), wt(35, 'hop') + 0.25, 0.3)
put(sfx, chime(1760, 1.0), wt(36, 'elevator') + 0.4, 0.25)
put(sfx, thud(70, 0.5), EL(38) + 0.25, 0.5); put(sfx, pop(260), EL(38) + 0.3, 0.3)                              # the button
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
