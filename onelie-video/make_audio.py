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
bed(0.3, S0(4) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
bed(S0(4), S0(10) - 0.1, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)
bed(S0(10), S0(19) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
bed(S0(19), S0(20) - 0.2, 92, HERO, [0, None, 2, None, 1, None, 2, None], 0.4)
drone(S0(20), S0(26), (-27, -20, -15), 0.55); bed(S0(20) + 0.4, S0(26) - 0.3, 66, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)      # the sad night
bed(S0(26), S0(29) - 0.2, 100, SNEAK, [0, 2, None, 2, 1, 2, None, 2], 0.4)
drone(S0(29), S0(30) - 0.1, (-24, -17, -12), 0.4)
bed(S0(30), S0(33) - 0.2, 100, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.45)
drone(S0(33), S0(36) - 0.1, (-27, -22, -15), 0.4); bed(S0(33) + 0.3, S0(36) - 0.2, 88, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)
bed(S0(36), S0(40) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
drone(S0(40), S0(43) - 0.1, (-24, -17, -12), 0.45)
bed(S0(43), S0(48) - 0.2, 112, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.5)
bed(S0(48), DUR - 0.8, 108, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.5); put(music, sum(note(NOTE(x), 2.0, 'pad') for x in (0, 4, 7, 12)), DUR - 2.2, 0.25)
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
def click(t, vol=1.0): put(sfx, tick(), t, vol); put(sfx, thud(160, 0.12), t + 0.01, vol * 0.5)
def crash(): n = int(0.6 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * np.exp(-t / 0.12) + 0.5 * np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.05)
EL = lambda i: LN[i]['end']
put(sfx, pop(1000), wt(0, 'One', 1), 0.6); put(sfx, W, S0(1) + 0.2, 0.3)
click(wt(1, 'punches'), 1.0)
for i_ in (2, 27, 52): click(S0(i_) + 0.05, 0.8); click(S0(i_) + 0.3, 0.6)
click(wt(28, 'Click') + 0.05, 1.2)
for tt in np.arange(wt(49, 'likes'), EL(49) + 0.2, 0.24): click(tt, 0.7)
for tt in np.arange(S0(53), EL(53), 0.3): click(tt, 0.4)
for i_, w_ in ((3, 'lunchboxes'), (3, 'bank'), (4, 'cake'), (13, 'ticket'), (18, 'shoe'), (34, 'Not'), (45, 'one')): put(sfx, pop(1000), wt(i_, w_), 0.4)
for i_ in (5,): 
    for k_ in range(3): put(sfx, thud(110, 0.2), wt(5, 'About', k_), 0.5)
for k_ in range(3): put(sfx, thud(70, 0.25), S0(8) + 0.1 + k_ * 0.18, 0.35)                 # growl
for tt in np.arange(S0(9), EL(9), 0.22): put(sfx, thud(190, 0.12), tt, 0.7)                  # barking
put(sfx, whoosh(0.8, 300, 2200), S0(9), 0.5)
put(sfx, W, wt(11, 'hat') - 0.1, 0.3); put(sfx, thud(90, 0.25), S0(12) + 0.05, 0.5)
put(sfx, creak(0.6, 320), S0(26) + 0.1, 0.5)
for k_ in range(5): put(sfx, thud(100, 0.2), S0(26) + 0.5 + k_ * 0.28, 0.4)                 # brick boots
put(sfx, W, wt(33, 'fell') - 0.15, 0.5); put(sfx, flap(), wt(33, 'fell') + 0.45, 0.8)
put(sfx, crash(), S0(38) - 0.05, 0.9)
put(sfx, thud(60, 0.5), wt(37, 'tired') + 0.35, 0.4)
put(sfx, whoosh(0.6, 400, 3000), S0(43), 0.4)
for k_ in range(6): put(sfx, thud(130, 0.15), S0(44) + 0.3 + k_ * 0.2, 0.3)                  # printing press
put(sfx, pop(1300), S0(52) - 0.05, 0.6)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
