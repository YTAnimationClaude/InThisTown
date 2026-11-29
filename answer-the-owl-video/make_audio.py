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
EL = lambda i: LN[i]['end']
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SPOOKY = [[-3, 0, 4], [-7, -3, 0], [-4, -1, 3], [-5, -1, 2]]; SAD = [[-3, 0, 4], [-7, -3, 0], [-5, -2, 2], [-4, 0, 3]]; WARM = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]]
bed(0.3, S0(10) - 0.1, 84, SPOOKY, [0, None, 2, 1, None, 2, 0, None], 0.4, kind='pluck')                                  # the rule: a sneaky night-time tune
drone(S0(10), S0(11), (-27, -20, -15), 0.45)                                                                              # nobody has ever tried
bed(S0(11), S0(23) - 0.2, 66, SPOOKY, [0, None, None, 2, None, None, 1, None], 0.35, bass=False); drone(S0(12), S0(23) - 0.2, (-29, -22), 0.35)   # the long night
bed(S0(23), S0(27) - 0.2, 108, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                                      # school, the bench
drone(S0(27), S0(31), (-27, -20, -15, -8), 0.4)                                                                           # Mochi waits
bed(S0(31), S0(34) - 0.1, 132, HAPPY, [0, 1, 2, 3, 2, 1, 0, 2], 0.4, bass=False)                                          # the fluster
bed(S0(34), S0(36) - 0.2, 60, SAD, [0, None, 2, None, 1, None, None, None], 0.3, bass=False); drone(S0(34), S0(36) - 0.2, (-24, -17), 0.3)   # three quiet nights
drone(S0(36), EL(38) + 0.2, (-27, -22, -15), 0.35)                                                                        # the tap, the throat
bed(EL(38) + 0.3, DUR - 0.2, 88, WARM, [0, None, 2, None, 4, None, 2, None], 0.4)                                         # Steve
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
def buzz(dur=0.1, f=110): n = int(dur * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + 0.5 * rng.standard_normal(n)) * np.sin(np.pi * t / dur)
def knockw(f=260): n = int(0.14 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.4 * t) + 0.2 * rng.standard_normal(n) * np.exp(-t / 0.006)) * np.exp(-t / 0.035)
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def steps(t0, t1, every=0.71, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)

def hoot(t, vol=0.25): put(sfx, sweep(330, 280, 0.35), t, vol); put(sfx, sweep(320, 270, 0.5), t + 0.42, vol)
def flaps(t0, n=4, every=0.13, vol=0.4):
    for k_ in range(n): put(sfx, flap(), t0 + k_ * every, vol)
put(sfx, chime(1175, 1.0), wt(0, 'owl'), 0.25); hoot(wt(0, 'who') + 0.5, 0.2)
flaps(wt(1, 'comes'), 6, 0.16, 0.3); flaps(wt(1, 'lands'), 4, 0.12, 0.35); put(sfx, thud(140, 0.15), wt(1, 'lands') + 0.95, 0.25)
flaps(wt(3, 'next') - 0.2, 5, 0.13, 0.35)
flaps(S0(103), 5, 0.2, 0.25)
put(sfx, chime(880, 1.2), wt(10, 'Nobody', 1), 0.2)
flaps(S0(11) + 0.1, 5, 0.14, 0.3); put(sfx, thud(140, 0.15), S0(11) + 1.25, 0.25)
put(sfx, whoosh(0.5, 300, 1500), wt(11, 'pulled') + 0.3, 0.3)
put(sfx, tick(), wt(17, 'midnight') + 0.45, 0.5); put(sfx, chime(1047, 0.6), wt(17, 'midnight') + 0.5, 0.2)
put(sfx, knockw(200), wt(17, 'whole') + 0.1, 0.35); put(sfx, knockw(200), wt(17, 'whole') + 0.3, 0.35)        # Mom bangs on the wall
steps(wt(19, 'Grandma'), wt(19, 'back') - 0.4, 0.45, 0.18, 110); steps(wt(19, 'back') - 0.05, wt(19, 'back') + 1.0, 0.4, 0.18, 110)
put(sfx, tick(), wt(20, 'three') + 0.1, 0.5)
put(sfx, whoosh(0.45, 400, 2200), wt(20, 'gave') + 0.1, 0.3)
put(sfx, sweep(900, 600, 0.6), wt(22, 'slowly'), 0.12)
flaps(wt(22, 'flew'), 6, 0.12, 0.4)
put(sfx, chime(1568, 0.5), S0(23), 0.15)
put(sfx, sweep(700, 1400, 0.25), wt(31, 'froze'), 0.2); put(sfx, pop(1400), wt(31, 'eyes') + 0.15, 0.35); put(sfx, sweep(200, 600, 0.4), wt(31, 'feathers') + 0.15, 0.4)
put(sfx, pop(900), wt(33, 'opened') + 0.2, 0.25); put(sfx, pop(700), wt(33, 'closed') + 0.1, 0.25)
flaps(wt(33, 'flapped'), 9, 0.07, 0.5); put(sfx, sweep(1200, 400, 1.2), wt(33, 'feather'), 0.12)
for k_ in (0.0, 0.3): put(sfx, knockw(900), wt(36, 'tap') + k_, 0.5)
for k_ in (0.0, 0.25, 0.5): put(sfx, thud(260, 0.08), wt(37, 'shuffled') + 0.15 + k_, 0.2)
put(sfx, chime(1319, 1.6), EL(38) + 0.35, 0.35); put(sfx, chime(1760, 1.6), EL(38) + 0.5, 0.25)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
