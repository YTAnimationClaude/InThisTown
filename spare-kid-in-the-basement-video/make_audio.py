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
bed(0.3, S0(3) - 0.1, 84, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.36)                                                     # one scream for your whole life
bed(S0(3), S0(8) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 1, 4, 1], 0.4)                                                   # Dash and the spider
drone(S0(8), S0(11) - 0.1, (-24, -17, -12, -5), 0.4); bed(S0(8) + 0.3, S0(11) - 0.2, 66, HERO, [2, None, None, 3, None, 2, None, None], 0.22, bass=False)   # save it for something that matters
bed(S0(11), S0(13) - 0.15, 92, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.32, bass=False)                       # the rabbit and the old mill
bed(S0(14), S0(19) - 0.1, 62, TENSE, [2, None, None, 3, None, 2, None, None], 0.26, bass=False); drone(S0(14), S0(19) - 0.1, (-27, -20, -15), 0.35)   # down in the dark
drone(S0(19), S0(20) - 0.05, (-24, -17, -12, -8), 0.5)                                                                # the biggest breath
bed(S0(21) + 0.2, S0(28) - 0.1, 104, HERO, [0, 2, 1, 2, 0, 2, 4, 2], 0.4)                                            # the whole town comes running
bed(S0(28), wt(28, 'bedtime') - 0.1, 96, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.34)                          # a hero
drone(S0(29) - 0.3, S0(34) - 0.1, (-29, -22, -17, -16), 0.42)                                                        # something at the window
drone(S0(34), S0(36) - 0.1, (-24, -17, -12), 0.4); bed(S0(35) + 0.2, S0(36) - 0.2, 58, HERO, [2, None, None, 3, None, 2, None, None], 0.2, bass=False)   # Mom
drone(S0(36), DUR - 0.2, (-29, -22, -17, -16), 0.42); bed(S0(37), DUR - 1.4, 54, TENSE, [2, None, None, None, 3, None, None, None], 0.18, bass=False)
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
# the rule
put(sfx, pop(880), SH(0, 'one') + 0.25, 0.3)
put(sfx, whoosh(0.9, 300, 2400), S0(1) + 0.05, 0.35); put(sfx, whoosh(0.9, 250, 1800), SH(1, 'hears') + 0.2, 0.25)
steps(SH(1, 'everybody'), S0(2) - 0.1, 0.16, 0.2, 110)
# Dash and the spider
put(sfx, whoosh(0.8, 500, 3000), SH(3) + 0.1, 0.35); put(sfx, sweep(1100, 1500, 0.9), SH(3) + 0.1, 0.12)
for k_ in range(6): put(sfx, tick(), SH(3, 'really') + 0.15 + k_ * 0.09, 0.15)                                             # tiny spider legs
steps(S0(5), SH(5, 'Grandma'), 0.16, 0.2, 110); steps(SH(5, 'Grandma'), S0(6) - 0.1, 0.31, 0.16, 70)                       # running; slippers shuffle
put(sfx, breath(0.7), wt(7, 'air') - 0.1, 0.35)
put(sfx, chime(988, 1.2), wt(9, 'matters') + 0.1, 0.22)
# the rabbit, the mill
steps(S0(11) + 0.1, S0(12) - 0.1, 0.36, 0.12, 120)
for tt in np.arange(SH(12, 'floor') + 0.2, SH(12, 'Except'), 0.9): put(sfx, creak(0.5, 300), tt, 0.18)
steps(SH(12, 'Except') + 0.1, S0(13) - 0.15, 0.36, 0.12, 120)
put(sfx, crack(), SH(13) + 0.85, 0.85)                                                         # Milo turns at 0.9 s into the shot
put(sfx, rain(1.2) * 0.4, wt(14, 'fallen'), 0.25)                                               # dust and splinters
for tt in np.arange(S0(14) + 0.5, S0(16), 2.3): put(sfx, thud(140, 0.12) * 0.3, tt, 0.25)       # drips in the pit
steps(S0(16), wt(16, 'first'), 0.18, 0.18, 110)
put(sfx, creak(0.7, 260), wt(17, 'lay') + 0.1, 0.25)
for k_, tt in enumerate(np.arange(S0(18) + 0.2, S0(19) - 0.2, 0.55)): put(sfx, creak(0.45, 240 - k_ * 12), tt, 0.25 + 0.05 * k_)
put(sfx, breath(1.4), wt(19, 'breath') - 0.2, 0.5)
# the scream: its echo rolls over the field (a delayed, softened copy of the voice line)
echo_t0, echo_t1 = S0(20), LN[20]['end']
put(sfx, thud(45, 1.2), S0(20) + 0.02, 0.6); put(sfx, whoosh(1.6, 200, 1600), S0(20) + 0.3, 0.4)
put(sfx, whoosh(1.4, 250, 2000), S0(21) + 0.1, 0.3); put(sfx, whoosh(1.4, 200, 1600), SH(21, 'rooftops') + 0.1, 0.25)
steps(SH(21, 'whole'), S0(23), 0.12, 0.22, 110)
# the rescue
put(sfx, clank(), wt(23, 'ladder') + 0.1, 0.45); put(sfx, clank(), wt(23, 'ladder') + 0.45, 0.3)
put(sfx, rustle(0.5), wt(23, 'rope') - 0.05, 0.45)
for tt in np.arange(SH(23, 'Mom') + 0.3, S0(24) - 0.1, 0.55): put(sfx, knockw(300), tt, 0.25)
for tt in np.arange(S0(24) + 0.2, SH(24, 'Muddy') - 0.1, 0.5): put(sfx, knockw(320), tt, 0.25)
put(sfx, chime(1319, 1.0), wt(25, 'rabbit') + 0.1, 0.25)
r_ = np.random.default_rng(8)
for tt in np.arange(S0(26), S0(27) - 0.2, 0.035): put(sfx, clap1(), tt + r_.random() * 0.03, 0.18 * min(1, (S0(27) - tt) / 1.2))
put(sfx, chime(1047, 1.4), wt(28, 'hero') + 0.1, 0.25)
# night
crickets(S0(29) - 0.4, DUR - 0.3, 0.06)
taps(SH(29, 'tapped'), SH(30), 2.6, 0.55)
taps(SH(33), SH(34), 1.2, 0.35)                                                                   # it keeps tapping while I understand
put(sfx, breath(0.9), wt(32, 'air') - 0.1, 0.4)
tD = SH(34, 'door'); put(sfx, creak(1.0, 210), tD + 0.1, 0.45); put(sfx, knockw(200), tD + 0.02, 0.2)   # the door swings in the first half of the shot
for tt in np.arange(S0(35) + 0.1, SH(35, "didn't") - 0.1, 0.62): put(sfx, thud(85, 0.14), tt, 0.12)  # Mom's soft steps
put(sfx, rustle(0.6), SH(35, 'lay') + 0.3, 0.3)
taps(SH(36, 'taps'), SH(37), 1.4, 0.45)
taps(SH(37), SH(37, 'hold'), 1.0, 0.35); taps(SH(37, 'quiet'), DUR - 0.3, 0.8, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
if voice.ndim > 1: voice = voice.mean(axis=1)
seg = voice[int(echo_t0 * SR):int(echo_t1 * SR)].copy(); seg = np.convolve(seg, np.ones(12) / 12, 'same')
echo = np.zeros(N)
for k_, (dl, g) in enumerate([(0.38, 0.32), (0.8, 0.2), (1.3, 0.12), (1.9, 0.07)]): i0 = int((echo_t0 + dl) * SR); echo[i0:i0 + len(seg)] += seg[:max(0, N - i0)] * g
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx + echo
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
