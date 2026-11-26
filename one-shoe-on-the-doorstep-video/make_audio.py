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
bed(S0(6), S0(14) - 0.1, 84, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.38)                                    # Grandma, Zara and Dash
bed(S0(14), S0(16) - 0.1, 100, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                              # Friday night: the shoe comes in
drone(S0(16), S0(24) - 0.1, (-27, -20, -15), 0.55); bed(S0(18), S0(23) - 0.3, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.32, bass=False)   # midnight
bed(S0(24), S0(26) - 0.2, 88, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.34, bass=False)                     # morning
drone(S0(26), S0(29) - 0.1, (-29, -22, -17), 0.6)                                                                  # one more
bed(S0(29), S0(30) - 0.2, 96, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.42)                                  # asking the whole street
drone(S0(30), DUR - 0.3, (-27, -20, -16), 0.55); bed(S0(31), DUR - 0.6, 56, TENSE, [2, None, None, 0, None, None, 1, None], 0.28, bass=False)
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
def chirp(dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 4300 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 34 * t))) * np.sin(np.pi * t / dur)
def snore(dur=1.3): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.convolve(x, np.ones(60) / 60, 'same') * 8; return y * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)) * np.sin(np.pi * t / dur) ** 2
def place(): return thud(120, 0.12) * 0.8 + pop(500) * 0.2                                                       # a shoe set down on the boards
put(sfx, thud(70, 0.3), wt(0, 'doorstep'), 0.35)
for w_ in ('sneaker', 'slipper', 'pink', 'mine'): put(sfx, place(), wt(2, w_), 0.35)
put(sfx, thud(55, 0.35), wt(3, 'boot'), 0.5)
for k_, w_ in enumerate(('him', 'mother')): put(sfx, place(), wt(4, w_), 0.3)
put(sfx, creak(0.7, 300), wt(14, 'opened') + 0.1, 0.45)                                        # the front door
put(sfx, place(), wt(14, 'took') + 0.1, 0.3)
for tt in np.arange(S0(16), wt(17, 'stopped'), 0.55): put(sfx, chirp(0.3), tt + 0.1 * np.sin(tt * 7), 0.12)   # crickets, until they stop
for k_ in range(2): put(sfx, snore(1.2), wt(116, 'snoring') - 0.4 + k_ * 1.4, 0.25)
for k_ in range(3): put(sfx, tick(), wt(116, 'tick', k_), 0.6)
tf = wt(17, 'porch') - 0.05; [put(sfx, buzz(0.1), tf + o, 0.6) for o in (0.25, 0.5, 0.8)]   # the porch light flickers (shot timing in shots.js)
fs0 = wt(18, 'footsteps'); fs1 = wt(19, 'stopped') + 0.1
for tt in np.arange(fs0, fs1, 0.95): put(sfx, thud(85, 0.2), tt, 0.32 + 0.25 * (tt - fs0) / max(1, fs1 - fs0))   # slow, coming closer
put(sfx, thud(60, 0.5), wt(20, 'two'), 0.35)
for tt in np.arange(wt(22, 'footsteps'), wt(22, 'gone'), 0.95): put(sfx, thud(85, 0.2), tt, 0.45 * (1 - (tt - wt(22, 'footsteps')) / max(1, wt(22, 'gone') - wt(22, 'footsteps'))))   # going away
put(sfx, creak(0.6, 340), S0(24) + 0.1, 0.35)
for w_ in ('sneaker', 'slipper', 'pink'): put(sfx, pop(1000), wt(25, w_), 0.3)
put(sfx, thud(50, 0.6), wt(26, 'more'), 0.6); put(sfx, sweep(330, 165, 0.8), wt(26, 'more'), 0.25)
put(sfx, place(), wt(30, 'tried') + 0.2, 0.3)
put(sfx, chime(523, 1.6), wt(32, 'warm'), 0.4); put(sfx, chime(554, 1.6), wt(32, 'warm') + 0.08, 0.25)
put(sfx, place(), wt(34, 'first') + 0.15, 0.4)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
