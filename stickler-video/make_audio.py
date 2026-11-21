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
    beat = 60 / bpm; k = 0; t = t0
    while t < t1 - 0.05:
        ch = chords[(k // 8) % len(chords)]; step = pattern[k % len(pattern)]
        if step is not None: put(music, note(NOTE(ch[step % len(ch)] + 12 * (step // len(ch))), beat * 0.9, kind), t, vol)
        if bass and k % 4 == 0: put(music, note(NOTE(ch[0] - 24), beat * 1.8, 'bass'), t, vol * 1.3)
        k += 1; t += beat / 2
def drone(t0, t1, semis, vol):
    for sm_ in semis: put(music, note(NOTE(sm_), t1 - t0, 'pad'), t0, vol)
S0 = lambda i: LN[i]['start']
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
drone(0.1, S0(3) - 0.2, (-27, -20, -15), 0.5); bed(0.6, S0(3) - 0.3, 84, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.45, bass=False)       # eerie opening
bed(S0(3), S0(5) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
bed(S0(5), S0(10) - 0.1, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)
bed(S0(10), S0(19) - 0.3, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
drone(S0(19), S0(34), (-27, -24, -15), 0.55)                                                                                                    # storm night
for t in np.arange(S0(22), S0(34), 1.15): put(music, note(NOTE(-17), 1.0, 'bass'), t, 0.8)
bed(S0(26), S0(34) - 0.2, 126, TENSE, [0, 1, 2, 1, 0, 1, 2, 3], 0.4)
bed(S0(34), S0(35) - 0.1, 108, HAPPY, [0, 2, 1, 2], 0.4)
drone(S0(35), S0(38), (-24, -17, -12), 0.4); bed(S0(37), S0(39) - 0.1, 138, HERO, [0, 1, 2, 3, 2, 1, 2, 3], 0.5)
bed(S0(39), S0(44) - 0.1, 100, SNEAK, [0, 2, None, 2, 1, 2, None, 2], 0.45)
bed(S0(44), S0(50) - 0.3, 108, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.5)
drone(S0(50), S0(52) - 0.2, (-27, -20, -15), 0.5)
bed(S0(52), DUR - 0.8, 108, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5); put(music, sum(note(NOTE(x), 2.0, 'pad') for x in (0, 4, 7, 12)), DUR - 2.2, 0.25)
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
put(sfx, rain(S0(46) - S0(19)), S0(19), 0.16)
for tt in (S0(19) + 0.25, S0(20) + 0.9, wt(20, 'ripped') + 0.25, S0(21) + 0.5, wt(21, 'Creak', 2) + 0.1, S0(22) + (LN[22]['end'] - S0(22)) * 0.75, S0(35) + 1.4): put(sfx, thunder(), tt, 0.9)
for tt in (wt(1, 'stops'), wt(29, 'stopped')): put(sfx, thud(90, 0.25), tt, 0.5)
put(sfx, creak(0.5, 300), wt(6, 'window') - 0.2, 0.4)
for k_ in range(8): put(sfx, pop(700 + 60 * k_), S0(9) + 0.2 + k_ * (LN[9]['end'] - S0(9) - 0.5) / 8, 0.5)
for i_, w_ in ((3, 'No'), (7, 'No'), (11, 'richest'), (16, 'Not')): put(sfx, pop(1000), wt(i_, w_), 0.45)
put(sfx, W, wt(15, 'skipping') - 0.1, 0.4); put(sfx, whoosh(0.9, 300, 2500), wt(20, 'ripped'), 0.8); put(sfx, whoosh(1.2, 300, 1800), S0(21), 0.5)
for k_ in range(3): put(sfx, creak(0.4, 260 + 40 * k_), wt(21, 'Creak', k_), 0.8)
put(sfx, creak(1.4, 180), S0(22) + 0.2, 0.7); put(sfx, thud(50, 0.7), wt(23, 'fold'), 0.6)
for i_ in (26, 29, 37): put(sfx, flap(), S0(i_) + 0.15, 0.35)
for i_, w_ in ((26, 'held'), (29, 'Stop'), (38, 'held')): put(sfx, W, wt(i_, w_) - 0.1, 0.5)
for k_ in range(6): put(sfx, thud(100, 0.2), wt(27, 'It', 2) + k_ * 0.33, 0.35)
put(sfx, creak(0.7, 500), wt(32, "Mochi's"), 0.5)
for k_ in range(10): put(sfx, thud(140, 0.14), S0(38) + k_ * 0.16, 0.35)
for tt in (wt(40, 'turned'), wt(41, 'turned'), wt(42, 'over', 0) - 0.15, wt(42, 'back') - 0.15, wt(42, 'over', 1) - 0.15, wt(51, 'Flip', 0), wt(51, 'Flip', 1), wt(51, 'Flip', 2)): put(sfx, flap(), tt, 0.9)
for tt in np.arange(S0(43), S0(45), 0.6): put(sfx, flap(), tt, 0.5)
for tt in np.arange(S0(50) + 0.3, S0(51) - 0.2, 0.6): put(sfx, flap(), tt, 0.3)
put(sfx, pop(1300), S0(45) + 0.05, 1.0); put(sfx, tick(), S0(52) + 0.2, 0.8)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
