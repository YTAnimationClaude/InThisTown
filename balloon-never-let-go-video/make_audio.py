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
bed(0.3, S0(6) - 0.1, 92, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                                   # the rule: a tiptoe tune
bed(S0(6), S0(8) - 0.2, 80, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)                         # nothing ever moved
drone(S0(8), S0(12) - 0.1, (-27, -20, -15), 0.55); bed(S0(9), S0(12) - 0.3, 62, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)   # the stranger
bed(S0(12), S0(16) - 0.1, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)
bed(S0(16), S0(21) - 0.1, 104, SNEAK, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
drone(S0(21), S0(24) - 0.1, (-27, -22, -15), 0.5)                                                                 # the door; outside is very quiet
bed(S0(24), S0(25) - 0.2, 100, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.45)
drone(S0(25), S0(28) - 0.1, (-24, -17, -12, -5), 0.5); bed(S0(25) + 0.4, S0(28) - 0.4, 66, HERO, [2, None, None, 3, None, 2, None, None], 0.3, bass=False)
drone(S0(28), wt(29, 'click') - 0.05, (-29, -22, -17), 0.6)
bed(wt(29, 'click') + 0.1, S0(36) - 0.2, 96, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.42)
drone(S0(36), DUR - 0.3, (-27, -20, -16), 0.55)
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
put(sfx, thud(80, 0.4), wt(0, 'Ever'), 0.6)                                                   # a door, shut
put(sfx, pop(700), wt(1, 'Every', 1), 0.3)
for w_ in ('School', 'bakery'): put(sfx, pop(1000), wt(2, w_), 0.35)
put(sfx, W, wt(3, 'letters'), 0.25); put(sfx, pop(1100), wt(4, 'Zara'), 0.35); put(sfx, pop(800), wt(4, 'Dash'), 0.35)
for w_ in ('bird', 'leaf', 'clouds'): put(sfx, tick(), wt(7, w_) - 0.3, 0.25)
put(sfx, tick(), S0(8) + 0.1, 0.4); put(sfx, tick(), S0(8) + 0.75, 0.4)                       # four o'clock
for i_ in (8,): tf = wt(i_, 'sun') - 0.05 + 0.15; put(sfx, buzz(0.1), tf, 0.7); put(sfx, buzz(0.08), tf + 0.22, 0.7)
tf = S0(17) - 0.06 + 0.2; put(sfx, buzz(0.1), tf, 0.7); put(sfx, buzz(0.08), tf + 0.22, 0.7)
steps(S0(9), EL(11) - 0.9); steps(wt(17, 'And'), EL(17) + 0.1); steps(S0(21), wt(21, 'in'))
put(sfx, whoosh(0.6, 300, 1800), wt(13, 'curtains') + 0.05, 0.5)
put(sfx, pop(1300), S0(18), 0.6)
put(sfx, creak(0.9, 300), wt(22, 'I', 1) + 0.25, 0.5)                                         # the front door
steps(S0(24), EL(24), 0.6, 0.2)
put(sfx, thud(60, 0.5), wt(25, 'stopped'), 0.5)
for k_ in (0.05, 0.3): put(sfx, knockw(300), wt(26, 'It', 1) - 0.05 + k_ + 0.08, 0.7)         # it was wood
put(sfx, thud(140, 0.2), wt(28, 'leaned') + 0.25, 0.4)
for k_ in range(3): put(sfx, creak(0.28, 520 + 60 * k_), wt(28, 'And') + 0.1 + k_ * 0.33, 0.35)
put(sfx, sweep(520, 55, 0.7), wt(28, 'sun') - 0.15, 0.6)                                      # lights out
put(sfx, tick(), wt(29, 'click'), 0.9); put(sfx, sweep(110, 880, 0.35), wt(29, 'click') + 0.03, 0.4); put(sfx, chime(1320, 1.0), wt(29, 'click') + 0.1, 0.5)
put(sfx, pop(900), wt(30, 'took') + 0.2, 0.4); put(sfx, pop(1200), wt(30, 'There'), 0.6); put(sfx, chime(1047, 0.8), wt(30, 'Mister'), 0.5)
put(sfx, W, wt(34, 'pointed'), 0.3); put(sfx, chime(784, 1.2), wt(34, 'It') + 0.1, 0.5)
put(sfx, chime(2093, 1.4), wt(36, 'cold'), 0.35); put(sfx, chime(2637, 1.4), wt(36, 'cold') + 0.12, 0.25)
tk = wt(37, 'somebody') + 0.25
for k_ in (0.0, 0.42, 0.84): put(sfx, knockw(150) + thud(70, 0.14), tk + k_, 1.0)             # somebody knocks
tk2 = DUR - 1.15
for k_ in (0.0, 0.42, 0.84): put(sfx, knockw(150) + thud(70, 0.14), tk2 + k_, 1.0)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
