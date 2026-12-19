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
bed(0.3, S0(5) - 0.1, 84, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                                  # the rule: an uneasy tiptoe tune
drone(S0(5), S0(6) - 0.1, (-27, -20, -15), 0.5)                                                                  # until last Friday
bed(S0(6), S0(7) - 0.1, 112, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.35, bass=False)                                  # Dash's game
bed(S0(7), S0(10) - 0.1, 132, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                              # the race home
drone(S0(10), S0(20) - 0.2, (-27, -22, -15), 0.55); bed(S0(12), S0(20) - 0.4, 58, TENSE, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # the stranger at the door
bed(S0(20), S0(22) - 0.2, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.38)                                             # trying everything
drone(S0(22), S0(25) - 0.1, (-24, -17, -12, -5), 0.45); bed(S0(23), S0(25) - 0.3, 66, HERO, [2, None, None, 3, None, 2, None, None], 0.3, bass=False)   # Mochi's knock
drone(S0(25), S0(27) - 0.05, (-29, -22, -17), 0.55)                                                              # grey sky; then nothing
drone(S0(28), S0(30) - 0.1, (-24, -17, -12), 0.4)
bed(S0(30), S0(34) - 0.2, 96, HERO, [0, None, 2, None, 4, None, 2, None], 0.42)                                  # sunrise
drone(S0(34), DUR - 0.3, (-27, -20, -16), 0.55); bed(S0(37), DUR - 0.6, 60, SNEAK, [0, None, None, 2, None, None, 1, None], 0.25, bass=False)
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
SH = lambda i, word=None, nth=0: (wt(i, word, nth) - 0.05) if word else (S0(i) - 0.06)      # a shot's start, as shots.js S() sets it
def glass(f=1500): n = int(0.1 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.02)
def ping(f=2600, dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.41 * t)) * np.exp(-t / 0.09)
def noise(dur, k=6): n = int(dur * SR); x = rng.standard_normal(n); return x - np.convolve(x, np.ones(k) / k, 'same')
def bleep(f, dur=0.09): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (dur - t) / 0.01)
def hum(f=50, dur=1.0): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
put(sfx, thud(60, 0.6), wt(0, 'forgets'), 0.5)                                               # the rule lands
put(sfx, tick(), wt(1, 'Bikes'), 0.35); put(sfx, tick(), wt(1, 'Bikes') + 0.09, 0.3)          # a bike bell
put(sfx, whoosh(0.5, 400, 2600), wt(1, 'Scooters') - 0.1, 0.4); steps(wt(1, 'Kids'), EL(1), 0.3, 0.18)
put(sfx, sweep(600, 90, 0.9), wt(2, 'last'), 0.35)                                           # the last light goes
for w_ in ('name', 'face', 'room'): put(sfx, whoosh(0.7, 200, 1200), wt(2, w_), 0.35)        # erased, one by one
put(sfx, thud(55, 0.6), wt(3, 'nobody', 1), 0.45); put(sfx, thud(55, 0.6), wt(4, 'Nobody', 1), 0.4)
for k_, f_ in enumerate((660, 880, 990, 1320)): put(sfx, bleep(f_), wt(6, 'level') + k_ * 0.11, 0.35)   # the game
put(sfx, bleep(330, 0.25), wt(6, 'looked'), 0.3)
put(sfx, W, SH(7) + 0.3, 0.3)
for tt in np.arange(S0(8), wt(8, 'snapped'), 0.09): put(sfx, tick(), tt, 0.08)               # the bike's freewheel
ts = wt(8, 'snapped'); put(sfx, ping(2900, 0.6), ts, 0.7); put(sfx, tick(), ts, 1.0); put(sfx, thud(120, 0.25), ts + 0.05, 0.5)   # the chain snaps
for k_ in range(6): put(sfx, tick(), ts + 0.15 + k_ * 0.05, 0.25 * (1 - k_ / 6))             # chain rattles off
steps(S0(9), EL(9), 0.3, 0.3, 90)                                                            # running
steps(SH(10), SH(10) + 0.7, 0.35, 0.25, 90); put(sfx, thud(85, 0.3), SH(10) + 0.7, 0.6)     # the foot on the first step
to = wt(10, 'out'); put(sfx, buzz(0.08), to - 0.35, 0.5); put(sfx, buzz(0.07), to - 0.15, 0.5); put(sfx, sweep(420, 50, 0.8), to - 0.05, 0.6); put(sfx, tick(), to, 0.7)   # the porch light dies
for k_ in (0.25, 0.55, 0.85): put(sfx, knockw(230) + thud(80, 0.14), SH(11) + k_ + 0.07, 0.9)   # Milo knocks
put(sfx, creak(0.8, 300), SH(11, 'Mom') + 0.1, 0.45)                                        # the door opens
put(sfx, creak(0.5, 260), SH(19) + 0.0, 0.35); put(sfx, thud(70, 0.5), SH(19) + 0.5, 0.9)  # the door closes
tl = wt(19, 'clicked'); put(sfx, tick(), tl - 0.05, 1.0); put(sfx, ping(1800, 0.25), tl, 0.4); put(sfx, thud(150, 0.12), tl + 0.02, 0.4)   # the lock
th = SH(20, 'hummed')
for k_, n_ in enumerate((0, 4, 7, 4, 9, 7, 4, 0)): put(sfx, note(NOTE(n_ - 12), 0.42, 'pad', 0.35), th + 0.1 + k_ * 0.38)   # the pancake song, muffled
tr = SH(20, 'She'); put(sfx, tick(), tr + 0.3, 0.6)
rn = noise(max(0.5, EL(20) + 0.25 - tr - 0.3), 3) * 0.25
for k_ in range(int((EL(20) + 0.2 - tr - 0.4) / 0.14)): put(sfx, bleep(NOTE([0, 4, 7, 12, 7, 4][k_ % 6] + 12), 0.12) * 0.6, tr + 0.4 + k_ * 0.14, 0.4)   # the radio, turned up
put(sfx, rn * np.minimum(1, np.arange(len(rn)) / (0.6 * SR)), tr + 0.3, 0.5)
tc = SH(21)
for k_ in range(int((SH(21, 'whole') - tc) / 0.32)): put(sfx, noise(0.2, 2) * np.hanning(int(0.2 * SR)), tc + 0.2 + k_ * 0.32, 0.35)   # chalk
put(sfx, whoosh(0.8, 300, 1800), SH(21, 'Mom') + 0.2, 0.55)                                 # the curtains
ss = SH(22, 'sat')
for k_ in range(int((EL(22) + 0.3 - ss) / 1.1)): put(sfx, creak(0.5, 360 + 40 * (k_ % 2)), ss + 0.2 + k_ * 1.1, 0.25)   # the swing
put(sfx, noise(EL(22) - S0(22) + 0.4, 40) * 3, S0(22), 0.15)                                # night wind
for k_ in (0.15, 0.4): put(sfx, knockw(200), SH(23, 'So') + k_ + 0.07, 0.6)
for tt in (wt(24, 'One'), wt(24, 'two'), wt(24, 'two') + 0.2, wt(24, 'one', 1)): put(sfx, knockw(200), tt + 0.065, 0.7)   # the secret knock
steps(SH(25, 'crept'), EL(25), 0.5, 0.12, 110)
for tt in (wt(26, 'One'), wt(26, 'Two'), wt(26, 'Two') + 0.2, wt(26, 'One', 1)): put(sfx, glass(1400), tt + 0.065, 0.9)   # on Mochi's window
tk = wt(28, 'knocked')
for k_ in (0, 0.26, 0.42, 0.7): put(sfx, glass(1900), tk + k_ + 0.07, 0.55)                 # a tiny fist knocks back
put(sfx, chime(1568, 1.4), S0(29), 0.35)
put(sfx, sweep(110, 660, 1.6), S0(30), 0.3)                                                  # sunrise
tp = SH(30, 'porch') + 0.25; put(sfx, buzz(0.08), tp, 0.5); put(sfx, buzz(0.07), tp + 0.2, 0.5); put(sfx, tick(), tp + 0.27, 0.6)   # the porch light flicks on
steps(SH(30, 'And') + 0.1, EL(30) + 0.3, 0.2, 0.2, 140)                                     # slippers, running
put(sfx, whoosh(0.6, 300, 2000), wt(32, 'left') - 0.2, 0.45)
put(sfx, chime(1047, 1.0), wt(33, 'Mine'), 0.45)
put(sfx, thud(50, 0.8), wt(34, 'grey') - 0.1, 0.5); put(sfx, chime(392, 2.0), wt(34, 'grey'), 0.25)
put(sfx, hum(55, EL(37) - S0(37) + 1.0), S0(37), 0.12)                                       # the porch light's hum
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
