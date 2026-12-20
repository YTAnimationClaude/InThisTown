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
MIN = [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-4, 0, 3]]; EERIE = [[-3, 0, 3], [-3, 0, 3], [-4, -1, 3], [-6, -3, 1]]; WARM = [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]]
bed(0.3, S0(3) - 0.1, 70, MIN, [0, 2, 4, 2, 1, 2, 3, 2], 0.3, bass=False); drone(0.3, S0(3) - 0.1, (-27, -15), 0.3)      # a music box that lost its Christmas
bed(S0(3), S0(6) - 0.1, 92, MIN, [0, None, 2, None, 1, None, 2, None], 0.26)                                          # the grown-ups go quiet
bed(S0(6), S0(9) - 0.1, 84, EERIE, [0, None, None, 2, None, 1, None, None], 0.24, bass=False); drone(S0(6), S0(12) - 0.1, (-27, -20, -15), 0.32)   # the sneak, the basement
bed(S0(9), S0(12) - 0.1, 62, EERIE, [2, None, None, 3, None, 2, None, None], 0.2, bass=False)                         # the box, the bell, the paper
drone(S0(12), S0(18) - 0.1, (-29, -22, -17, -16), 0.4); bed(S0(13), S0(18) - 0.2, 56, EERIE, [2, None, None, None, 3, None, None, None], 0.18, bass=False)   # the barn and the cage
bed(S0(18), S0(21) - 0.1, 66, MIN, [0, None, 2, None, 4, None, 2, None], 0.22, bass=False); drone(S0(18), S0(21) - 0.1, (-24, -17), 0.28)   # Grandma goes white
drone(S0(21), S0(25) - 0.1, (-29, -22, -17, -16), 0.42); bed(S0(21), S0(25) - 0.2, 52, EERIE, [2, None, None, 3, None, None, 1, None], 0.18, bass=False)   # 1976
bed(S0(25), S0(28) - 0.15, 72, MIN, [0, 2, 1, 2, 0, 2, 4, 2], 0.24, bass=False); drone(S0(25), S0(28) - 0.15, (-24, -17, -12), 0.3)   # up Hollow Hill
bed(S0(28), S0(31) - 0.1, 76, WARM, [0, None, 2, None, 1, None, 4, None], 0.26, bass=False)                           # one present
bed(S0(31), S0(33) - 0.1, 84, WARM, [0, 2, 1, 2, 0, 1, 4, 1], 0.3)
bed(S0(33), S0(34) - 0.1, 100, WARM, [0, 2, 1, 2, 0, 2, 4, 2], 0.38)                                                  # everyone laughs
bed(S0(34), DUR - 1.2, 76, WARM, [0, None, 2, None, 4, None, 2, None], 0.28, bass=False); drone(S0(34), DUR - 0.2, (-24, -17, -12), 0.32)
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
def slot(t0): put(sfx, rustle(0.25), t0 - 0.15, 0.5); put(sfx, knockw(520), t0 + 0.02, 0.25)          # a letter into a mailbox slot
def pageturn(t0, vol=0.45): put(sfx, rustle(0.35), t0, vol)
# shot start times, as shots.js computes them (S: word start - 0.05, or line start - 0.06)
def SH(i, word=None, nth=0): return wt(i, word, nth) - 0.05 if word else S0(i) - 0.06
def taps(t0, t1, sp, vol=0.5):                                                                 # the finger lands at local t = (n + 0.09) / sp (tapK in shots.js)
    n = 0
    while t0 + (n + 0.09) / sp < t1 - 0.05: put(sfx, glass(), t0 + (n + 0.09) / sp, vol); n += 1
