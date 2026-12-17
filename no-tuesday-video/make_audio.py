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
T13 = wt(13, 'went'); T33 = wt(33, 'switched') + 0.1
bed(0.3, S0(5) - 0.1, 88, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                                  # the house that isn't there: a curious tiptoe tune
bed(S0(5), S0(9) - 0.1, 84, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)                        # at home, asking around
bed(S0(9), wt(9, 'Friday') - 0.1, 96, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.42)                                       # the plan
bed(wt(9, 'Friday'), T13 - 0.2, 70, SNEAK, [0, None, None, 2, None, 1, None, None], 0.32, bass=False)              # Friday night behind the hedge
drone(T13 - 0.2, wt(16, 'sun') - 0.1, (-29, -22, -17, -11), 0.55)                                                 # the flag goes up by itself
bed(wt(16, 'sun'), S0(22) - 0.1, 92, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.3, bass=False)                # dawn and the mailman
bed(S0(22), S0(25) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)                                              # writing the letter, running away
drone(S0(25), S0(26) - 0.1, (-27, -20, -15), 0.5)                                                                 # a sleepless night
bed(S0(26), S0(28) - 0.1, 90, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.36)                                  # a new letter
drone(S0(28), T33 - 0.05, (-24, -17, -12, -5), 0.45); bed(S0(28) + 0.4, T33 - 0.4, 60, TENSE, [2, None, None, 3, None, 2, None, None], 0.26, bass=False)   # the house writes back
drone(T33, S0(36) - 0.1, (-24, -17, -12, -8), 0.5); bed(T33 + 0.6, S0(36) - 0.2, 66, HERO, [2, None, None, 3, None, 2, None, None], 0.28, bass=False)    # the porch light
bed(S0(36), DUR - 1.6, 80, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.36)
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
# morning deliveries
steps(0.2, S0(1) - 0.3, 0.42, 0.18)
steps(S0(2), wt(2, 'opens') - 0.3, 0.42, 0.18)
boxdoor(wt(2, 'opens') + 0.1, wt(2, 'closes') + 0.35); put(sfx, rustle(0.35), wt(2, 'letter') - 0.1, 0.5)
boxdoor(wt(4, 'morning') + 0.0)
put(sfx, rustle(0.35), wt(6, 'write'), 0.4)
put(sfx, chime(1760, 0.6), wt(7, 'winked'), 0.3)
# Friday night
crickets(wt(9, 'Friday'), wt(16, 'sun') + 0.6)
put(sfx, tick(), wt(9, 'flashlight') + 0.2, 0.8)                                                # flashlight click
put(sfx, rustle(0.5), wt(9, 'snacks'), 0.5)
for w_ in ('Ten', 'Eleven'): put(sfx, beep(), wt(12, w_), 0.35); put(sfx, beep(), wt(12, w_) + 0.14, 0.35)
for k_ in range(4): put(sfx, rustle(0.18, 1), wt(12, 'Dash') + 0.1 + k_ * 0.22, 0.35)
put(sfx, beep(3100), S0(13) + 0.3, 0.4); put(sfx, beep(3100), S0(13) + 0.44, 0.4)
flagup(T13, 0.75)
put(sfx, whoosh(0.8, 200, 900), wt(14, 'wind') - 0.2, 0.12)
# dawn: birds, the mailman whistling
for k_, tt in enumerate(np.arange(wt(16, 'sun'), wt(16, 'sun') + 3.0, 0.55)): put(sfx, sweep(2600 + 300 * (k_ % 3), 3600, 0.12), tt, 0.12)
whistle(wt(16, 'mailman') - 0.2, [7, 9, 11, 12, None, 11, 9, 7, None, 4, 7, None, 9, 7])
steps(wt(16, 'mailman'), S0(17) + 0.2, 0.42, 0.18)
boxdoor(wt(17, 'opened') + 0.25); put(sfx, rustle(0.4), wt(17, 'took') + 0.15, 0.5); put(sfx, rustle(0.4), wt(17, 'put') + 0.4, 0.5)
put(sfx, pop(900), wt(21, 'tipped') + 0.3, 0.3)
whistle(wt(21, 'walked') - 0.1, [12, 11, 9, 7, None, 9, 11, 12], 0.24, 0.16); steps(wt(21, 'walked'), EL(21), 0.42, 0.15)
# the kids' letter
scribble(wt(22, 'Zara'), wt(22, 'Dash') - 0.1); scribble(wt(22, 'Dash'), wt(22, 'I') - 0.1, 0.1)
boxdoor(S0(24) - 0.3, wt(24, 'box') + 0.45); put(sfx, rustle(0.3), wt(24, 'box'), 0.45); flagup(wt(24, 'flag') + 0.05, 0.5)
steps(wt(24, 'ran'), S0(25) - 0.1, 0.17, 0.25, 110)
put(sfx, whoosh(0.7, 150, 700), wt(25, 'saw') - 0.1, 0.2); put(sfx, sweep(300, 820, 0.5), wt(25, 'saw') + 0.1, 0.12)
# the reply
steps(S0(26), wt(26, 'letter') - 0.4, 0.38, 0.16)
boxdoor(wt(26, 'letter') - 0.15); put(sfx, rustle(0.4), wt(26, 'new') + 0.1, 0.5)
put(sfx, rustle(0.6), S0(28) - 0.1, 0.5)
put(sfx, chime(1047, 1.2), wt(30, 'tulips'), 0.3)
# the porch light
put(sfx, tick(), T33, 1.0); put(sfx, buzz(0.12, 120), T33 + 0.02, 0.35)
hum = buzz(DUR - T33 - 0.3, 60) * 0.25; put(sfx, hum * np.minimum(1, np.arange(len(hum)) / SR / 0.3), T33 + 0.1, 0.12)
put(sfx, chime(784, 1.6), T33 + 0.15, 0.35)
for tt in np.arange(S0(34) + 0.1, EL(34) + 0.2, 0.62): put(sfx, thud(130, 0.12), tt, 0.12)    # tiptoe steps
boxdoor(S0(36) - 0.3, wt(36, 'Saturday') - 0.1); flagup(wt(36, 'now') - 0.1, 0.5)
steps(wt(36, 'none'), DUR - 0.5, 0.42, 0.12)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
