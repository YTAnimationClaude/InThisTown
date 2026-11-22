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
S0 = lambda i: LN[i]['start']; EL = lambda i: LN[i]['end']
LULL = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]; WARM = [[5, 9, 12], [0, 4, 7], [7, 11, 14], [0, 4, 7]]
bed(0.3, S0(6) - 0.2, 76, LULL, [0, None, 2, None, 1, None, 2, None], 0.5)                                   # lullaby: pillows to the square
bed(S0(6), S0(9) - 0.2, 84, WARM, [0, None, 2, 1, None, 2, None, 1], 0.42)
bed(S0(9), S0(13) - 0.3, 100, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.42)                                               # noticing things
drone(S0(13), S0(14) - 0.1, (-27, -20, -15), 0.4)                                                                 # creeping home
bed(S0(14), S0(17) - 0.2, 66, TENSE, [0, None, None, 2, None, 1, None, None], 0.4, bass=False); drone(S0(14), S0(17) - 0.2, (-27, -22), 0.32)
bed(S0(17), S0(19) - 0.3, 112, TENSE, [0, 0, 2, 0, 1, 0, 2, 0], 0.45); drone(S0(17), S0(19) - 0.3, (-29, -22), 0.3)   # the footprints, the run
drone(S0(19), S0(20) - 0.1, (-24, -17), 0.3)
drone(S0(20), S0(24) - 0.3, (-24, -17, -12, -5), 0.42); bed(S0(20) + 0.4, S0(24) - 0.3, 64, LULL, [2, None, None, 3, None, 2, None, None], 0.36, bass=False)   # the circle of houses
bed(S0(24), S0(26) - 0.3, 72, HERO, [0, None, 2, None, 3, None, 2, 1], 0.4, bass=False); drone(S0(24), S0(26) - 0.3, (-24, -12), 0.25)
bed(S0(26), S0(28) - 0.2, 96, HAPPY, [0, None, 2, 1, 2, None, 4, 2], 0.45)
bed(S0(28), EL(28) - 0.2, 70, LULL, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False); put(music, sum(note(NOTE(x), 2.4, 'pad') for x in (0, 4, 7, 12, 16)), DUR - 2.6, 0.3)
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