def glass(): n = int(0.11 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 1850 * t) * 0.5 + np.sin(2 * np.pi * 3100 * t) * 0.3 + 0.4 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.03)
def clap1(): n = int(0.07 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(4) / 4, 'same')) * np.exp(-t / 0.012) * 2
def crack():
    y = np.zeros(int(0.9 * SR)); r = np.random.default_rng(5)
    for k_ in range(9): put_ = int((k_ * 0.045 + r.random() * 0.02) * SR); n = int(0.06 * SR); t = np.arange(n) / SR; y[put_:put_ + n] += r.standard_normal(n) * np.exp(-t / 0.01) * (1 - k_ / 12)
    th = thud(55, 0.8); y[:len(th)] += th * 0.8
    return y
def breath(dur=1.0): n = int(dur * SR); x = rng.standard_normal(n); y = np.convolve(x, np.ones(30) / 30, 'same') * 4; t = np.arange(n) / SR; return y * np.sin(np.pi * t / dur) ** 2
def jingle(dur=0.7, seed=1, n_=9):                                                          # a sleigh bell: little bright strikes, each with a fast decay
    y = np.zeros(int((dur + 0.5) * SR)); r = np.random.default_rng(seed)
    for k_ in range(n_):
        f = 2600 + r.random() * 1400; n = int(0.4 * SR); t = np.arange(n) / SR; i0 = int(r.random() * dur * SR)
        s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t / 0.07) * (0.6 + 0.4 * r.random())
        y[i0:i0 + n] += s[:len(y) - i0]
    return y
def ring(t0, t1, every=0.16, vol=0.4, seed=3):
    for k_, tt in enumerate(np.arange(t0, t1, every)): put(sfx, jingle(0.12, seed + k_, 3), tt, vol)
def snowsteps(t0, t1, every=0.42, vol=0.16):
    for tt in np.arange(t0, t1, every): put(sfx, rustle(0.14, 1), tt, vol); put(sfx, thud(80, 0.1), tt, vol * 0.3)
def wind(t0, t1, vol=0.18): put(sfx, whoosh(t1 - t0, 120, 700) if t1 - t0 < 3 else rain(t1 - t0) * 0.6, t0, vol)
def chainclink(t0, k=3):
    for j in range(k): put(sfx, clank(), t0 + j * 0.11, 0.2 - j * 0.04); put(sfx, glass(), t0 + j * 0.11, 0.1)
