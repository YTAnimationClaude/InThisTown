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
SPOOK = [[-3, 0, 4], [-5, -2, 2], [-4, -1, 3], [-3, 0, 4]]; WONDER = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
EL = lambda i: LN[i]['end']
bed(0.3, S0(6) - 0.1, 92, SPOOK, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                                  # the rule: a tiptoe Halloween tune
bed(S0(6), S0(9) - 0.1, 76, SPOOK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)                        # nobody has ever watched
bed(S0(9), S0(12) - 0.2, 96, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                              # the plan
drone(S0(12), S0(15) - 0.1, (-27, -20, -15), 0.45)                                                                # waiting
drone(S0(15), S0(17) - 0.1, (-29, -22, -16), 0.6); bed(S0(16), S0(17) - 0.2, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)   # midnight
bed(S0(17), S0(25) - 0.2, 84, WONDER, [0, None, 2, None, 4, None, 2, None], 0.42)                                # it carves us
drone(S0(25), S0(30) - 0.1, (-30, -23, -18, -11), 0.6); bed(S0(26), S0(30) - 0.3, 58, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)   # three in the morning
bed(S0(30), S0(32) - 0.2, 70, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)                     # morning
bed(S0(32), S0(36) - 0.2, 100, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)                                            # the van
bed(S0(36), DUR - 0.2, 104, HAPPY, [0, 2, 4, 2, 0, 2, 4, 5], 0.5)                                                 # Theo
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
def scrape(dur=0.5, f0=1800): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / dur) ** 1.5 * 0.7
def snore(dur=1.2): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 220; y = np.convolve(x, np.ones(k) / k, 'same') * 18; return y * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))
def rumble(dur): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 300; y = np.convolve(x, np.ones(k) / k, 'same') * 16 + 0.4 * np.sin(2 * np.pi * 42 * t); return y * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.5)
def rattle(dur=0.8): n = int(dur * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * 31 * t)) * 0.5 + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.35) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * 0.6
def bong(f=196, dur=1.6): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t / 0.5)
# the town
put(sfx, scrape(0.6), wt(0, 'faces') + 0.05, 0.5); put(sfx, chime(1047, 1.0), wt(0, 'faces') + 0.55, 0.35)
put(sfx, tick(), wt(1, 'bed') + 0.08, 0.6); put(sfx, tick(), wt(1, 'bed') + 0.42, 0.5)                                # lights out
put(sfx, chime(1568, 0.9), wt(1, 'morning'), 0.3)
put(sfx, pop(1000), wt(3, 'mustache'), 0.35); put(sfx, pop(1200), wt(3, 'glasses'), 0.35); put(sfx, pop(700), wt(4, 'teeth'), 0.45)
put(sfx, whoosh(0.7, 300, 1600), wt(6, 'Grown-ups') + 0.15, 0.45)                                                   # curtains
# the night watch
for i_, w_ in ((12, 'ten'), (13, 'eleven'), (15, 'midnight'), (25, 'three')): put(sfx, bong(), wt(i_, w_) - 0.1, 0.55)
for tt in np.arange(S0(12), S0(13), 0.5): put(sfx, tick(), tt, 0.18)
for tt in np.arange(S0(14) - 0.6, EL(14) + 0.4, 1.6): put(sfx, snore(1.1), tt, 0.35)                               # Zara snoring
put(sfx, rattle(0.9), wt(15, 'shivered'), 0.6)
put(sfx, scrape(0.5, 900), wt(16, 'peeled'), 0.55); put(sfx, thud(150, 0.15), wt(16, 'peeled') + 1.05, 0.35)          # the peel drops on the shelf
for w_, n_ in (('Two', 0), ('grin', 0)): put(sfx, scrape(0.55), wt(17, w_, n_) + 0.05, 0.45)
put(sfx, chime(1319, 0.8), wt(18, "That's"), 0.3)
put(sfx, sweep(900, 200, 1.2), wt(19, 'smoothed'), 0.4)
for w_ in ('Kind', 'worried', 'Mom'): put(sfx, scrape(0.4), wt(20, w_) + 0.05, 0.4)
for w_ in ('crooked', 'nose'): put(sfx, scrape(0.4), wt(21, w_) + 0.05, 0.4)
for w_ in ('One', 'face', 'like'): put(sfx, pop(900), wt(23, w_), 0.3)
put(sfx, sweep(700, 120, 0.8), wt(25, 'carved') - 0.2, 0.4); put(sfx, scrape(0.5), wt(25, 'one'), 0.45)
for w_ in ('Freckles', 'eyebrow', 'grin'): put(sfx, scrape(0.45, 1200), wt(26, w_) + 0.05, 0.45)
# the morning: the van
t0 = S0(32); t1 = wt(32, 'stopped') + 0.3; put(sfx, rumble(t1 - t0 + 1.2), t0, 0.7); put(sfx, whoosh(0.5, 2000, 5000), t1, 0.3)
put(sfx, rattle(0.8), S0(33) + 0.05, 0.6); put(sfx, thud(90, 0.3), S0(33) + 0.75, 0.35)                           # the back rolls up
put(sfx, thud(80, 0.3), wt(34, 'hopped') + 0.75, 0.6)                                                              # he lands
put(sfx, chime(1568, 0.9), wt(35, 'waved'), 0.35)
put(sfx, chime(1047, 1.2), DUR - 1.3, 0.35); put(sfx, chime(1568, 1.2), DUR - 1.1, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
