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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; DREAM = [[-3, 0, 4, 7], [-7, -3, 0, 5], [-5, -1, 2, 7], [-4, 0, 3, 8]]
bed(0.3, S0(7) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                               # the rule: a bouncy shop tune
bed(S0(7), S0(12) - 0.1, 92, SNEAK, [0, None, 2, 1, 0, None, 3, 1], 0.4)                                         # Dash and his terrible jokes
bed(S0(12), S0(17) - 0.1, 108, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.4)                                             # Saturday: coaching
bed(S0(17), S0(18) - 0.1, 84, DREAM, [0, None, 2, None, 3, None, 2, None], 0.35, bass=False)                     # sunset: one perfect joke
bed(S0(18), S0(20) - 0.1, 116, HAPPY, [0, 1, 2, 1, 0, 1, 4, 1], 0.45)                                            # Monday: marching in
drone(S0(20), S0(23) - 0.1, (-27, -20, -15), 0.45); bed(S0(21), S0(122) - 0.1, 72, TENSE, [0, None, None, None, 1, None, None, None], 0.3, bass=False)   # the big joke
drone(S0(122), S0(23) - 0.2, (-29, -22), 0.5)                                                                     # everybody leans in
# no music under "didn't laugh", the fridge and "Next." (only the hum)
drone(S0(25), wt(26, 'tripped') - 0.2, (-28, -21, -16), 0.4)
bed(wt(26, 'tripped'), S0(27) - 0.1, 140, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)                                 # trip, spin, apples
bed(wt(27, 'Then'), S0(28) - 0.1, 70, SNEAK, [0, None, None, 2, None, None, 1, None], 0.3, bass=False)
bed(S0(28), S0(31) - 0.1, 120, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                             # Mister Pell laughing
bed(S0(31), DUR - 0.2, 96, HAPPY, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)                        # walking home
# --- sound effects ---
def whoosh(dur=0.35, lo=500, hi=4000):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; f = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); lp = 0.0
    for i in range(n): a = min(1, 2 * np.pi * f[i] / SR); lp += a * (x[i] - lp); y[i] = lp
    return y * np.sin(np.pi * t / dur) ** 2 * 0.9
def thud(f=70, dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
def pop(f=900): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 3 * t)) * np.exp(-t / 0.03)
def tick(): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2200 * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.012)
def chime(f=1320, dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.5 * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / 0.28)
def bong(f=196, dur=2.2): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.8)
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def peel(dur=0.7): return whoosh(dur, 150, 900) * 0.8 + sweep(90, 260, dur) * 0.35                                  # a shadow peeling up off the ground
def steps(t0, t1, every=0.71, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)
EL = lambda i: LN[i]['end']
def chaching(t, vol=0.4):                                                                                      # the till: a bell and a drawer
    put(sfx, chime(2093, 0.9), t, vol); put(sfx, chime(2637, 0.8), t + 0.06, vol * 0.7); put(sfx, thud(140, 0.2), t + 0.12, vol * 0.8)
    for k_ in range(6): put(sfx, tick(), t + 0.15 + 0.035 * k_, vol * 0.35)
def knock(t, vol=0.45): put(sfx, thud(180, 0.18), t, vol); put(sfx, tick(), t, vol * 0.3)
def hum(t0, t1, vol=0.18):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; y = (np.sin(2 * np.pi * 60 * tt) + 0.5 * np.sin(2 * np.pi * 120 * tt) + 0.2 * np.sin(2 * np.pi * 180 * tt)) * np.minimum(1, tt / 0.3) * np.minimum(1, (t1 - t0 - tt) / 0.3); put(sfx, y, t0, vol)
def rumble(t, dur=0.9, vol=0.4): n = int(dur * SR); tt = np.arange(n) / SR; y = sweep(70, 45, dur) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt)); put(sfx, y, t, vol)
def boing(t, vol=0.3): put(sfx, sweep(300, 900, 0.35), t, vol)
chaching(wt(0, 'jokes') + 0.1, 0.35)
chaching(wt(2, 'laughs') + 0.4, 0.45)
chaching(S0(4) + 0.4, 0.3)
boing(wt(6, 'face') - 0.05); chaching(wt(6, 'face') + 0.45, 0.3)
rumble(wt(8, 'hungry'), 0.9, 0.5)
knock(wt(9, 'knock', 0) + 0.02); knock(wt(9, 'knock', 1) + 0.02)
put(sfx, sweep(500, 250, 0.5), wt(115, 'asleep'), 0.18)                                                         # Mochi drifts off
put(sfx, chime(1568, 1.2), wt(17, 'perfect'), 0.25)
steps(S0(18) + 0.1, EL(18), 0.36, 0.25, 90)                                                                      # marching in
put(sfx, chime(1975, 0.7), EL(18) - 0.1, 0.3); put(sfx, chime(2349, 0.7), EL(18) - 0.02, 0.22)                  # the shop door's bell
put(sfx, thud(90, 0.25), wt(20, 'flat') - 0.05, 0.35)                                                            # hands flat on the counter
hum(wt(23, 'Somewhere') - 0.2, S0(25) - 0.1, 0.22)                                                               # the fridge
steps(wt(25, 'walked') + 0.2, wt(26, 'tripped') - 0.15, 0.4, 0.2, 100)
put(sfx, thud(110, 0.35), wt(26, 'tripped') - 0.08, 0.6); put(sfx, thud(70, 0.4), wt(26, 'tripped') + 0.05, 0.5)  # foot hits the crate, the crate goes over
put(sfx, whoosh(0.6, 300, 2500), wt(26, 'spun') - 0.1, 0.45); put(sfx, whoosh(0.35, 600, 3000), wt(26, 'grabbed') - 0.05, 0.3)
put(sfx, thud(55, 0.6), wt(26, 'missed') + 0.4, 0.8)                                                             # flat on his face
for k_ in range(22): put(sfx, thud(160 + rng.integers(0, 120), 0.12), wt(26, 'missed') + 0.15 + rng.random() * 1.3, 0.18 + rng.random() * 0.12)   # apples everywhere
put(sfx, sweep(900, 1400, 0.18), wt(27, 'strange') + 0.1, 0.2); put(sfx, sweep(1000, 1600, 0.15), wt(27, 'strange') + 0.35, 0.18)            # a snort behind the counter
chaching(S0(29) + 0.12, 0.55)
for k_ in range(2): put(sfx, thud(200, 0.14), wt(30, 'two') + 0.25 + 0.2 * k_, 0.3)                          # two apples in change
put(sfx, chime(1319, 1.4), wt(31, 'stopped'), 0.2)
put(sfx, chime(784, 1.6), EL(32) + 0.05, 0.35); put(sfx, chime(1175, 1.6), EL(32) + 0.2, 0.3)                  # the button
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