# the rule: a cold town
for tt in np.arange(0.2, S0(3) - 1.0, 2.6): put(sfx, whoosh(2.4, 150, 900), tt, 0.16)
put(sfx, thud(55, 0.6), SH(1, 'presents') + 0.1, 0.35)
put(sfx, tick(), SH(1, 'school') + 0.2, 0.2)
put(sfx, knockw(700), SH(3) + 0.4, 0.2)                                                        # a spoon on a bowl
snowsteps(SH(4) + 0.1, SH(5), 0.62, 0.12)
# the basement
snowsteps(SH(6, 'Zara'), SH(6, 'basement'), 0.38, 0.14)
put(sfx, creak(1.0, 230), SH(6, 'basement') + 0.1, 0.4); put(sfx, thud(70, 0.3), SH(6, 'basement') + 1.0, 0.3)   # the hatch
for k_, tt in enumerate(np.arange(S0(7) + 0.2, SH(7, 'everything') - 0.1, 0.52)): put(sfx, creak(0.35, 260 + 15 * (k_ % 3)), tt, 0.2)   # the stairs
for tt in np.arange(SH(7, 'everything'), S0(12), 2.7): put(sfx, thud(150, 0.1) * 0.3, tt, 0.2)   # drips in the dark
put(sfx, rustle(0.5), SH(9, 'found') + 0.1, 0.3)
put(sfx, jingle(0.5, 7), wt(10, 'sleigh') + 0.05, 0.45)
put(sfx, rustle(0.6), wt(10, 'newspaper') + 0.05, 0.4)
put(sfx, breath(0.8), SH(11, 'Children') - 0.3, 0.3)
# the barn on Hollow Hill
wind(S0(12), S0(14), 0.22); snowsteps(S0(12) + 0.1, S0(13) - 0.1, 0.4, 0.16)
chainclink(SH(13, 'somebody') + 0.3, 4)
put(sfx, creak(1.3, 180), S0(14) + 0.1, 0.35)                                                  # the big door stands open
put(sfx, buzz(0.5, 60) * 0.3, SH(14, 'lights') + 0.1, 0.2)
put(sfx, thud(48, 1.0), wt(16, 'June') - 0.05, 0.45)
put(sfx, thud(42, 1.2), wt(17, "grandma's") + 0.25, 0.5)
# Grandma
for tt in np.arange(S0(18) + 0.2, SH(18, 'when') - 0.1, 0.33): put(sfx, tick() * 0.4, tt, 0.12)   # knitting needles
put(sfx, jingle(0.45, 11), wt(18, 'lap') + 0.05, 0.45)
put(sfx, sweep(900, 260, 1.4), SH(19, 'white') + 0.05, 0.12)
# 1976
for tt in np.arange(S0(21) + 0.1, SH(21, 'Christmas'), 0.2): put(sfx, rustle(0.12, 1), tt, 0.12)   # running kids
put(sfx, clank(), SH(21, 'worked') + 0.1, 0.4); put(sfx, thud(50, 0.9), SH(21, 'worked') + 0.15, 0.5)   # the trap shuts
put(sfx, creak(1.4, 170), S0(23) + 0.2, 0.3)
wind(SH(23, 'never'), SH(23, 'anyone'), 0.18)
put(sfx, thud(60, 0.8), SH(24) + 0.6, 0.45); put(sfx, rustle(0.8), SH(24) + 0.6, 0.3)          # the felled tree
# Hollow Hill at night
wind(S0(25), S0(28) - 0.3, 0.16)
snowsteps(S0(25) + 0.1, SH(25, 'Zara') - 0.1, 0.4, 0.16)
ring(SH(26, 'rang') + 0.3, SH(26, 'Once') - 0.1, 0.15, 0.5, 20)
dO = SH(27) - SH(26, 'Once'); ring(SH(26, 'Once') + 0.25, SH(26, 'Once') + dO * 0.5 - 0.1, 0.15, 0.45, 40); ring(SH(26, 'Once') + dO * 0.5 + 0.2, SH(27) - 0.1, 0.15, 0.45, 60)
ring(SH(27) + 0.3, SH(27, 'Santa') - 0.05, 0.15, 0.5, 80); ring(SH(27, 'Santa'), S0(28) - 0.2, 0.15, 0.35, 100)
for k_ in range(4): put(sfx, jingle(0.6, 200 + k_), SH(27, 'Santa') + 0.6 + k_ * 0.35, 0.18 - 0.035 * k_)   # it rings back from far away
# the morning
put(sfx, rustle(0.6), SH(28) + 0.3, 0.12)
put(sfx, chime(1319, 1.0), wt(29, 'present') + 0.1, 0.2)
put(sfx, rustle(0.4), SH(30) + 0.3, 0.25)
put(sfx, rustle(0.7), SH(31) + 0.4, 0.4); put(sfx, rustle(0.5), SH(31, 'hands') + 0.2, 0.35)
put(sfx, creak(0.4, 620), SH(32, 'little') + 0.3, 0.25)
r_ = np.random.default_rng(8)
for tt in np.arange(SH(33, 'everyone') + 0.3, S0(34) - 0.2, 0.04): put(sfx, clap1(), tt + r_.random() * 0.03, 0.16 * min(1, (S0(34) - tt) / 1.0))
put(sfx, jingle(0.8, 300), SH(34, 'every') + 0.2, 0.3)
for k_ in range(6): put(sfx, jingle(0.7, 400 + k_), SH(34, 'Just') + 0.9 + k_ * 0.32, 0.22 * (1 - k_ / 7))   # far away, sleigh bells
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
if voice.ndim > 1: voice = voice.mean(axis=1)
echo = np.zeros(N)
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx + echo
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