def rustle(dur=0.25): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(12) / 12, 'same')) * np.sin(np.pi * t / dur) ** 2 * 0.6
def squeak(dur=0.22, f0=1500): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 9 * t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 2 * 0.5
def rip(dur=0.45): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = (x - np.convolve(x, np.ones(6) / 6, 'same')) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (40 + 160 * t / dur) * t))); return y * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.1)
def windn(dur): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 220; y = np.convolve(x, np.ones(k) / k, 'same') * 9 * (1 + 0.6 * np.sin(2 * np.pi * 0.7 * t) + 0.3 * np.sin(2 * np.pi * 1.9 * t)); return y * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8)
def bell(f=1047, dur=1.6): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t / 0.5)
def cricket(dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 34 * t) > 0.2) * np.sin(np.pi * t / dur) ** 2 * 0.4
def drip(): n = int(0.18 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (700 + 2400 * t) * t) * np.exp(-t / 0.04)
def snore(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); k = 60; y = np.convolve(x, np.ones(k) / k, 'same') * 6 * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 27 * t))); return y * np.sin(np.pi * t / dur) ** 1.5
def shh(dur=1.0): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.5) * 0.7
def chirp(f=3200): n = int(0.11 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 1.6 * t)) * np.sin(np.pi * t / 0.11) ** 2 * 0.5
def humm(f, dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * (1 + 0.1 * np.sin(2 * np.pi * 5.5 * t)) * np.minimum(1, t / 0.06) * np.minimum(1, (dur - t) / 0.12)
def crickets(t0, t1, vol=0.3):
    for tt in np.arange(t0, t1, 0.62): put(sfx, cricket(), tt + 0.1 * rng.random(), vol)
def steps(t0, t1, gap=0.3, vol=0.25, f=150):
    for tt in np.arange(t0, t1, gap): put(sfx, thud(f, 0.1), tt, vol)
steps(S0(1) + 0.3, wt(1, 'All'), 0.42, 0.14, 170); put(sfx, rustle(0.4), wt(1, 'pillows'), 0.4)
crickets(wt(1, 'And'), EL(4) + 0.2, 0.26)
for k_ in range(2): put(sfx, snore(), S0(2) + 0.1 + k_ * 1.0, 0.75)
put(sfx, tick(), wt(2, 'hat'), 0.4); put(sfx, pop(1000), wt(2, 'sunglasses'), 0.4)
for k_ in range(3): put(sfx, thud(120, 0.14), wt(4, 'kicks') - 0.1 + k_ * 0.22, 0.4)
put(sfx, creak(0.6, 380), S0(5) + 0.1, 0.4); put(sfx, chime(1320), wt(5, "That's"), 0.4)
put(sfx, chime(988, 1.2), S0(7) + 0.1, 0.3)
put(sfx, pop(800), wt(8, "That's"), 0.35)
put(sfx, squeak(0.25, 1300), wt(9, 'crooked'), 0.45); put(sfx, pop(700), wt(9, 'wrong'), 0.45); put(sfx, thud(60, 0.5), wt(9, 'whole'), 0.6); put(sfx, creak(0.7, 240), wt(9, 'whole') + 0.1, 0.4)
put(sfx, whoosh(1.0, 300, 900), wt(10, 'ghosts') - 0.1, 0.5); put(sfx, whoosh(0.8, 300, 900), S0(11), 0.4)
for k_ in range(4): put(sfx, rustle(0.16), wt(12, 'drew') + k_ * 0.2, 0.6)
put(sfx, chime(1568), wt(12, 'In'), 0.35); put(sfx, pop(600), wt(12, 'back') + 0.05, 0.45)
crickets(S0(13), S0(19), 0.26)
for k_ in range(3): put(sfx, snore(), wt(13, 'Grandma') + 0.2 + k_ * 1.0, 0.7)
steps(wt(13, 'And'), EL(13) + 0.3, 0.46, 0.2, 160)
put(sfx, windn(EL(14) - S0(14) + 0.8), S0(14), 0.4); put(sfx, thud(55, 0.7), wt(14, 'gone') - 0.05, 0.7)
put(sfx, pop(700), wt(15, 'doormat'), 0.4); put(sfx, pop(900), wt(15, 'mailbox'), 0.4)
put(sfx, thud(50, 0.8), wt(16, 'Gone') - 0.05, 0.7)
for k_ in range(3): put(sfx, thud(48, 0.55), wt(17, 'Big') + k_ * 0.5, 0.75)
steps(S0(18), wt(18, 'Everybody') - 0.05, 0.17, 0.32, 160); put(sfx, thunder(2.4), wt(18, 'something'), 0.5); steps(wt(18, 'And'), EL(18), 0.17, 0.3, 160)
crickets(S0(19), S0(24), 0.22)
for k_ in range(2): put(sfx, snore(), wt(19, 'Nobody', 1) + 0.1 + k_ * 1.0, 0.7)
put(sfx, chime(784, 1.8), S0(20) + 0.1, 0.35); put(sfx, chime(1175, 1.8), wt(20, 'glowing'), 0.3); put(sfx, chime(1568, 1.8), wt(20, 'Like'), 0.25)
for k_, f_ in enumerate((196, 220, 247, 220, 196, 165, 196)): put(sfx, humm(f_, 0.42), S0(21) + 0.15 + k_ * 0.4, 0.55)
put(sfx, rustle(0.5), wt(21, 'flag') - 0.2, 0.5); put(sfx, creak(0.5, 300), wt(21, 'sign', 1) + 0.1, 0.35); put(sfx, shh(1.1), wt(21, 'shhh') - 0.05, 0.7)
put(sfx, creak(0.9, 200), S0(22) + 0.3, 0.45); put(sfx, creak(0.6, 260), wt(22, 'Looking'), 0.3)
put(sfx, rustle(0.6), S0(23) + 0.1, 0.6)
for tt, f_ in ((wt(23, 'blinked') + 0.25, 1760), (wt(23, 'Twice') + 0.2, 1760)): put(sfx, tick(), tt, 0.5); put(sfx, chime(f_, 0.9), tt, 0.35)
put(sfx, rain(2.0), wt(24, 'They', 1) - 0.2, 0.6); put(sfx, thud(90, 0.3), wt(24, 'They', 2) + 0.55, 0.9); put(sfx, tick(), wt(24, 'They', 2) + 0.55, 0.6)
put(sfx, chime(1047, 1.8), wt(25, 'Safe') - 0.1, 0.35)
for k_ in range(7): put(sfx, chirp(3000 + 500 * (k_ % 3)), S0(26) + 0.2 + k_ * 0.33 + 0.08 * (k_ % 2), 0.3)
put(sfx, creak(0.45, 330), wt(26, 'crooked'), 0.35)
for k_ in range(4): put(sfx, chirp(3200 + 400 * (k_ % 2)), S0(27) + 0.3 + k_ * 0.5, 0.22)
put(sfx, rustle(0.5), wt(27, 'fixed') + 0.25, 0.6); put(sfx, chime(1320, 1.2), wt(27, 'I', 1), 0.3)
crickets(S0(28), DUR - 0.5, 0.24)
for k_ in range(3): put(sfx, whoosh(0.3, 500, 1800), wt(28, 'wave') + k_ * 0.42, 0.25)
for tt in (wt(28, 'blinks') + 0.15, EL(28) + 0.45): put(sfx, tick(), tt, 0.5); put(sfx, chime(1760, 1.4), tt, 0.4); put(sfx, chime(2637, 1.4), tt + 0.05, 0.2)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
