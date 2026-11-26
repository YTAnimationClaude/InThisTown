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
EL = lambda i: LN[i]['end']
# --- music: a curious tiptoe tune for the countdown, a bouncy bit for the math, a hush for the night, a slow warm swell for the comet, a music box at the end ---
bed(0.3, S0(3) - 0.1, 92, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                   # every clock is counting down
bed(S0(3), S0(12) - 0.1, 96, SNEAK, [0, None, 2, 1, 0, None, 3, 1], 0.42)                         # nobody says to what
bed(S0(12), S0(18) - 0.2, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                             # the math, the snacks
drone(S0(18), S0(22) - 0.1, (-27, -20, -15), 0.45); bed(S0(19), S0(22) - 0.3, 70, SNEAK, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # up the hill, nobody talks
drone(S0(22), S0(26) - 0.05, (-29, -22, -17, -10), 0.55)                                            # ten seconds
drone(S0(26) + 0.1, S0(32) - 0.2, (-24, -17, -12, -5), 0.55); bed(S0(26) + 0.9, S0(32) - 0.6, 60, HERO, [2, None, None, 3, None, 2, None, None], 0.3, bass=False)   # the comet
bed(S0(32), DUR - 0.4, 84, HAPPY, [4, None, 2, None, 3, None, 1, None], 0.35, bass=False)          # the next morning: a music box
# --- sound effects ---
def whoosh(dur=0.35, lo=500, hi=4000):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; f = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); lp = 0.0
    for i in range(n): a = min(1, 2 * np.pi * f[i] / SR); lp += a * (x[i] - lp); y[i] = lp
    return y * np.sin(np.pi * t / dur) ** 2 * 0.9
def thud(f=70, dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
def pop(f=900): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 3 * t)) * np.exp(-t / 0.03)
def tick(f=2200): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.012)
def rtick(f=2200): y = tick(f)[::-1].copy(); return y                                         # a tick played backwards: the clocks run the wrong way
def chime(f=1320, dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.5 * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / 0.28)
def bell(f=392, dur=2.0): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.3) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.8) * np.minimum(1, t / 0.004)
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def chalk(dur=0.4): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return (y * 0.6 + 0.25 * np.sin(2 * np.pi * (2600 + 300 * np.sin(2 * np.pi * 7 * t)) * t)) * np.sin(np.pi * t / dur) ** 0.5
def crunch(): n = int(0.11 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(4) / 4, 'same')) * (np.abs(np.sin(2 * np.pi * 45 * t)) ** 3) * np.exp(-t / 0.05)
def cricket(): n = int(0.05 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 4600 * t) * np.sin(np.pi * t / 0.05) ** 2
def grass(): n = int(0.16 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (np.convolve(x, np.ones(6) / 6, 'same') * 0.8 + 0.3 * np.sin(2 * np.pi * 90 * t)) * np.exp(-t / 0.05)
def flip(): return pop(520) * 0.7 + thud(220, 0.12) * 0.6
def ratchet(t0, t1, every=0.11, vol=0.3):
    for tt in np.arange(t0, t1, every): put(sfx, tick(1400) * 0.8 + thud(300, 0.08) * 0.3, tt, vol)
def steps(t0, t1, every=0.55, vol=0.2):
    for tt in np.arange(t0, t1, every): put(sfx, grass(), tt + rng.uniform(-0.04, 0.04), vol)
def backticks(t0, t1, every=0.5, vol=0.22, f=2200):
    for k_, tt in enumerate(np.arange(t0, t1, every)): put(sfx, rtick(f if k_ % 2 else f * 0.8), tt, vol)
backticks(0.3, S0(102) - 0.1)                                                                       # tick... tock, backwards, under every clock shot
backticks(wt(1, 'Their'), EL(1), 0.18, 0.28)                                                         # the hands whizz backwards
put(sfx, flip(), wt(2, 'Then') - 0.05 + 0.42, 0.6)                                                   # the plate flips from 14 to 13
put(sfx, rtick(), wt(102, 'They') + 0.3, 0.2)
ratchet(wt(8, 'winding') - 0.05, wt(8, 'Backwards') - 0.1)                                            # Mister Pell turns the wheel
backticks(wt(8, 'Backwards'), EL(8), 0.12, 0.3)
put(sfx, rtick(), S0(12) + 0.1, 0.3)                                                                 # 1 DAY
for T_ in (wt(13, 'minus', 0), wt(13, 'minus', 1), wt(13, 'minus', 2), wt(14, 'snack'), wt(15, 'Zero')): put(sfx, chalk(0.38), T_ - 0.05, 0.35)   # each chalk line appears
put(sfx, pop(1300), S0(16) + 0.05, 0.4)
for tt in np.arange(S0(117) + 0.3, EL(117) + 0.2, 0.3): put(sfx, crunch(), tt, 0.35)                 # Dash eats every snack he owns
for tt in np.arange(S0(18), S0(26) - 0.4, 0.9):                                                      # crickets on the night of the comet
    for k_ in range(3): put(sfx, cricket(), tt + k_ * 0.085 + rng.uniform(0, 0.2), 0.08)
for tt in np.arange(S0(26) + 3.0, S0(32) - 0.6, 1.4):
    for k_ in range(3): put(sfx, cricket(), tt + k_ * 0.085, 0.05)
steps(S0(19), EL(20))
t1_, t2_ = wt(120, 'one'), wt(120, 'until')
for k_ in range(8): put(sfx, tick(900) * 0.6, t1_ + 0.1 + k_ * (t2_ - t1_ - 0.4) / 8, 0.25)          # the lights in town click off one by one
for tt in np.arange(S0(22), S0(25) - 0.3, 1.0): put(sfx, tick(1800), tt, 0.35)                       # ten seconds
for i_ in (25, 125, 225): put(sfx, bell(392, 1.6), S0(i_) - 0.02, 0.6)                               # three, two, one
put(sfx, sweep(260, 1800, 1.6), S0(26) + 0.1, 0.45); put(sfx, chime(1568, 2.6), S0(26) + 0.25, 0.5); put(sfx, chime(2093, 2.6), S0(26) + 0.4, 0.35)   # the sky lights up
put(sfx, chime(1319, 1.6), wt(27, 'comet'), 0.3)
put(sfx, chime(1047, 1.2), wt(129, 'squeezed'), 0.2)
backticks(S0(32), EL(34) - 0.2, 0.5, 0.16)                                                           # the kitchen clock, running again
put(sfx, chime(1568, 2.0), EL(34) + 0.1, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
