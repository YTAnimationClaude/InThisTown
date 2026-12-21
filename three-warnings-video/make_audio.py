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
WONDER = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]]
bed(0.3, S0(4) - 0.1, 84, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                                  # the rule: an uneasy tiptoe tune
drone(S0(4), S0(10) - 0.1, (-27, -20, -15), 0.4); bed(S0(6), S0(10) - 0.2, 72, SNEAK, [0, None, 2, None, 1, None, None, None], 0.25, bass=False)   # two stamps, careful
bed(S0(10), S0(14) - 0.1, 132, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                             # Mochi on the pond
drone(S0(14), S0(18) - 0.1, (-29, -22, -17), 0.55)                                                                # one second; the ice
drone(S0(18), S0(21) - 0.1, (-24, -17, -12), 0.5)                                                                 # the officer, the third stamp
bed(S0(21), S0(23) - 0.2, 70, SNEAK, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)                    # the climb
drone(S0(23), S0(27) - 0.1, (-24, -17, -12, -5), 0.45); bed(S0(23), S0(27) - 0.3, 70, WONDER, [0, 2, 3, 1, 2, None, 3, None], 0.3, kind='pad', bass=False)   # the grey house
bed(S0(27), S0(29) - 0.2, 92, HERO, [0, None, 2, None, 4, None, 2, None], 0.35)                                  # the lantern
drone(S0(29), S0(32) - 0.1, (-27, -20, -15, -8), 0.45)                                                            # Mom climbs
bed(S0(32), DUR - 0.4, 90, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.28, bass=False)                                     # the bakers sing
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
SH = lambda i, word=None, nth=0: (wt(i, word, nth) - 0.05) if word else (S0(i) - 0.06)      # a shot's start, as shots.js S() sets it
def glass(f=1500): n = int(0.1 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.02)
def ping(f=2600, dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.41 * t)) * np.exp(-t / 0.09)
def noise(dur, k=6): n = int(dur * SR); x = rng.standard_normal(n); return x - np.convolve(x, np.ones(k) / k, 'same')
def bleep(f, dur=0.09): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (dur - t) / 0.01)
def hum(f=50, dur=1.0): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
put(sfx, thud(60, 0.6), wt(0, 'hill'), 0.5)                                                     # the rule lands
ts1 = wt(1, 'stamp'); put(sfx, thud(95, 0.18), ts1, 0.5); put(sfx, tick(), ts1, 0.4)                # a red stamp
put(sfx, thud(70, 0.5), wt(2, 'hill'), 0.4)
steps(S0(11), EL(11) + 0.5, 0.3, 0.2)                                                                              # running to the pond
put(sfx, noise(EL(33) - S0(10) + 0.5, 60) * 2.5, S0(10), 0.07)                                                  # winter wind
put(sfx, whoosh(0.4, 300, 1600), wt(13, 'snowball') + 0.1, 0.2)
steps(S0(15), wt(15, 'ice'), 0.2, 0.25)
put(sfx, sweep(2800, 300, 0.5), wt(16, 'cracked'), 0.55); put(sfx, glass(900), wt(16, 'cracked'), 0.5); put(sfx, thud(70, 0.4), wt(16, 'cracked') + 0.15, 0.6)   # the ice cracks
put(sfx, noise(0.9, 12) * 1.5, wt(16, 'dragged') + 0.1, 0.35)                                                 # the splash
for k_ in range(14): put(sfx, tick() * 0.4, wt(18, 'scratched') + k_ * 0.1, 0.35)                           # a pencil scratches
t3 = wt(20, 'stamped') + 0.12; put(sfx, thud(85, 0.25), t3, 1.0); put(sfx, tick(), t3, 0.7)                   # the third stamp
steps(S0(22), wt(22, 'house'), 0.5, 0.2, 80)                                                                      # climbing the hill
put(sfx, creak(0.9, 300), wt(23, 'opened') - 0.05, 0.4)                                                          # the grey house door
put(sfx, chime(1319, 1.4), wt(23, 'bread'), 0.15)
put(sfx, chime(1568, 1.2), wt(27, 'lantern') + 0.1, 0.4); put(sfx, hum(70, 1.6), wt(27, 'lantern'), 0.1)
for k_ in range(6): put(sfx, chime(rng.choice([2093, 2637, 3136]), 0.5), wt(28, 'little') + 0.2 + k_ * 0.35, 0.05)   # lights go out, one by one
steps(S0(29), EL(29), 0.55, 0.18, 85)                                                                             # Mom climbs
put(sfx, creak(0.6, 520), wt(31, 'bread') - 0.3, 0.15)
for k_ in range(4): put(sfx, note(NOTE([0, 4, 7, 4][k_]), 0.5, 'pad'), wt(33, 'sing') + k_ * 0.4, 0.3)        # the bakers start to sing
put(sfx, chime(1175, 1.4), wt(34, 'candle') + 0.1, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
