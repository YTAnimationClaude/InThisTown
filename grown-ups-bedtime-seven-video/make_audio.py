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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; FAIR = [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]]; SAD = [[-3, 0, 4], [-7, -3, 0], [-5, -2, 2], [-4, 0, 3]]; WARM = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]]
WT_ = wt
MBOX = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; QUIRK = [[0, 3, 7], [5, 8, 12], [7, 10, 14], [0, 3, 7]]; MYST = [[-3, 0, 4], [-4, 0, 3], [-5, -1, 2], [-3, 0, 4]]
bed(0.3, S0(5) - 0.1, 84, MBOX, [0, 2, 4, 2, 1, 2, 4, 2], 0.42, bass=False); drone(0.3, S0(5), (-24, -17), 0.22)            # seven o'clock: a music-box lullaby
bed(S0(5), S0(9) - 0.2, 72, MBOX, [0, 2, 4, 2, 1, 2, 4, 2], 0.38, bass=False); drone(S0(6), S0(9) - 0.2, (-24, -19), 0.22)   # tucking Mom in
bed(S0(9), S0(10) - 0.1, 120, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                                          # the town belongs to the kids
drone(S0(10), S0(12) - 0.1, (-27, -20, -15), 0.32); bed(S0(10) + 0.3, S0(12) - 0.2, 66, WARM, [0, None, 2, None, 4, None, 2, None], 0.28, bass=False)   # it bugged me
drone(S0(12), S0(17) - 0.1, (-27, -22, -15), 0.42); bed(S0(12) + 0.3, S0(17) - 0.2, 60, MYST, [0, None, None, 2, None, 1, None, None], 0.32, bass=False)   # ten o'clock, the lumpy quilt
bed(S0(17), S0(20) - 0.2, 96, QUIRK, [0, None, 2, None, 1, None, 2, None], 0.36, bass=False)                                  # tiptoeing after the grown-ups
bed(S0(20), S0(28) - 0.1, 112, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.44); drone(S0(20), S0(28) - 0.1, (-24, -12), 0.18)         # the grown-ups' playground
drone(S0(28), S0(31) - 0.1, (-24, -17, -12), 0.32); bed(S0(28) + 0.3, S0(31) - 0.2, 72, WARM, [0, None, 2, None, 4, None, 2, None], 0.32, bass=False)   # bedtime is when their day starts
drone(S0(31), S0(33) - 0.05, (-27, -20, -15), 0.4)                                                                            # Mister Pell at the top of the slide
bed(S0(33), DUR - 0.3, 116, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.46); drone(S0(33), DUR - 0.2, (-24, -12, -5), 0.3)            # whoosh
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

def crunch(): n = int(0.09 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(4) / 4, 'same')) * np.exp(-t / 0.025) * (rng.random(n) > 0.4)
def chomp(t0, t1, every=0.23, vol=0.3):
    for tt in np.arange(t0, t1, every): put(sfx, crunch(), tt + rng.random() * 0.05, vol * (0.7 + 0.3 * rng.random()))
