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
    print('audio cue word not found', i, word); return LN[i]['start']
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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; WARM = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
bed(0.3, S0(4) - 0.1, 88, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                                   # the rule: a curious tiptoe tune
bed(S0(4), S0(8) - 0.1, 100, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.45)                                               # Zara and Dash on the street
bed(S0(8), S0(11) - 0.1, 76, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)                       # asking Grandma
drone(S0(11), S0(14) - 0.1, (-27, -20, -15), 0.55); bed(S0(11) + 0.3, S0(14) - 0.3, 62, TENSE, [0, None, None, 2, None, 1, None, None], 0.35, bass=False)   # the window count
bed(S0(14), S0(17) - 0.2, 104, SNEAK, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                              # looking for the key
bed(S0(17), S0(20) - 0.1, 92, WARM, [0, None, 2, None, 4, None, 2, None], 0.42)                                   # spaghetti night
drone(S0(20), S0(23) - 0.1, (-29, -22, -17), 0.55)                                                                # the dark hallway
drone(S0(23), S0(30) - 0.1, (-27, -20, -15, -8), 0.45); bed(S0(23) + 0.2, S0(30) - 0.3, 76, WARM, [0, None, 2, None, 4, None, 2, None], 0.3, bass=False)   # the same dinner, a little slower
drone(S0(30), S0(33) - 0.05, (-30, -23, -18), 0.6)                                                                # Mom?
bed(S0(33), S0(34) - 0.1, 132, TENSE, [0, 1, 0, 2, 0, 1, 0, 3], 0.5)                                              # shut, locked, taped
bed(S0(34), wt(40, "It's") - 0.1, 84, WARM, [0, None, 2, None, 4, None, 2, None], 0.32, bass=False)              # back at our table
drone(wt(40, "It's") - 0.05, DUR - 0.2, (-29, -22, -17, -10), 0.6)                                               # the door at the end of the hall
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
def scrape(dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(30) / 30, 'same'); f = 90 + 40 * np.sin(2 * np.pi * 7 * t); return (y * 0.6 + np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25) * np.sin(np.pi * t / dur) ** 0.8
def tape(dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 45 * t))) * np.minimum(1, t / 0.01) * np.exp(-t / (dur * 0.6))
def jingle(t0, vol=0.35):
    for k_, f_ in enumerate((2637, 3136, 2794, 3520)): put(sfx, chime(f_, 0.35), t0 + k_ * 0.07, vol)
def clinks(t0, t1, vol=0.12):
    tt = t0
    while tt < t1: put(sfx, chime(2093 + rng.integers(0, 6) * 180, 0.25), tt, vol); tt += 0.5 + rng.random() * 0.9
def hum(t0, t1, vol=1.0):                                                                                         # Mochi's spaghetti song, hummed
    mel = [0, 2, 4, 2, 0, 4, 7, 4, 5, 4, 2, 0]; tt = t0; k_ = 0
    while tt < t1 - 0.3:
        f_ = NOTE(mel[k_ % len(mel)] + 12); n = int(0.42 * SR); t = np.arange(n) / SR; vib = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * t)
        y = (np.sin(2 * np.pi * f_ * np.cumsum(vib) / SR) + 0.25 * np.sin(4 * np.pi * f_ * np.cumsum(vib) / SR)) * np.minimum(1, t / 0.06) * np.minimum(1, (0.42 - t) / 0.12)
        put(humt, y, tt, vol); tt += 0.4; k_ += 1
humt = np.zeros(N)
for k_ in range(3): put(sfx, pop(900 + 150 * k_), wt(2, 'No', k_), 0.3)                                       # no sign, no number, no window
for k_ in (0.0, 0.35): put(sfx, whoosh(0.3, 800, 3000), wt(3, 'dusted') + k_, 0.22)
put(sfx, flap(), wt(3, 'hung') + 0.1, 0.35)
for k_ in range(4): put(sfx, tick(), wt(11, 'four') + 0.1 + k_ * 0.2, 0.35)                                   # one, two, three, four windows
for k_ in range(3): put(sfx, tick(), wt(12, 'three') + 0.1 + k_ * 0.2, 0.35)
put(sfx, chime(392, 1.6), wt(13, 'window'), 0.35)
jingle(wt(14, 'ring')); for_tin = wt(14, 'sewing')
for k_ in range(4): put(sfx, tick(), for_tin + 0.2 + k_ * 0.06, 0.25)
put(sfx, whoosh(0.6, 200, 900), S0(15) + 0.12, 0.45)                                                            # the junk drawer slides out
put(sfx, tape(0.3), wt(15, 'taped') + 0.25, 0.4); put(sfx, chime(1568, 0.6), wt(15, 'tag'), 0.3)
put(sfx, thud(55, 0.6), wt(16, 'not'), 0.7)
clinks(S0(17) + 0.2, S0(20) - 0.2)
put(sfx, scrape(0.55), S0(18) + 0.38, 0.5)                                                                     # Milo's chair
steps(S0(20) + 0.1, S0(21) - 0.2, 0.62, 0.2)
hum(S0(20), S0(21), 0.35); hum(S0(22) + 0.6, S0(30) - 0.2, 0.55); hum(S0(34), S0(35) - 0.2, 0.35)
put(sfx, tick(), S0(21) + 0.5, 0.45); put(sfx, tick() + thud(300, 0.08), wt(21, 'turned') + 0.3, 0.8); put(sfx, tick(), wt(21, 'turned') + 0.42, 0.6)
put(sfx, creak(1.0, 260), S0(22) + 0.35, 0.55)                                                                 # the plain door opens
put(sfx, creak(0.35, 330), S0(33) + 0.05, 0.4); put(sfx, thud(75, 0.4), S0(33) + 0.32, 0.9)                    # shut
put(sfx, tick() + thud(300, 0.08), wt(33, 'locked') + 0.15, 0.8)
put(sfx, tape(0.3), wt(33, 'taped') + 0.1, 0.4); put(sfx, tape(0.3), wt(33, 'twice') + 0.0, 0.45)
put(sfx, scrape(0.5), wt(34, 'sat'), 0.45); clinks(wt(34, 'ate'), wt(40, "It's") - 0.3, 0.1)
hum(wt(40, "It's") + 0.3, DUR - 0.3, 0.18)                                                                     # someone is humming behind the door
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
humt = humt / max(1e-6, np.abs(humt).max()) * 0.07 * (0.4 + 0.6 * duck)
mix = voice + music + sfx + humt
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
