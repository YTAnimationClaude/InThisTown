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
bed(0.3, S0(5) - 0.1, 84, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                                  # the rule: an uneasy tiptoe tune
drone(S0(5), S0(9) - 0.1, (-27, -20, -15), 0.45); bed(S0(6), S0(9) - 0.2, 72, SNEAK, [0, None, 2, None, 1, None, None, None], 0.25, bass=False)   # Grandma's shed
bed(S0(9), S0(10) - 0.1, 112, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.35, bass=False)                                 # walking home with friends
bed(S0(10), S0(14) - 0.1, 132, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.5)                                             # the key is gone, the house shuts
drone(S0(14), S0(16) - 0.1, (-29, -22, -17), 0.55)                                                                # searching until dark; they just go
drone(S0(16), S0(19) - 0.2, (-24, -17, -12), 0.4); bed(S0(17), S0(19) - 0.3, 66, HAPPY, [2, None, None, 1, None, 0, None, None], 0.22, bass=False)   # Mochi at the flap
bed(S0(19), S0(22) - 0.2, 90, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.36)                                             # midnight, into the woods
drone(S0(22), S0(27) - 0.1, (-24, -17, -12, -5), 0.45); bed(S0(23), S0(27) - 0.3, 70, WONDER, [0, 2, 3, 1, 2, None, 3, None], 0.3, kind='pad', bass=False)   # the key tree
drone(S0(27), S0(32) - 0.1, (-27, -20, -15, -8), 0.5)                                                             # the old key; seventy years
bed(S0(32), S0(37) - 0.2, 92, HERO, [0, None, 2, None, 4, None, 2, None], 0.4)                                   # home at sunrise
bed(S0(37), DUR - 0.4, 104, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.3, bass=False)                                     # the long list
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
put(sfx, thud(60, 0.6), wt(0, 'home'), 0.5)                                                     # the rule lands
put(sfx, chime(1760, 0.6), wt(1, 'birthday'), 0.2)
put(sfx, creak(0.3, 300), SH(2, 'door') + 0.02, 0.3); put(sfx, thud(65, 0.6), SH(2, 'door') + 0.3, 1.0)   # the door slams (shut at +0.3 in the shot)
tw = SH(2, 'windows') + 0.43; put(sfx, tick(), tw, 1.0); put(sfx, thud(150, 0.12), tw + 0.01, 0.5)                  # the window latch
for k_ in range(5): put(sfx, glass(900) * 0.5, SH(2, 'Not') + 0.1 + k_ * 0.31, 0.35)                              # Mom rattles the window
put(sfx, chime(1047, 1.2), wt(6, 'Christmas'), 0.25)
put(sfx, glass(1300), wt(7, 'Merry') - 0.05, 0.2)
steps(S0(9), EL(9), 0.36, 0.16)                                                                                   # walking home
put(sfx, sweep(700, 120, 0.9), wt(10, 'gone'), 0.4)                                                              # the key is gone
ts = wt(11, 'slammed') + 0.08; put(sfx, thud(62, 0.7), ts, 1.0); put(sfx, tick(), ts, 0.6)                          # behind me, the door slams
tc = wt(11, 'clicked') - 0.05
for k_ in range(5): put(sfx, tick(), tc + k_ * 0.24 + 0.15, 0.9); put(sfx, thud(160, 0.1), tc + k_ * 0.24 + 0.16, 0.4)   # every window clicks, one after another
t12 = SH(12, 'pulled'); tb = wt(12, 'banged')
for k_ in range(40):
    tt = t12 + 0.1208 + 0.4833 * k_
    if tb <= tt < S0(13): put(sfx, glass(700), tt, 0.6); put(sfx, thud(110, 0.12), tt, 0.36)                                   # Mom bangs on the glass
for k_ in range(10):
    tt = SH(13) + 0.1208 + 0.4833 * k_
    if tt < SH(14): put(sfx, glass(700), tt, 0.5); put(sfx, thud(110, 0.12), tt, 0.3)
steps(S0(14), EL(14), 0.5, 0.15)                                                                                  # searching
put(sfx, sweep(900, 180, 1.0), wt(15, 'go'), 0.35)                                                               # they just go
put(sfx, noise(EL(31) - S0(16) + 0.5, 40) * 2.5, S0(16), 0.12)                                                   # night wind
put(sfx, creak(0.45, 760), SH(16, 'cat') + 0.15, 0.4)                                                            # the cat flap squeaks
put(sfx, creak(0.35, 700), SH(18) + 0.1, 0.3); put(sfx, flap(), SH(18) + 0.9, 0.4); put(sfx, creak(0.4, 640), SH(18, 'arm') + 0.05, 0.35)
for k_ in (0.05, 0.35): put(sfx, knockw(320) * 0.5, wt(19, 'tapped') + k_ + 0.1, 0.45)                         # the tap on the shoulder
put(sfx, hum(70, 1.2), SH(19, 'lantern'), 0.15)
steps(S0(21), EL(21), 0.45, 0.14, 80)                                                                             # into the woods
tb0 = wt(22, 'sound')
for k_ in range(70):                                                                                               # a thousand tiny bells
    tt = tb0 + rng.uniform(0, EL(24) - tb0); put(sfx, chime(rng.choice([2093, 2349, 2637, 3136, 3520]), 0.5), tt, 0.05 + 0.06 * rng.random())
put(sfx, whoosh(0.5, 300, 1600), wt(24, 'lifted') - 0.1, 0.4)                                                    # the branch lifts the key away
put(sfx, chime(1568, 0.9), wt(26, 'dropped') + 0.28, 0.5); put(sfx, pop(700), wt(26, 'dropped') + 0.28, 0.4)       # into her hand, like an apple
put(sfx, chime(784, 1.4), wt(27, 'Old'), 0.25)
put(sfx, chime(1175, 1.2), wt(31, 'dropped') + 0.28, 0.55); put(sfx, pop(600), wt(31, 'dropped') + 0.28, 0.4)      # the old key drops into my hand
put(sfx, sweep(110, 660, 1.6), S0(32), 0.3)                                                                       # sunrise
tk = wt(32, 'turned') + 0.2; put(sfx, tick(), tk, 1.0); put(sfx, ping(1800, 0.25), tk, 0.35); put(sfx, thud(150, 0.12), tk + 0.02, 0.4)   # my key turns
put(sfx, creak(0.9, 300), SH(32, 'door') + 0.1, 0.4)                                                              # the door swings open
put(sfx, chime(1319, 1.6), SH(35, 'hand') + 0.1, 0.2)
for k_ in range(10): put(sfx, chime(rng.choice([2093, 2637, 3136]), 0.5), S0(37) + 0.4 + rng.uniform(0, 1.5), 0.05)
put(sfx, note(NOTE(7), 0.15, 'pluck'), wt(38, 'sale') + 0.1, 0.5); put(sfx, note(NOTE(12), 0.4, 'pluck'), wt(38, 'sale') + 0.25, 0.5)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
