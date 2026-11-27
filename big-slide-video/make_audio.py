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
bed(0.3, S0(4) - 0.1, 92, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                                # the big slide
drone(S0(4), S0(6) - 0.1, (-24, -17, -12), 0.5); bed(S0(4) + 0.2, S0(6) - 0.3, 62, HERO, [2, None, None, 1, None, 0, None, None], 0.3, bass=False)   # Pell, long ago
bed(S0(6), S0(10) - 0.1, 100, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.42)                                  # theories
bed(S0(10), S0(12) - 0.1, 96, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                              # the dare
bed(S0(12), S0(15) - 0.1, 88, HERO, [0, 1, 2, 1, 0, 2, 3, 2], 0.42)                                               # the climb
drone(S0(15), S0(16) - 0.1, (-24, -17, -12, -5), 0.45)
bed(S0(16), S0(18) - 0.1, 72, HAPPY, [0, None, 2, None, None, None, None, None], 0.3, bass=False)                 # waiting
bed(S0(18), S0(20) - 0.1, 66, HAPPY, [0, None, 2, None, 4, None, None, None], 0.28, bass=False)                   # all afternoon
drone(S0(20), S0(29) - 0.1, (-27, -20, -15), 0.5); bed(S0(20) + 0.3, S0(24) - 0.3, 58, TENSE, [0, None, None, None, 2, None, None, None], 0.25, bass=False)   # night
bed(S0(24), S0(26) - 0.2, 60, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.22, bass=False)                      # Grandma, calm
bed(S0(27), S0(29) - 0.2, 56, TENSE, [2, None, None, 1, None, 0, None, None], 0.22, bass=False)
drone(S0(29), wt(31, 'shot') - 0.05, (-29, -22, -17, -10), 0.6); bed(S0(29) + 0.2, wt(31, 'shot') - 0.2, 112, TENSE, [0, 0, 1, 1, 2, 2, 3, 3], 0.32)   # the rumble
bed(wt(31, 'shot'), S0(131) - 0.1, 132, HAPPY, [0, 2, 4, 2, 0, 2, 5, 4], 0.5)                                       # out he comes
bed(S0(131), DUR - 0.4, 92, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.38, bass=False)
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
def chirp(): return sweep(2600, 3600, 0.09)
def clank(): n = int(0.12 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1180 * t) + 0.7 * np.sin(2 * np.pi * 1730 * t) + 0.4 * np.sin(2 * np.pi * 2650 * t)) * np.exp(-t / 0.03)
def longwhoosh(dur, lo=200, hi=1600): n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; k = 40; y = np.convolve(x, np.ones(k) / k, 'same') * 5; return y * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / (dur * 0.6))
def rumble(dur): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 300; y = np.convolve(x, np.ones(k) / k, 'same') * 16 + 0.4 * np.sin(2 * np.pi * 38 * t); return y * np.minimum(1, t / dur) ** 1.5
put(sfx, pop(900), wt(12, 'stepped') + 0.25, 0.35)                                                     # the hop over the rope
for tt in np.arange(wt(12, 'climb'), EL(13), 0.42): put(sfx, clank(), tt, 0.1 if tt < S0(13) + 2 else 0.05)   # hands on the rungs
for k_ in range(4): put(sfx, chirp(), wt(13, 'bird') + k_ * 0.13, 0.4)                                  # the surprised bird
put(sfx, longwhoosh(1.6), wt(15, 'Whoosh') - 0.1, 0.6)                                                  # Dash goes
put(sfx, longwhoosh(EL(115) - S0(115) - 1.0, 150, 900), S0(115), 0.35)                                 # on and on, fading
put(sfx, cricket(S0(29) - S0(20) - 0.3), S0(20), 0.12)                                                 # night
for k_ in (0, 0.5, 1.1): put(sfx, tick(), wt(21, 'flashlights') + k_, 0.25)                             # flashlights click on
for tt in np.arange(wt(24, 'knitting'), EL(25), 0.3): put(sfx, tick(), tt, 0.05)                        # needles
put(sfx, rumble(wt(31, 'shot') - wt(29, 'rumble') + 0.1), wt(29, 'rumble'), 0.8)                       # the slide rumbles
put(sfx, W, wt(31, 'shot') - 0.05, 0.6); put(sfx, longwhoosh(1.2, 400, 3000), wt(31, 'sailed'), 0.5)
put(sfx, thud(70, 0.4), wt(31, 'landed') + 0.1, 0.7); put(sfx, rustle(0.6), wt(31, 'landed') + 0.12, 0.5)   # into the sand
put(sfx, chime(1047, 1.2), wt(32, 'crumbs'), 0.25)
put(sfx, chime(1319, 1.6), wt(34, 'halfway'), 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
