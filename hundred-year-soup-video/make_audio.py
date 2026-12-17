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
SWEET = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; SAD = [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-3, 0, 4]]
bed(0.3, S0(8) - 0.1, 108, HAPPY, [0, None, 2, 1, None, 2, 4, None], 0.42)                                    # the town, the pot, the cook
bed(S0(8), S0(14) - 0.1, 96, HERO, [0, None, 2, None, 1, None, 2, None], 0.36)                                 # Dash puts down his spoon
bed(S0(14), S0(19) - 0.1, 124, HAPPY, [0, 2, 1, 2, 0, 3, 2, 1], 0.42)                                          # Monday to Wednesday, the chanting
bed(S0(19), S0(25) - 0.1, 84, SWEET, [0, None, 2, None, 4, None, 2, None], 0.32, bass=False)                  # Pell, the rings, Grandma
drone(S0(25), S0(29) - 0.1, (-27, -20, -15), 0.4)                                                               # clonk, nobody breathed
bed(S0(29), S0(32) - 0.1, 88, HERO, [0, None, 1, None, 2, None, 4, None], 0.34)                                # the very last spoonful, the note
drone(S0(32), S0(34) - 0.1, (-24, -17, -12), 0.3)
bed(S0(34) + 0.2, S0(37) - 0.1, 72, SAD, [0, None, None, 2, None, 1, None, None], 0.28, bass=False)            # the long look, the weekend of scrubbing
bed(S0(37), TL['duration'] - 0.2, 96, SWEET, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)         # the brand new soup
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
def crunch(dur=0.22): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); g = (rng.random(n) < 0.08) * 1.0; y = np.convolve(x * (0.3 + g), np.ones(3) / 3, 'same'); return y * np.exp(-t / 0.07) * np.minimum(1, t / 0.004)
def ring(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; tr = (np.sin(2 * np.pi * 20 * t) > 0); return (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1420 * t)) * tr * 0.4 * np.minimum(1, (dur - t) / 0.05)
def bell(): return chime(1760, 1.2) + 0.6 * chime(2350, 1.2)
def clink(): n = int(0.25 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2600 * t) + 0.5 * np.sin(2 * np.pi * 3900 * t)) * np.exp(-t / 0.05)
def birds(dur):
    n = int(dur * SR); out = np.zeros(n); m = int(0.12 * SR)
    for k in range(int(dur * 2)):
        i = int(rng.random() * (n - SR // 4)); out[i:i + m] += sweep(2600 + rng.random() * 900, 3600 + rng.random() * 800, 0.12)[:m] * 0.4
    return out
EW = lambda i, w, nth=0: wt(i, w, nth)
SH = lambda i, w=None, nth=0: (wt(i, w, nth) - 0.05) if w else (LN[i]['start'] - 0.06)        # when a shot starts (as shots.js cuts it)
def plop(f=180, dur=0.3): n = int(dur * SR); t = np.arange(n) / SR; ff = f * (1 + 2.5 * np.exp(-t / 0.04)); ph = 2 * np.pi * np.cumsum(ff) / SR; return np.sin(ph) * np.exp(-t / 0.08) * np.minimum(1, t / 0.003)
def pour(dur): n = int(dur * SR); x = rng.standard_normal(n); y = np.convolve(x, np.ones(6) / 6, 'same') - np.convolve(x, np.ones(40) / 40, 'same'); t = np.arange(n) / SR; return y * np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.2) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t))
def bubbles(dur, rate=5):
    n = int(dur * SR); out = np.zeros(n)
    for k_ in range(int(dur * rate)):
        i = int(rng.random() * max(1, n - SR // 3)); b_ = plop(140 + rng.random() * 160, 0.18); out[i:i + len(b_)] += b_[:n - i] * (0.3 + 0.4 * rng.random())
    return out
def slurp(dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(4) / 4, 'same'); f = 0.5 + 0.5 * np.sin(np.pi * t / dur); return y * f * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t)) * 0.8
def clonk(): n = int(1.2 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 196 * t) + 0.7 * np.sin(2 * np.pi * 523 * t) + 0.4 * np.sin(2 * np.pi * 1187 * t)) * np.exp(-t / 0.35)
def scrape(dur): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(2) / 2, 'same'); return y * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.6 * t))) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1)
def squeak(): n = int(0.18 * SR); t = np.arange(n) / SR; f = 1500 + 600 * np.sin(np.pi * t / 0.18); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(np.pi * t / 0.18) * 0.6
def clap(): n = int(0.09 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * np.exp(-t / 0.018)
def eats(t0, t1, rate, ph0=0.0, vol=0.35):                                                    # a slurp each time the spoon reaches the mouth (eatAt: u = t * rate, mouth at u = 0.45)
    k_ = 0
    while True:
        tt = t0 + (0.45 + k_ - ph0) / rate
        if tt > t1: break
        if tt > t0: put(sfx, slurp(0.3), tt, vol)
        k_ += 1
# 0 the town, then the pot bubbling while the cook stirs
steps(SH(0) + 0.2, SH(0, 'soup') - 0.1, 0.42, 0.12, 110)
for (a_, b_) in [(SH(0, 'soup'), SH(2, 'bucket')), (SH(6), SH(7, 'nobody') + 3.0)]: put(sfx, bubbles(b_ - a_, 4), a_, 0.22)
put(sfx, pour(SH(2, 'carrots') - (SH(1, 'every') + 0.75)), SH(1, 'every') + 0.75, 0.35)      # the bucket of water
for d_ in (0.55, 0.77, 0.97): put(sfx, plop(220), SH(2, 'carrots') + d_, 0.55)                # carrots
put(sfx, plop(110, 0.45), SH(2, 'onion') + 0.6, 0.9); put(sfx, rustle(0.4), SH(2, 'onion') + 0.62, 0.25)   # the whole onion
for k_ in range(4): put(sfx, clink(), SH(3) + 0.5 + k_ * 0.9, 0.12)                           # spoons in the lunchroom
put(sfx, clink(), SH(8) + 1.4, 0.45)                                                           # Dash puts down his spoon
put(sfx, whoosh(0.4, 300, 1500), SH(9) + 0.05, 0.2)
put(sfx, bubbles(2.5, 3), SH(10), 0.2)
put(sfx, thud(90, 0.25), SH(13, 'gave') + 0.2, 0.3)
eats(SH(14), SH(14, 'tuesday'), 0.9); eats(SH(14, 'tuesday'), SH(15), 1.0)                     # Monday, Tuesday
eats(SH(15), SH(15, 'stack'), 1.2); eats(SH(15, 'stack'), SH(17), 1.2, vol=0.25)
for k_ in range(6): put(sfx, clink(), SH(15, 'stack') + 0.2 + k_ * 0.12, 0.18)                # the tower of bowls
for tt in np.arange(SH(17, 'chanting'), SH(19), 0.35): put(sfx, clap(), tt, 0.35)            # the whole lunchroom clapping
steps(SH(19) + 0.2, SH(19) + 1.4, 0.45, 0.12, 105)
put(sfx, sweep(300, 120, SH(21) - SH(20, 'watched')), SH(20, 'watched'), 0.12)               # the soup goes down
put(sfx, chime(1320, 0.6), EW(22, 'pointed') + 0.1, 0.18)
put(sfx, whoosh(0.5, 200, 900), SH(25) + 0.1, 0.25); put(sfx, clonk(), EW(25, 'clonk') - 0.05, 0.9); put(sfx, thud(70, 0.3), EW(25, 'clonk') - 0.05, 0.5)   # the ladle hits the bottom
put(sfx, scrape(SH(29, 'ate') - SH(29, 'scraped') - 0.1), SH(29, 'scraped') + 0.05, 0.3)       # scraping the very last spoonful
put(sfx, slurp(0.5), SH(29, 'ate') + 0.467 * (SH(30) - SH(29, 'ate') - 0.2) - 0.1, 0.35)
put(sfx, whoosh(0.7, 200, 1000), SH(30) + 0.3, 0.25); put(sfx, plop(300, 0.2), SH(30) + 1.2, 0.2)
put(sfx, rustle(0.8), SH(32) + 0.1, 0.4)                                                         # Dash peels the note off and opens it
put(sfx, rustle(0.4), SH(33), 0.25)
put(sfx, rustle(0.5), SH(35) + 0.2, 0.3)
for tt in np.arange(SH(36) + 0.2, SH(36, 'monday') - 0.2, 0.35): put(sfx, squeak(), tt, 0.25)   # scrubbing all weekend
put(sfx, chime(2637, 1.2), SH(36, 'monday') + 0.2, 0.4); put(sfx, chime(3520, 1.0), SH(36, 'monday') + 0.5, 0.3)   # shiny
put(sfx, bubbles(SH(37, 'grandma') - SH(37), 4), SH(37), 0.2)
put(sfx, slurp(0.4), SH(37, 'grandma') + 0.522 * (SH(38) - SH(37, 'grandma')) - 0.1, 0.3)
put(sfx, pop(700), EL(38) + 0.25, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
