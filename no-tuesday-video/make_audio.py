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
TM = wt(11, 'morning'); TW = wt(30, 'Wednesday'); TN = wt(8, 'Monday')
bed(0.3, S0(3) - 0.1, 96, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                                    # Monday, Wednesday, Thursday: a bouncy town tune
bed(S0(3), S0(8) - 0.1, 88, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.36, bass=False)                           # asking Mom, Zara's theory, Dash's giant
bed(S0(8), TN - 0.1, 100, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.4)                                                     # the plan
bed(TN, S0(10) - 0.1, 66, SNEAK, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)                          # Monday night, waiting
drone(S0(10), TM - 0.1, (-29, -22, -17, -11), 0.5)                                                                  # heavy eyes
drone(TM, S0(14) - 0.2, (-24, -17, -12, -8), 0.42)                                                                  # Tuesday: an empty, quiet morning
bed(S0(16), S0(20) - 0.1, 84, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.3, bass=False)                         # the mailman
bed(S0(20), S0(27) - 0.1, 76, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.34)                                    # one quiet day: benches and ducks
drone(S0(27), S0(29) - 0.1, (-24, -17, -12), 0.4); bed(S0(27) + 0.3, S0(29) - 0.2, 64, HERO, [2, None, None, 3, None, 2, None, None], 0.26, bass=False)   # sunset at the gate
drone(S0(29), TW - 0.1, (-27, -20, -15), 0.4)                                                                       # asleep
bed(TW, S0(31) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)                                                   # Wednesday: everything back to normal
bed(S0(31), S0(34) - 0.1, 90, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.34)                                    # Dash's funny look
drone(S0(34), S0(35) - 0.1, (-24, -17, -12, -5), 0.4); bed(S0(34) + 0.2, S0(35) - 0.2, 66, HERO, [2, None, None, 3, None, 2, None, None], 0.26, bass=False)  # the cap
bed(S0(35), DUR - 1.6, 80, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.34, bass=False)
drone(DUR - 2.4, DUR - 0.2, (-24, -17, -12), 0.45)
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
def crickets(t0, t1, vol=0.12):
    r = np.random.default_rng(11); t = t0
    while t < t1:
        f = 4200 + r.random() * 900
        for k_ in range(3): n = int(0.035 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.035) ** 2, t + k_ * 0.06, vol)
        t += 0.35 + r.random() * 0.5
def whistle(t0, notes, beat=0.22, vol=0.22):                                                    # the mailman's little tune
    t = t0
    for nn in notes:
        if nn is not None:
            f = NOTE(nn + 24); n = int(beat * 0.95 * SR); tt = np.arange(n) / SR
            put(sfx, np.sin(2 * np.pi * f * tt + 0.004 * f * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.03) * np.minimum(1, (beat * 0.95 - tt) / 0.05), t, vol)
        t += beat
def rustle(dur=0.4, vol=0.25): n = int(dur * SR); x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); t = np.arange(n) / SR; return y * np.abs(np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / dur) * vol * 4
def scribble(t0, t1, vol=0.12):
    for tt in np.arange(t0, t1, 0.16): put(sfx, rustle(0.12, 1), tt, vol)
def beep(f=2600): n = int(0.09 * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (0.09 - t) / 0.01)
def clank(): return knockw(420) + 0.6 * knockw(640)
def boxdoor(t_open, t_close=None):                                                              # the little door: a creak open, a soft clank shut
    put(sfx, creak(0.4, 520), t_open, 0.3)
    if t_close is not None: put(sfx, creak(0.5, 470), t_close, 0.25); put(sfx, clank(), t_close + 0.72, 0.5)
def flagup(t0, dur=0.6): put(sfx, sweep(380, 900, dur), t0, 0.18); put(sfx, tick(), t0 + dur, 0.5)
def quack(f0=520, dur=0.2):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1.15 - 0.45 * t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sign(np.sin(ph)) * 0.5 + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph); y = y - np.convolve(y, np.ones(6) / 6, 'same') * 0.6
    return y * np.minimum(1, t / 0.01) * np.exp(-t / (dur * 0.45))
