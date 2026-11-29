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
SWS = lambda i, w, n=0: wt(i, w, n) - 0.05                                               # a shot cut on a word starts here
bed(0.3, S0(4) - 0.1, 80, SNEAK, [0, None, 2, None, 1, None, None, 3], 0.36, bass=False); drone(0.3, S0(4) - 0.1, (-27, -20), 0.35)   # the rule
bed(S0(4), S0(7) - 0.1, 96, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.4)                                                 # bedtime, the big step
drone(S0(7), S0(8) - 0.1, (-29, -22, -17), 0.5); bed(S0(7) + 0.3, S0(8) - 0.2, 64, SNEAK, [2, None, None, 1, None, None, 0, None], 0.24, bass=False)   # nobody knows where it goes
drone(S0(8), wt(12, 'creaked') - 0.1, (-31, -24, -19), 0.5); bed(S0(8) + 0.2, wt(12, 'down') - 0.2, 58, TENSE, [0, None, None, None, 2, None, None, None], 0.26, bass=False)   # the dark house
drone(wt(12, 'Not') - 0.1, S0(13) - 0.05, (-17, -10, -5), 0.45)                                                  # the door far away
drone(S0(13), S0(16) - 0.1, (-12, -5, 0, 4), 0.32); bed(S0(13) + 0.2, S0(16) - 0.2, 70, SOFT, [4, None, 2, None, 3, None, 1, None], 0.3, bass=False)   # long ago
bed(S0(16), S0(24) - 0.1, 76, WARM, [0, None, 2, 1, None, 2, None, 1], 0.32, bass=False)                          # cocoa with a girl
drone(S0(24), S0(26) - 0.1, (-27, -20, -15), 0.5)                                                                 # the window turns grey
bed(S0(26), S0(27) - 0.1, 132, HERO, [0, 1, 2, 1, 0, 2, 1, 3], 0.42)                                               # run!
drone(S0(27), S0(28) - 0.1, (-12, -5, 0), 0.3)
bed(S0(28), S0(30) - 0.1, 84, WARM, [0, None, 2, None, 1, None, 2, None], 0.34, bass=False)                         # the morning
drone(S0(30), DUR - 0.3, (-24, -17, -12, -8), 0.3); bed(S0(30) + 0.2, DUR - 0.4, 62, SOFT, [2, None, None, 1, None, 0, None, None], 0.28, bass=False)   # two marshmallows
put(music, note(NOTE(0), 2.5, 'pad'), EL(33) + 0.2, 0.5); put(music, note(NOTE(4), 2.5, 'pad'), EL(33) + 0.2, 0.4); put(music, note(NOTE(7), 2.5, 'pad'), EL(33) + 0.2, 0.4)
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
def crackle(dur):
    n = int(dur * SR); y = 0.05 * (rng.standard_normal(n) - np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same')); t = np.arange(n) / SR
    for k_ in range(int(dur * 7)): i = int(rng.random() * (n - 900)); y[i:i + 900] += rng.standard_normal(900) * np.exp(-np.arange(900) / 120) * (0.4 + 0.6 * rng.random())
    return y * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
def shimmer(dur=1.6):
    y = np.zeros(int(dur * SR))
    for k_, f in enumerate((1568, 1760, 2093, 2349, 2637, 3136)): z = chime(f, 0.9); i = int(k_ * 0.11 * SR); y[i:i + len(z)] += z[:len(y) - i] * 0.5
    return y
# stairs: steps up and down, the extra step growing out of the floor
for k_ in range(5): put(sfx, thud(110, 0.14), SWS(1, 'twelve', 1) + 0.2 + k_ * 0.22, 0.18)
for k_ in range(3): put(sfx, thud(110, 0.14), SWS(1, 'down') + 0.15 + k_ * 0.25, 0.18)
put(sfx, creak(1.1, 150) + 0 * 0, S0(2) - 0.06 + 0.5, 0.55); put(sfx, thud(55, 0.5), S0(2) - 0.06 + 0.5 + 1.0, 0.5)
put(sfx, thud(95, 0.2), SWS(4, 'big') + 0.8, 0.45)                                                       # Milo lands on step two
put(sfx, thud(105, 0.2), S0(106) - 0.06 + 1.3, 0.55)                                                     # Mochi lands, both feet
put(sfx, thud(90, 0.18), SWS(7, 'smiles') + 1.0, 0.35)                                                    # Grandma steps over it
for k_ in range(3): put(sfx, thud(90, 0.15), S0(9) + 0.6 + k_ * 0.9, 0.16)                               # socks on the stairs
for w_ in ('Ten', 'Eleven', 'Twelve'): put(sfx, thud(95, 0.16), wt(10, w_) - 0.02, 0.3)
put(sfx, thud(70, 0.3), wt(12, 'down') + 0.1, 0.5)                                                       # the foot comes down on it
put(sfx, creak(1.2, 210), wt(12, 'creaked') - 0.05, 0.95)                                                # it creaks: not like the others
put(sfx, creak(1.6, 120) * 0.7, wt(12, 'door') - 0.1, 0.5); put(sfx, whoosh(1.4, 200, 2600), wt(12, 'door') + 0.6, 0.45)
put(sfx, shimmer(1.8), S0(13) - 0.05, 0.5)                                                               # long ago
fs = S0(13); fe = EL(25) + 0.3; put(sfx, crackle(fe - fs), fs, 0.5)                                        # the wood stove, all through the old kitchen
for k_ in range(6): put(sfx, clink(1500 + 120 * (k_ % 3)), S0(15) - 0.06 + 0.6 + k_ * 0.55, 0.08)        # the spoon on the pot
for k_ in range(2): put(sfx, pop(520 - 60 * k_), SWS(22, 'like') + 0.5 + 0.45 * k_, 0.45)                 # plop, plop
for k_ in range(9): put(sfx, thud(120, 0.1), S0(26) + 0.15 + k_ * 0.2, 0.2)                               # running
put(sfx, whoosh(0.6, 300, 2500), SWS(26, 'biggest') + 0.1, 0.4); put(sfx, thud(95, 0.2), SWS(26, 'biggest') + 0.95, 0.5)
put(sfx, whoosh(0.5, 400, 1800), S0(27) + 0.1, 0.25)                                                      # back in bed
ts = SWS(29, 'slid'); put(sfx, whoosh(1.4, 150, 700) * 0.6, ts + 0.15, 0.5); put(sfx, clink(2200), ts + 1.55, 0.3)   # the mug slides over
put(sfx, chime(1047, 1.4), EL(33) + 0.25, 0.25)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
