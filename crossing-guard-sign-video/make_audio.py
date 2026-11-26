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
WARM = [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]]; WISTFUL = [[-3, 0, 4], [5, 9, 12], [0, 4, 7], [7, 11, 14]]
bed(0.3, S0(6) - 0.1, 96, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.5)                                                  # the rule: a bright school-morning tune
bed(S0(6), S0(8) - 0.1, 90, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.4, bass=False)                       # Grandma's thunderstorm
bed(S0(8), S0(11) - 0.2, 88, WARM, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)
drone(S0(11), S0(13) - 0.1, (-24, -17, -12), 0.5); bed(S0(11) + 0.3, S0(13) - 0.3, 70, WISTFUL, [0, None, 2, None, 1, None, None, None], 0.32, bass=False)   # she is moving away
bed(S0(13), S0(22) - 0.1, 104, HAPPY, [0, 2, 1, 2, 4, 2, 1, 3], 0.5)                                             # the sign is Milo's: everything stops
bed(S0(22), S0(23) - 0.2, 100, HERO, [0, 2, 4, 2, 0, 2, 4, 2], 0.5)
drone(S0(23), S0(25) - 0.1, (-27, -20, -15), 0.5); bed(S0(24), S0(25) - 0.3, 66, WISTFUL, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # the bus
drone(wt(25, 'lifted') + 0.2, S0(31) - 0.1, (-29, -22, -17, -10), 0.6)                                           # everything frozen: only a held chord
bed(S0(29), S0(31) - 0.2, 60, WISTFUL, [2, None, None, None, 1, None, None, None], 0.25, bass=False)
bed(wt(31, 'lowered') + 0.3, S0(33) - 0.2, 72, WISTFUL, [0, None, 2, None, 4, None, 2, None], 0.38)             # letting go
bed(S0(33), DUR - 0.3, 84, WARM, [0, 2, 4, 2, 0, 2, 1, 2], 0.42)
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
def freeze(t, vol=0.8):                                                                         # the sign goes up: a clack, then a glassy shimmer that hangs
    put(sfx, tick(), t, vol); put(sfx, sweep(1400, 2600, 0.25), t + 0.02, vol * 0.35); put(sfx, chime(1760, 1.2), t + 0.05, vol * 0.45); put(sfx, chime(2637, 1.0), t + 0.12, vol * 0.25)
def brake(t, vol=0.5): put(sfx, sweep(1800, 1200, 0.45) * 0.5 + whoosh(0.45, 2000, 6000) * 0.6, t, vol)
def engine(t0, t1, vol=0.18, f=48):
    n = int((t1 - t0) * SR)
    if n <= 0: return
    t = np.arange(n) / SR; y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.3 * rng.standard_normal(n) * 0.3) * np.minimum(1, t / 0.4) * np.minimum(1, (t1 - t0 - t) / 0.4)
    put(sfx, y, t0, vol)
def buzzes(t0, t1, vol=0.12):
    n = int((t1 - t0) * SR)
    if n <= 0: return
    t = np.arange(n) / SR; f = 220 + 25 * np.sin(2 * np.pi * 3 * t); ph = 2 * np.pi * np.cumsum(f) / SR; put(sfx, np.sign(np.sin(ph)) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.1), t0, vol)
def sneeze(t): n = int(0.35 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * np.exp(-tt / 0.08) * 1.2
# 0 the opening freeze
brake(wt(0, 'stop') - 0.5, 0.35); freeze(wt(0, 'stop'))
# 2 the cars stop
brake(wt(2, 'stopped') - 0.45, 0.45); freeze(wt(2, 'lifted') + 0.25, 0.6)
# 3 rain that stops halfway, bees that stop
put(sfx, rain(wt(3, 'stopped') - S0(3) + 0.6), S0(3) - 0.5, 0.5); freeze(wt(3, 'stopped'), 0.5)
buzzes(wt(3, 'Bees') - 0.1, wt(3, 'stopped', 1)); freeze(wt(3, 'stopped', 1), 0.5)
# 4 the kick and the ball that hangs
put(sfx, thud(110, 0.25), wt(4, 'kicked') - 0.02, 0.7); put(sfx, W, wt(4, 'kicked') + 0.05, 0.3); freeze(wt(4, 'hung') - 0.05, 0.45)
# 6 the frozen thunderstorm: one held shimmer instead of thunder
freeze(wt(6, 'thunderstorm'), 0.4)
# 8 she lowers the sign; 9 everything goes on
put(sfx, sweep(2600, 900, 0.4), wt(8, 'lowered') + 0.15, 0.3)
engine(S0(9), wt(9, 'rain') - 0.1, 0.12, 60); put(sfx, rain(wt(9, 'ball') - wt(9, 'rain') + 0.2), wt(9, 'rain') - 0.1, 0.6)
put(sfx, W, wt(9, 'ball') - 0.05, 0.25); put(sfx, whoosh(0.5, 300, 1500), wt(9, 'ball') + 0.75, 0.5)                    # into the hedge
# 12 the sign changes hands
put(sfx, pop(700), wt(12, 'sign') + 0.3, 0.4)
# 15 homework does not stop
put(sfx, tick(), wt(15, "couldn't") - 0.1, 0.3)
# 16 the ice cream
put(sfx, pop(500), wt(16, 'dropped') + 0.05, 0.4); freeze(wt(16, 'lifted') + 0.3)
# 18 the bike
engine(S0(18), wt(18, 'stopped') - 0.05, 0.08, 140); freeze(wt(18, 'stopped'))
# 20 the sneeze
put(sfx, sneeze(0), wt(20, 'sneezed') + 0.02, 0.7); freeze(wt(20, 'stopped') + 0.1)
# 22 a whole week of stopping traffic
brake(S0(22) + 0.1, 0.3)
# 23-25 the bus comes, and freezes
engine(wt(23, 'bus') - 0.2, wt(25, 'lifted') + 0.15, 0.2); steps(wt(25, 'ran'), wt(25, 'crosswalk') + 0.4, 0.28, 0.25, 120)
brake(wt(25, 'lifted') - 0.3, 0.5); freeze(wt(25, 'lifted') + 0.15, 1.0)
# 31 he lowers the sign; the bus goes; 32 it drives off down the street
put(sfx, sweep(2600, 700, 0.6), wt(31, 'lowered') + 0.1, 0.35); engine(wt(31, 'lowered') + 0.4, wt(32, 'dot'), 0.2)
# 34 the last freeze, and the last release
freeze(S0(34) - 0.02, 0.5); put(sfx, sweep(2600, 700, 0.6), wt(34, 'Never') + 0.15, 0.3); put(sfx, chime(1047, 1.6), DUR - 1.4, 0.35)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)

