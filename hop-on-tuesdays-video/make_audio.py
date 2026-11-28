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
TF0 = wt(0, 'freezes') - 0.05; TF = wt(16, 'rang') + 0.2; RING0 = wt(0, 'rings') - 0.1; RING1 = TF - 0.2
bed(0.3, TF0 - 0.05, 104, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                                   # the busy square... and it stops dead on "freezes"
drone(S0(1) + 0.4, S0(2) - 0.2, (-24, -17, -12), 0.35)                                                            # stay stopped
bed(S0(2), S0(10) - 0.1, 92, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.42, bass=False)                       # sneezes, one leg, nobody says why
bed(S0(10), S0(113) - 0.1, 100, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                           # the plan
bed(S0(113), TF - 0.25, 112, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                                # Saturday noon, the square is full
drone(TF + 1.2, S0(22) - 0.1, (-27, -20, -15), 0.4)                                                               # the freeze: only a held breath
drone(S0(23), S0(24) - 0.1, (-24, -19, -12), 0.4); bed(S0(23) + 0.3, S0(24) - 0.2, 58, SNEAK, [0, None, None, None, 2, None, None, None], 0.3, bass=False)
bed(S0(24), S0(34) - 0.2, 72, HERO, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)                        # Biscuit, sweet and slow
drone(S0(34), DUR - 0.3, (-27, -20, -16), 0.35)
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
def bell(dur=3.2, f=392.0):   # a church-square bell: inharmonic partials with a long hum
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m, a_, d_ in ((0.5, 0.5, 1.6), (1.0, 1.0, 1.1), (1.19, 0.55, 0.8), (1.5, 0.35, 0.6), (2.0, 0.4, 0.5), (2.74, 0.2, 0.3)): y += a_ * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d_)
    return y * np.minimum(1, t / 0.003)
def rings(t0, n_):   # one stroke at each end of the swing (ringBell in shots.js: sin(u * 5.2), decaying)
    for k_ in range(n_): u = (np.pi / 2 + k_ * np.pi) / 5.2; put(sfx, bell(), t0 + u, 0.9 * np.exp(-0.35 * u))
rings(RING0, 4); rings(RING1, 6)
put(sfx, whoosh(0.5, 300, 1500), TF0 - 0.05, 0.25); put(sfx, whoosh(0.5, 300, 1500), TF - 0.05, 0.25)   # everything stops
put(sfx, pop(1200), wt(2, 'sneeze'), 0.3)
put(sfx, pop(700), wt(3, 'foot'), 0.3); put(sfx, chime(1568, 0.6), wt(4, 'best'), 0.3)
put(sfx, pop(900), wt(11, 'eyes'), 0.25); put(sfx, pop(1100), wt(11, 'eyes', 1), 0.25)
put(sfx, W, wt(12, 'Dash'), 0.25); put(sfx, pop(1300), S0(13), 0.45)
put(sfx, pop(800), wt(14, 'sandwich'), 0.35)
put(sfx, thud(180, 0.12) + 0.4 * whoosh(0.12, 2000, 6000)[:int(0.12 * SR)], wt(15, 'bite'), 0.8)   # the crunch
for w_ in ('Left', 'Right'): put(sfx, tick(), wt(18, w_), 0.35)
put(sfx, creak(1.6, 240), wt(20, 'turned') + 0.2, 0.18)                                           # necks, very slowly
put(sfx, pop(600), S0(22) + 0.2, 0.35)
st = wt(23, 'One') - 0.05; put(sfx, thud(60, 0.3), st + 1.0, 0.55); put(sfx, thud(60, 0.3), wt(23, 'Another') + 0.9, 0.55)   # Biscuit's two steps, as seen
put(sfx, chime(1047, 1.0), wt(24, 'tortoise'), 0.35); put(sfx, chime(1319, 1.0), wt(24, 'scarf'), 0.3)
s33 = S0(33) - 0.06
for n_ in range(3):
    if s33 + n_ * 1.4 + 0.9 < wt(33, 'Biscuit') - 0.05: put(sfx, thud(60, 0.3), s33 + n_ * 1.4 + 0.9, 0.45)
put(sfx, pop(1000), wt(33, 'Biscuit') + 0.1, 0.25)
put(sfx, chime(1568, 0.9), wt(31, 'winked'), 0.5); put(sfx, chime(2093, 0.9), wt(31, 'winked') + 0.1, 0.3)
put(sfx, pop(500), wt(35, 'chew') + 0.3, 0.3); put(sfx, thud(90, 0.3), EL(36) + 0.2, 0.5); put(sfx, pop(1500), EL(36) + 0.35, 0.4)   # the button
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
