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
bed(0.3, S0(4) - 0.1, 84, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                                   # the rule: a tiptoe tune
drone(S0(4), S0(6) - 0.1, (-27, -20, -15), 0.45); bed(S0(4), S0(6) - 0.2, 70, SNEAK, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)
bed(S0(6), S0(8) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)                                               # the fort, forgetting the time
drone(S0(8), S0(109) - 0.1, (-29, -22, -17), 0.5)
bed(S0(109), S0(10) - 0.1, 112, HAPPY, [0, 2, 4, 2, None, 2, 4, None], 0.3, bass=False)                           # Mochi's art project
drone(S0(10), S0(13) - 0.1, (-30, -23, -18), 0.65)                                                                # it steps out
bed(S0(13), S0(14) - 0.1, 128, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)
drone(S0(14), S0(16) - 0.1, (-29, -22), 0.5)                                                                     # counting
bed(S0(16), S0(19) - 0.1, 136, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                              # run
drone(S0(19), S0(21) - 0.1, (-29, -22), 0.5)
bed(S0(21), S0(23) - 0.1, 140, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)
drone(S0(23), S0(31) - 0.1, (-31, -24, -19), 0.6); bed(S0(24), S0(27) - 0.2, 66, TENSE, [0, None, None, None, 1, None, None, None], 0.28, bass=False)
drone(S0(31), DUR - 0.2, (-27, -20, -15, -8), 0.45); bed(S0(31) + 0.3, DUR - 0.6, 58, DREAM, [0, None, None, 2, None, 3, None, None], 0.3, bass=False)   # the slow walk away, Grandma, the grain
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
def spillfx(t0, dur, n, lo, hi, vol):                                                                            # a handful of small things hitting the road
    for _ in range(n): put(sfx, pop(rng.uniform(lo, hi)) * rng.uniform(0.4, 1.0), t0 + dur * rng.random() ** 1.6, vol)
def crack(): n = int(0.25 * SR); t = np.arange(n) / SR; return rng.standard_normal(n) * np.exp(-t / 0.012) + 0.6 * thud(180, 0.25)[:n]
def rip(dur=0.45): return whoosh(dur, 2500, 7000) * (1 + 0.6 * np.sign(np.sin(np.linspace(0, 90, int(dur * SR)))))
def counts(i, vol=0.35):
    for w in LN[i]['words']: put(sfx, tick(), w['s'] - 0.04, vol)
steps(S0(2), EL(3), 0.95, 0.22, 55)                                                                              # it never runs
spillfx(wt(4, 'drop') + 0.25, 0.7, 60, 2500, 4500, 0.08); put(sfx, thud(60, 0.4), wt(4, 'stop'), 0.4)
put(sfx, tick(), wt(4, 'count'), 0.3); put(sfx, tick(), wt(4, 'every'), 0.3); put(sfx, tick(), wt(4, 'single'), 0.3)
put(sfx, crack(), wt(10, 'snapped') - 0.05, 0.7)
steps(S0(11), wt(11, 'looked'), 0.9, 0.3, 55)
put(sfx, whoosh(0.4, 400, 2500), wt(13, 'threw'), 0.35); spillfx(wt(13, 'threw') + 0.55, 0.9, 42, 1200, 2600, 0.12)   # forty-two marbles
put(sfx, thud(55, 0.5), wt(14, 'stopped'), 0.45); counts(15)
steps(S0(16), EL(16) + 0.1, 0.17, 0.18, 120); steps(S0(116), EL(116), 0.17, 0.16, 120); steps(S0(17), wt(17, 'bakery') + 0.3, 0.17, 0.16, 120)
put(sfx, whoosh(0.5, 300, 2000), wt(19, 'threw') + 0.1, 0.35); put(sfx, chime(2093, 0.4), wt(19, 'threw') + 0.75, 0.2); spillfx(wt(19, 'threw') + 0.78, 1.0, 160, 4000, 7000, 0.05)
counts(20, 0.3)
steps(S0(21), wt(21, 'found') - 0.2, 0.17, 0.16, 120)
put(sfx, whoosh(0.35, 800, 4000), S0(22) + 0.1, 0.3); spillfx(S0(22) + 0.4, 0.8, 70, 5000, 8000, 0.06)              # sequins
put(sfx, thud(50, 0.7), wt(23, 'getting'), 0.5); steps(wt(23, 'up') + 0.3, EL(23) + 0.3, 0.9, 0.25, 55)
put(sfx, rip(), wt(25, 'ripped'), 0.45); put(sfx, whoosh(0.5, 300, 1800), wt(25, 'threw') + 0.1, 0.3)
put(sfx, whoosh(0.3, 1500, 4000), wt(26, 'picked'), 0.2)
put(sfx, thud(45, 0.9), wt(26, 'stopped'), 0.55)
put(sfx, bong(98, 3.0), wt(30, 'twelve'), 0.45)
put(sfx, whoosh(0.4, 1200, 3500), wt(31, 'folded') + 0.1, 0.2); steps(wt(31, 'walked'), EL(31), 1.0, 0.2, 55)
put(sfx, chime(1568, 1.4), wt(36, 'one', 1), 0.15); put(sfx, chime(1318, 2.0), wt(37, 'gone'), 0.18)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
