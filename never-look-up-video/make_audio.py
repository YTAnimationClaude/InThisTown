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
EERIE = [[-3, 0, 4], [-4, -1, 3], [-3, 0, 4], [-6, -3, 1]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]
LULL = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
drone(0.2, S0(6) - 0.1, (-27, -20, -15), 0.35); bed(0.4, S0(6) - 0.2, 76, EERIE, [0, None, 2, None, 1, None, None, None], 0.35, bass=False)      # the town with its eyes down
bed(S0(6), S0(8) - 0.1, 88, LULL, [0, None, 2, None, 1, None, 2, None], 0.35)                                                                   # a telescope!
drone(S0(8), S0(9) - 0.1, (-27, -22, -15), 0.45)                                                                                                # absolutely not
bed(S0(9), S0(14) - 0.1, 92, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.33, bass=False)                                                     # up the hill
drone(S0(14), S0(17), (-24, -17, -12, -5), 0.45)                                                                                                # looking up
drone(S0(17), S0(23) - 0.1, (-27, -21, -15, -10), 0.55); bed(S0(19), S0(23) - 0.2, 70, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)   # the face, turning
drone(S0(23), S0(28) - 0.1, (-29, -22, -17), 0.5)                                                                                               # look down
bed(S0(28), S0(32) - 0.1, 66, TENSE, [0, None, None, 2, None, None, 1, None], 0.3, bass=False); drone(S0(28), S0(32) - 0.1, (-27, -20), 0.3)    # the walk home
bed(S0(32), S0(33) - 0.1, 96, LULL, [0, 2, 1, 2, 0, 1, 3, 1], 0.35)                                                                             # a microscope
drone(S0(33), DUR - 0.2, (-27, -20, -15, -8), 0.45); bed(S0(34), DUR - 0.6, 64, EERIE, [0, None, None, 2, None, None, 1, None], 0.3, bass=False)   # the new star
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
def creaks(t0, t1, every=0.9, vol=0.3, f=480):
    for tt in np.arange(t0, t1, every): put(sfx, creak(0.32, f + 40 * np.sin(tt)), tt, vol)
def crickets(t0, t1, vol=0.12):
    for tt in np.arange(t0, t1, 0.37): put(sfx, tick() * 0.6, tt + 0.05 * np.sin(tt * 7), vol); put(sfx, tick() * 0.5, tt + 0.07, vol * 0.7)
def heart(t0, t1, every=0.95, vol=0.5):
    for tt in np.arange(t0, t1, every): put(sfx, thud(55, 0.22), tt, vol); put(sfx, thud(50, 0.2), tt + 0.22, vol * 0.7)
steps(S0(0) + 0.2, EL(1), 0.6, 0.16)                                                                     # townspeople on the sidewalk
steps(S0(3), EL(4), 0.55, 0.18)                                                                          # the mailman's route
put(sfx, whoosh(0.7, 400, 2500), wt(8, 'closed') - 0.05, 0.5)                                             # the curtains
steps(S0(9), S0(12), 0.5, 0.14, 120); crickets(S0(9), S0(14))                                            # up the hill, crickets
put(sfx, tick(), wt(12, 'set'), 0.7); put(sfx, tick(), wt(12, 'set') + 0.3, 0.6); put(sfx, knockw(320), wt(12, 'telescope') + 0.1, 0.4)
for k_ in range(5): put(sfx, tick(), wt(12, 'shaking') + k_ * 0.09, 0.35)                                 # shaking hands rattle the tripod
put(sfx, sweep(400, 1400, 1.4), wt(14, 'up') - 0.1, 0.35); put(sfx, chime(1568, 1.4), wt(14, 'up') + 0.2, 0.35)
for k_, f_ in enumerate((2093, 2637, 1760, 2349)): put(sfx, chime(f_, 0.7), S0(15) + 0.6 + k_ * 1.3, 0.12)   # stars
put(sfx, sweep(900, 200, 1.8), wt(17, 'face') - 0.1, 0.5); put(sfx, chime(523, 2.0), wt(17, 'face'), 0.3)  # it was a face
put(sfx, sweep(300, 900, 1.0), wt(121, 'brighter'), 0.3); put(sfx, sweep(400, 1300, 1.1), wt(121, 'brighter', 1), 0.4)
steps(S0(23) + 0.2, EL(23), 0.6, 0.2, 80)                                                                # Grandma behind them
put(sfx, thud(90, 0.3), wt(25, 'fell'), 0.6)
heart(wt(26, 'waited'), EL(126))                                                                         # waiting, eyes down
put(sfx, whoosh(1.6, 200, 900), wt(27, 'slid') - 0.2, 0.5)
steps(S0(28), EL(31), 0.6, 0.15, 110); crickets(S0(28), S0(32), 0.08)                                    # the walk home
put(sfx, chime(2637, 1.6), wt(35, 'star') + 0.1, 0.35); put(sfx, chime(1319, 2.0), wt(35, 'roof') + 0.1, 0.25)
put(sfx, sweep(260, 90, 2.6), wt(37, 'look') , 0.45)                                                      # the last line
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
