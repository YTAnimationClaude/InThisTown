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
bed(0.3, S0(3) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                               # a town that loves its mayor
bed(S0(3), S0(9) - 0.1, 92, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.4)                                                  # Milo looks it up; Noodle eats things
bed(S0(9), S0(15) - 0.1, 84, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.4)                                    # the hallway of photos
bed(S0(15), S0(18) - 0.1, 96, TENSE, [0, None, 1, None, 2, None, 1, None], 0.42)                                  # the straw hat
bed(S0(18), S0(21) - 0.1, 70, SNEAK, [0, None, None, 2, None, None, 1, None], 0.32, bass=False)                  # through the knothole
drone(S0(22), S0(27) - 0.1, (-24, -17, -12, -5), 0.45); bed(S0(22), S0(27) - 0.2, 64, DREAM, [0, None, None, 2, None, 3, None, None], 0.3, bass=False)   # nine Biscuits
bed(S0(27), S0(29) - 0.1, 92, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)                     # Mochi holds up Noodle
bed(S0(29), S0(33) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                              # the whole town on Monday
bed(S0(33), DUR - 0.2, 84, DREAM, [0, None, 2, None, 3, None, 2, None], 0.34, bass=False)                          # the porch, more walks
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
def chomp(): y = thud(240, 0.1) * 0.7; y[:int(0.08 * SR)] += tick() * 0.35; return y
def yip(f=900): return sweep(f, f * 1.6, 0.16) * 0.8
def click(): y = tick() * 0.6; y2 = np.zeros(int(0.05 * SR) + len(y)); y2[:len(y)] += y; y2[int(0.05 * SR):int(0.05 * SR) + len(y)] += y * 0.7; return y2
def creak(dur=0.9): return sweep(180, 320, dur) * 0.5 + sweep(260, 190, dur) * 0.3
def brush(dur=0.5): return whoosh(dur, 1500, 5000) * 0.35
def applause(dur=2.4):
    n = int(dur * SR); y = np.zeros(n)
    for _ in range(int(dur * 60)): i = rng.integers(0, n - int(0.05 * SR)); y[i:i + int(0.04 * SR)] += tick()[:int(0.04 * SR)] * rng.uniform(0.3, 1.0)
    t = np.arange(n) / SR; return y * np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.6)
SH = lambda i, w, nth=0: wt(i, w, nth) - 0.05                                                                    # when the shot on this word starts
put(sfx, thud(120, 0.25), SH(1, 'signs') + 0.8, 0.45)                                                            # the paw comes down on the law
put(sfx, yip(), wt(7, 'Noodle') + 0.35, 0.3)
for w_ in ('shoe', 'sock', 'homework'):
    for k_ in range(3): put(sfx, chomp(), wt(7, w_) + 0.05 + 0.18 * k_, 0.35)
for w_, n_ in (('brown', 0), ('floppy', 0), ('spot', 0)): put(sfx, click(), SH(10, w_, n_), 0.3)              # each photo snaps into view
for w_, n_ in (('left', 0), ('left', 1), ('right', 0), ('right', 1), ('left', 2)): put(sfx, click(), SH(12, w_, n_), 0.3)
put(sfx, chime(1046, 1.0), wt(15, 'corner') + 0.05, 0.25); put(sfx, chime(1046, 1.0), wt(15, 'same') + 0.05, 0.2)
put(sfx, bong(147, 2.4), wt(17, 'Pell') + 0.05, 0.35)
for k_ in range(6): put(sfx, brush(0.45), S0(19) + 0.2 + 1.43 * k_, 0.25)                                         # slow brush strokes
put(sfx, bong(196, 1.6), wt(21, 'stop') - 0.1, 0.28)
put(sfx, creak(1.0), SH(21, 'Come') + 0.5, 0.4)                                                                 # the gate swings open
put(sfx, whoosh(0.9, 150, 600), wt(25, 'sighed') + 0.05, 0.35)
put(sfx, yip(1100), wt(28, 'paperwork') + 0.1, 0.3)
put(sfx, applause(2.6), wt(30, 'clapped'), 0.55)
for k_ in range(9): put(sfx, chomp(), SH(31, 'Noodle') + 0.15 + 0.13 * k_, 0.4)                                  # Noodle eats the speech
put(sfx, thud(110, 0.25), SH(35, 'muddy') + 1.0, 0.45)                                                            # one muddy paw
put(sfx, chime(784, 1.6), wt(35, 'walks') + 0.1, 0.25); put(sfx, yip(950), wt(35, 'walks') + 0.6, 0.25)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