def snap(): return knockw(900) * 0.8
# Monday: town life
steps(0.3, S0(1) - 0.2, 0.42, 0.12)
put(sfx, pop(700), wt(1, 'calendar'), 0.2); put(sfx, pop(760), wt(1, 'bakery'), 0.2); put(sfx, pop(820), wt(1, 'school'), 0.2)
put(sfx, chime(1568, 0.5), wt(7, 'Giants'), 0.25)
# Monday night: crickets, the watch
crickets(TN, TM - 0.2)
put(sfx, beep(), wt(9, 'Ten'), 0.35); put(sfx, beep(), wt(9, 'Ten') + 0.14, 0.35)
put(sfx, beep(), wt(9, 'Eleven'), 0.35); put(sfx, beep(), wt(9, 'Eleven') + 0.14, 0.35)
for k_ in range(3): put(sfx, beep(3100), wt(9, 'Eleven', 1) + k_ * 0.14, 0.4)
put(sfx, pop(1200), wt(10, 'pinched') + 0.2, 0.35)
for k_ in range(4): put(sfx, sweep(500 - k_ * 40, 380 - k_ * 40, 0.25), wt(10, 'counted') + 0.2 + k_ * 0.35, 0.05)      # sleepy counting
put(sfx, whoosh(0.9, 200, 1400), TM - 0.5, 0.35)
# Tuesday morning: birds, then silence; a clock that stops
for k_, tt in enumerate(np.arange(TM, TM + 2.4, 0.55)): put(sfx, sweep(2600 + 300 * (k_ % 3), 3600, 0.12), tt, 0.12)
for tt in np.arange(S0(12), wt(12, 'clock') - 0.1, 0.5): put(sfx, tick(), tt, 0.25)
put(sfx, whoosh(1.2, 120, 500), S0(13), 0.15)
# the mailman whistling down the middle of the road
whistle(S0(14) + 0.4, [7, 9, 11, 12, None, 11, 9, 7, None, 4, 7, None, 9, 7, None, 12, 11, 9, 7], 0.24, 0.24)
steps(S0(15), S0(16), 0.42, 0.18)
# the bench, the ducks, Gerald
put(sfx, thud(90, 0.3), S0(20) + 0.1, 0.35); put(sfx, thud(150, 0.12), wt(20, 'patted'), 0.3); put(sfx, thud(150, 0.12), wt(20, 'patted') + 0.22, 0.3)
put(sfx, sweep(420, 180, 1.6) * 0.5, wt(23, 'sigh'), 0.25)
for tt, f_ in ((wt(22, 'quiet') + 0.4, 520), (wt(23, 'sigh') + 1.2, 560)): put(sfx, quack(f_), tt, 0.25)
for k_, tt in enumerate((wt(25, 'ducks'), wt(25, 'ducks') + 0.35, wt(25, 'knew') + 0.1, wt(25, 'knew') + 0.45, wt(25, 'knew') + 0.8, wt(25, 'theirs') - 0.2)): put(sfx, quack(480 + 50 * (k_ % 3)), tt, 0.3)
for k_ in range(6): put(sfx, rustle(0.12, 1), S0(25) + 0.4 + k_ * 0.12, 0.18)                                      # breadcrumbs
put(sfx, quack(430, 0.28), wt(26, 'Gerald') + 0.25, 0.4); put(sfx, snap(), wt(26, 'bites') + 0.15, 0.6); put(sfx, quack(400, 0.32), wt(26, 'bites') + 0.3, 0.45)
# sunset, the gate, sleep
steps(S0(27), wt(27, 'stopped') + 0.2, 0.42, 0.15)
put(sfx, chime(1047, 1.2), wt(28, 'secret'), 0.2)
crickets(wt(29, 'night'), TW - 0.2, 0.08)
# Wednesday: noise again
steps(wt(30, 'Neighbours'), S0(31), 0.3, 0.2); put(sfx, whoosh(0.6, 300, 2000), TW - 0.2, 0.25)
for k_ in range(5): put(sfx, sweep(900 + 200 * k_, 1500 + 150 * k_, 0.18), wt(30, 'Neighbours') + 0.4 + k_ * 0.33, 0.06)     # far-off kids
put(sfx, chime(1319, 0.9), wt(33, 'no'), 0.25)
whistle(S0(34) + 0.3, [12, 11, 9, 7, None, 9, 11, 12], 0.24, 0.16); steps(S0(34), S0(35) - 0.1, 0.42, 0.14)
put(sfx, pop(880), wt(34, 'touched') + 0.35, 0.3)
# Monday night again: the sandwich, the mailbox, Gerald
crickets(S0(35), DUR - 0.3, 0.1)
boxdoor(wt(35, 'leave') - 0.2, wt(35, 'mailbox') + 0.4); put(sfx, rustle(0.4), wt(35, 'sandwich') + 0.2, 0.45)
put(sfx, quack(450, 0.26), wt(35, 'Gerald') + 0.3, 0.4); put(sfx, quack(470, 0.22), wt(35, 'everything') + 0.5, 0.35)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