def page(): return whoosh(0.28, 1500, 6000) * 0.8
def scribble(dur): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t))) * 0.5
def clink(): return chime(2400, 0.4) * 0.6 + chime(3100, 0.4) * 0.3
def bong(f=196, dur=2.4): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.9) * np.minimum(1, t / 0.004)
def yawn(f0=340, f1=170, dur=1.1): return sweep(f0, f1, dur) * 0.8
def click(): return tick() * 0.9
put(sfx, bong(196), wt(1, 'seven'), 0.6); put(sfx, bong(196), wt(1, 'seven') + 0.9, 0.35)                                # the school clock strikes seven
for k_, f_ in enumerate((330, 300, 360, 280, 320)): put(sfx, yawn(f_, f_ * 0.5), wt(1, 'yawns') + 0.05 * k_, 0.12)          # the whole town yawns
put(sfx, yawn(300, 150), wt(2, 'yawns') - 0.1, 0.3); put(sfx, yawn(380, 200), wt(2, 'yawns', 1) - 0.1, 0.3); put(sfx, yawn(260, 120, 1.4), wt(2, 'yawns', 2) - 0.1, 0.35)
put(sfx, whoosh(0.4, 600, 2200), wt(2, 'hat') + 0.05, 0.35); put(sfx, thud(140, 0.2), wt(2, 'hat') + 0.95, 0.35)           # the hat falls off
steps(S0(3) + 0.2, S0(4) - 0.2, 0.36, 0.12, 110)                                                                               # walking them home
put(sfx, yawn(300, 160), wt(5, 'pajamas') - 0.3, 0.25)
put(sfx, whoosh(0.5, 300, 1200), wt(5, 'blanket'), 0.3)                                                                        # the quilt up to the chin
put(sfx, page(), wt(8, 'nice') + 0.4, 0.35)
put(sfx, click(), wt(8, 'three') + 0.5, 0.8)                                                                                  # Mochi switches off the lamp
put(sfx, bong(175, 2.0), S0(12) + 0.15, 0.25); put(sfx, bong(175, 2.0), S0(12) + 0.75, 0.15)                                    # ten o'clock
for k_ in range(5): put(sfx, knockw(420), wt(12, 'tiptoed') + 0.35 + k_ * 0.36, 0.12)                                         # tiptoes on the floorboards
put(sfx, whoosh(0.6, 300, 1500), wt(13, 'lifted') + 0.35, 0.4)                                                                 # the corner lifts
put(sfx, sweep(600, 900, 0.5), wt(14, 'pillows') - 0.05, 0.2); put(sfx, sweep(500, 260, 0.7), wt(14, 'mop'), 0.22)            # three pillows... and a mop
put(sfx, bong(110, 2.6), wt(15, 'gone'), 0.35)                                                                                 # Mom was gone
steps(wt(16, 'ran'), wt(16, 'ran') + 0.9, 0.18, 0.2, 120)
for k_ in range(10): put(sfx, knockw(380 + 40 * (k_ % 3)), wt(16, 'tiptoeing') - 0.3 + k_ * 0.42, 0.09)                     # a line of tiptoes
put(sfx, whoosh(0.5, 400, 1800), wt(19, 'hid') - 0.05, 0.25)                                                                   # into the bush
# the playground: the swing's creak at each end of its arc, the seesaw's bumps, the merry-go-round whirring
T0, T1 = WT_(18, 'playground'), S0(30)
k_ = 0
while True:
    tc = (np.pi / 2 + k_ * np.pi) / 2.25; k_ += 1
    if tc > T1: break
    if tc > T0: put(sfx, creak(0.4, 380 + 40 * (k_ % 2)), tc - 0.15, 0.14)
k_ = 0
while True:
    tb = (np.pi / 2 + k_ * np.pi) / 1.7; k_ += 1
    if tb > T1: break
    if tb > T0: put(sfx, thud(90, 0.25), tb, 0.12)
put(sfx, whoosh(1.6, 200, 900), wt(23, 'spinning') - 0.2, 0.25); put(sfx, thud(70, 0.4), wt(23, 'fell') + 0.55, 0.5)          # spinning, and falling off
put(sfx, whoosh(0.9, 300, 1400), wt(24, 'swing'), 0.2); put(sfx, whoosh(0.9, 300, 1400), wt(24, 'higher'), 0.2)
put(sfx, sweep(500, 760, 0.9), wt(30, 'somebody'), 0.25)                                       # somebody at the top of the slide
put(sfx, whoosh(1.5, 500, 4500), wt(33, 'whooshed') - 0.05, 0.6)                                                               # whoosh, all the way down
put(sfx, chime(1319, 1.4), EL(33) + 0.25, 0.3); put(sfx, chime(1760, 1.4), EL(33) + 0.43, 0.25)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
