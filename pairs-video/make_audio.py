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
    print('!! word not found', i, word, nth); return LN[i]['start']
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
TRIP = wt(21, 'tripped')
bed(0.3, S0(8) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                   # the rule and the pairs
bed(S0(8), S0(11) - 0.2, 84, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)           # odds get evened
bed(S0(11), S0(14) - 0.2, 92, HERO, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)           # Zara is sick
drone(S0(14), S0(15), (-24, -17, -12), 0.4)                                                          # one of me
drone(S0(15), S0(19), (-27, -20, -15), 0.5); bed(S0(15) + 0.4, S0(19) - 0.3, 60, TENSE, [0, None, None, 2, None, 1, None, None], 0.32, bass=False)   # footsteps
drone(S0(19), S0(20), (-27, -22, -15), 0.4)                                                          # the button
bed(S0(20), TRIP, 132, TENSE, [0, 1, 2, 1, 0, 1, 2, 3], 0.45)                                        # run
drone(TRIP, S0(23) + 0.2, (-29, -22, -17), 0.55)                                                     # closer, and closer
bed(S0(23) + 0.6, S0(27) - 0.2, 76, HERO, [0, None, 2, None, 1, None, 2, None], 0.38, bass=False)    # Mister Pell
drone(S0(27), S0(32), (-24, -17, -12), 0.38); bed(S0(27) + 0.2, S0(32) - 0.3, 76, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.4)   # every odd in town
bed(S0(32), S0(36) - 0.2, 100, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.48)                                # walking together
bed(S0(36), DUR - 0.9, 108, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.45); put(music, sum(note(NOTE(x), 1.6, 'pad') for x in (0, 4, 7, 12)), DUR - 1.9, 0.25)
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
def steps(t0, t1, every=0.16, vol=0.22, f=110):
    k = 0
    for tt in np.arange(t0, t1, every): put(sfx, thud(f + (k % 2) * 25, 0.14), tt, vol); k += 1
def horn(): n = int(0.5 * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * 330 * t)) * 0.3 + np.sin(2 * np.pi * 415 * t) * 0.6) * np.minimum(1, t / 0.02) * np.minimum(1, (0.5 - t) / 0.08)
steps(S0(0) + 0.2, EL(0), 0.3, 0.1, 150)
put(sfx, chime(1320, 0.8), wt(1, 'partner'), 0.35); put(sfx, pop(1000), wt(1, 'And'), 0.5)
for w_, f_ in (('bakery', 900), ('mailbox', 1000), ('bathroom', 1100)): put(sfx, pop(f_), wt(2, w_), 0.5)
put(sfx, tick(), wt(2, 'Well'), 0.5); put(sfx, thud(110, 0.25), wt(2, 'door'), 0.4)
put(sfx, pop(850), wt(3, 'Benches'), 0.45); put(sfx, chime(1760, 0.5), wt(3, 'Bikes'), 0.45); put(sfx, chime(1760, 0.5), wt(3, 'Bikes') + 0.16, 0.45)
put(sfx, tick(), wt(3, 'push'), 0.6); put(sfx, tick(), wt(3, 'push') + 0.08, 0.6); put(sfx, chime(1568, 1.0), wt(3, 'push') + 0.35, 0.45)
put(sfx, pop(1200), wt(4, 'Mochi'), 0.45); put(sfx, pop(800), wt(4, 'Dash'), 0.45)
steps(S0(5), EL(5) + 0.2, 0.5, 0.16, 100)
put(sfx, whoosh(0.5, 400, 3000), S0(6), 0.4); steps(S0(6), EL(7), 0.14, 0.18, 170)
put(sfx, thud(70, 0.5), wt(8, 'odd'), 0.45); put(sfx, thud(55, 0.7), wt(9, 'evened'), 0.7); put(sfx, tick(), wt(10, "That's"), 0.4)
put(sfx, thud(120, 0.3), wt(11, 'flu'), 0.35)
steps(S0(13), wt(13, 'Grandma'), 0.3, 0.12, 150); put(sfx, flap(), wt(13, 'spelling'), 0.5)
put(sfx, creak(0.7, 260), wt(14, 'opened'), 0.35); put(sfx, thud(100, 0.3), wt(14, 'stepped'), 0.4); put(sfx, chime(660, 1.6), wt(14, 'One'), 0.4)
put(sfx, thud(80, 0.3), wt(15, 'stopped'), 0.4); put(sfx, thud(60, 0.5), wt(15, 'stared'), 0.5)
steps(S0(16), wt(16, 'And'), 0.2, 0.2, 170); steps(wt(16, 'Footsteps'), EL(16) + 0.2, 0.42, 0.42, 75)
steps(S0(17), S0(17) + 0.25, 0.2, 0.2, 170); steps(wt(17, 'They', 0), wt(17, 'They', 0) + 0.3, 0.42, 0.42, 75)
steps(wt(17, 'I', 1), wt(17, 'They', 1), 0.2, 0.2, 170); steps(wt(17, 'They', 1), EL(17) + 0.2, 0.42, 0.42, 75)
put(sfx, whoosh(0.4, 500, 3500), wt(18, 'looked'), 0.45); put(sfx, pop(600), wt(39, 'hat'), 0.5)
put(sfx, tick(), wt(19, 'pushed'), 0.7); put(sfx, tick(), wt(19, 'Nothing'), 0.6); put(sfx, tick(), wt(19, 'Nothing') + 0.18, 0.6)
put(sfx, tick(), wt(19, 'Then'), 0.8); put(sfx, chime(1568, 1.2), wt(19, 'green'), 0.55); put(sfx, chime(2093, 1.2), wt(19, 'green') + 0.15, 0.4)
put(sfx, whoosh(0.7, 300, 2600), wt(20, 'ran'), 0.5); steps(wt(20, 'ran'), TRIP, 0.13, 0.24, 160)
put(sfx, whoosh(0.5, 300, 2000), TRIP, 0.5); put(sfx, thud(65, 0.5), TRIP + 0.45, 0.7)
for k_ in range(4): put(sfx, tick(), wt(21, 'lunchbox') + 0.1 + k_ * 0.16, 0.5 - k_ * 0.08)
put(sfx, thud(85, 0.35), wt(21, 'other'), 0.5)
steps(S0(22), wt(22, 'And', 1), 0.42, 0.5, 75); put(sfx, whoosh(1.4, 120, 700), wt(22, 'shadow'), 0.5)
put(sfx, pop(700), wt(23, 'dropped'), 0.4)
put(sfx, thud(90, 0.3), wt(24, 'Go'), 0.45); put(sfx, creak(0.5, 220), wt(25, 'Not'), 0.25)
steps(wt(29, 'for'), wt(29, 'So'), 0.42, 0.22, 75)
put(sfx, rain(wt(29, 'Forty') - wt(29, "He'd")), wt(29, "He'd"), 0.3); put(sfx, rain(EL(29) + 0.3 - wt(29, 'Not')), wt(29, 'Not'), 0.3)
put(sfx, chime(1047, 1.6), S0(32) + 0.05, 0.6); put(sfx, chime(1568, 1.6), S0(32) + 0.3, 0.45)
put(sfx, whoosh(0.6, 400, 3000), wt(33, 'Too', 0), 0.45); steps(wt(33, 'Too', 0), wt(33, 'Then'), 0.11, 0.2, 110); steps(wt(33, 'Then'), wt(33, 'He', 1), 0.6, 0.2, 80)
put(sfx, thud(140, 0.2), wt(33, 'stepped'), 0.5); put(sfx, pop(1300), wt(33, 'shoe'), 0.5); put(sfx, pop(1300), wt(33, 'twice'), 0.5)
put(sfx, chime(1320, 1.2), wt(34, 'there'), 0.4); steps(wt(34, 'Then'), wt(34, 'And'), 0.42, 0.2, 75)
put(sfx, whoosh(0.7, 300, 2600), S0(35), 0.45); steps(S0(35), wt(35, 'Forty'), 0.13, 0.22, 160); steps(wt(35, 'Forty'), wt(35, 'Then', 1), 0.36, 0.16, 110)
put(sfx, chime(784, 1.8), wt(35, 'none'), 0.5); put(sfx, chime(1175, 1.8), wt(35, 'none') + 0.2, 0.5)
put(sfx, thud(70, 0.4), wt(36, 'detention'), 0.5)
put(sfx, creak(0.7, 240), wt(37, 'You'), 0.3)
put(sfx, chime(1320, 1.4), S0(38) + 0.05, 0.5); put(sfx, chime(1760, 1.4), S0(38) + 0.3, 0.4)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
