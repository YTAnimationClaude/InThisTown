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
bed(0.3, S0(13) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.45)                                              # a school year of carrying eggs
bed(S0(13), S0(15) - 0.1, 84, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.36)                                # by spring the eggs feel different
drone(S0(15), S0(18) - 0.1, (-24, -17, -12), 0.4); bed(S0(15) + 0.2, S0(18) - 0.3, 96, HERO, [0, None, 2, None, 1, None, 2, None], 0.3)   # the assembly
drone(S0(18), S0(21) - 0.1, (-27, -20, -15), 0.5)                                                               # tap. tap-tap. a crack
bed(S0(21), S0(26) - 0.1, 112, HERO, [0, 2, 1, 3, 0, 2, 4, 2], 0.45)                                            # everything hatches
drone(S0(26), S0(28) - 0.1, (-27, -20, -16), 0.5); bed(S0(26) + 0.3, S0(28) - 0.2, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.28, bass=False)   # only Dash's egg
bed(S0(28) + 1.2, S0(35) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                     # a duck, all summer
drone(S0(35), DUR - 0.3, (-24, -17, -12), 0.35); bed(S0(35) + 0.3, DUR - 0.8, 80, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.3, bass=False)   # roll call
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
def scratch(dur=0.22): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t))
page = lambda: whoosh(0.4, 900, 5000)
def peep(f=3400): n = int(0.09 * SR); t = np.arange(n) / SR; f_ = f * (1 + 0.35 * t / 0.09); ph = 2 * np.pi * np.cumsum(f_) / SR; return np.sin(ph) * np.sin(np.pi * t / 0.09) ** 1.2
def peeps(t0, t1, per_s, vol, seed=5):
    r = np.random.default_rng(seed); tt = t0
    while tt < t1: put(sfx, peep(2800 + r.random() * 1600), tt, vol * (0.6 + 0.4 * r.random())); tt += r.exponential(1 / per_s)
def tapq(f=1500): n = int(0.06 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.012)
def crack(dur=0.3): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(2) / 2, 'same'); g = (rng.random(n) < 0.02) * 1.0; g = np.convolve(g, np.exp(-np.arange(200) / 30), 'same'); return y * (0.3 + g) * np.exp(-t / (dur * 0.6))
def quack(dur=0.3, f0=430):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 - 0.3 * t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k * np.exp(-((k * f0 - 1150) / 600) ** 2) * 3 for k in range(1, 12))
    return y * np.minimum(1, t / 0.012) * np.exp(-t / (dur * 0.45)) * (1 + 0.4 * np.sin(2 * np.pi * 30 * t))
def cluck(): n = int(0.11 * SR); t = np.arange(n) / SR; f = 520 * (1 - 0.3 * t / 0.11); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.5) * np.exp(-t / 0.04)
put(sfx, chime(988, 0.8), wt(0, 'school') + 0.1, 0.3)                                            # the school bell
for k_ in range(3): put(sfx, tapq(2400), wt(1, 'gave') + 0.25 + k_ * 0.09, 0.25)                  # eggs knock in the tray
put(sfx, tapq(1800), wt(1, 'White') - 0.05, 0.3)                                                 # the egg set down in its cup
put(sfx, thud(70, 0.3), wt(10, 'sat'), 0.25); put(sfx, pop(700), wt(10, 'Twice') + 0.45, 0.35)    # Dash, sitting
put(sfx, tapq(1300), wt(13, 'moved') + 0.07, 0.6)                                                # something moved inside
for k_ in range(4): put(sfx, tapq(1200), S0(14) + 0.2 + k_ * 0.45, 0.35)                          # push-ups
steps(wt(15, 'Mister') - 0.05, wt(15, 'Mister') + 2.0, 0.4, 0.22)                                 # up the steps
put(sfx, whoosh(0.5, 400, 3000), S0(17) + 0.05, 0.3)                                              # every egg goes up
put(sfx, tapq(1500), wt(18, 'tap') + 0.04, 0.8)                                                   # tap
for w_, o_ in (('Tap', 0.0), ('Tap-tap', 0.0), ('Tap-tap', 0.18)): put(sfx, tapq(1450), wt(19, w_) + o_, 0.7)
r_ = np.random.default_rng(9)
for k_ in range(26): put(sfx, tapq(1100 + r_.random() * 900), wt(19, 'All') + r_.random() * (LN[19]['end'] - wt(19, 'All')), 0.25 + 0.3 * r_.random())   # like the first drops of rain
put(sfx, crack(0.5), wt(20, 'crack') - 0.05, 0.55); put(sfx, pop(1500), wt(20, 'beak'), 0.45)       # the crack, the beak
for k_ in range(9): put(sfx, crack(0.25), S0(21) + 0.15 + k_ * 0.12, 0.35); put(sfx, pop(900 + k_ * 90), S0(21) + 0.3 + k_ * 0.12, 0.25)   # everyone hatches
peeps(S0(21) + 0.4, S0(25) - 0.2, 6, 0.3); peeps(wt(24, 'peeping'), wt(24, 'chick', 2), 14, 0.35, 7)   # a yard full of chicks
for k_ in range(5): put(sfx, cluck(), S0(25) + 0.3 + k_ * 0.33, 0.3)                              # hens in town
peeps(S0(26), S0(33) - 0.3, 2.5, 0.2, 11)
put(sfx, crack(0.6), wt(28, 'cracked') - 0.05, 0.55); put(sfx, pop(800), wt(28, 'out'), 0.45)
put(sfx, quack(0.22, 520), wt(28, 'beak') + 0.35, 0.5)                                             # its first little quack
steps(S0(33), wt(33, 'bed') - 0.1, 0.42, 0.2)
steps(S0(34), LN[34]['end'], 0.42, 0.2)
put(sfx, thud(120, 0.25), wt(35, 'opened') + 0.1, 0.35)                                           # the big green book
put(sfx, quack(0.32, 430), LN[36]['end'] + 0.4, 0.9)                                              # Duck? - Quack.
put(sfx, scratch(0.3), S0(37) - 0.06 + 0.15, 0.5)                                                 # ticked: present
put(sfx, chime(784, 1.4), LN[37]['end'] + 0.25, 0.3); put(sfx, chime(1175, 1.4), LN[37]['end'] + 0.45, 0.18)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
