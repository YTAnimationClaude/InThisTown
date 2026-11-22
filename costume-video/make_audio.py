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
SPOOK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]
bed(0.3, S0(11) - 0.2, 100, SPOOK, [0, 2, 1, 2, 0, 2, 3, 2], 0.5)
drone(S0(11), S0(19) - 0.1, (-27, -20, -15), 0.45); bed(S0(11) + 0.4, S0(19) - 0.4, 80, TENSE, [0, None, 1, None, 2, None, 1, None], 0.36, bass=False)
bed(S0(19), S0(20) - 0.2, 92, SPOOK, [0, None, 2, None, 1, None, 2, None], 0.42, bass=False)
drone(S0(20), wt(22, 'And', 0), (-27, -22, -15), 0.55)
drone(wt(22, 'And', 0), S0(25) - 0.1, (-24, -17, -12, -5), 0.4)
bed(S0(25) + 0.2, S0(132) - 0.2, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
drone(S0(132), S0(33) - 0.1, (-24, -17, -12, -5), 0.45); bed(S0(132) + 0.4, S0(33) - 0.4, 72, HERO, [2, None, None, 3, None, 2, None, None], 0.34, bass=False)
bed(S0(33), S0(36) - 0.3, 108, SPOOK, [0, 2, 4, 2, 1, 2, 4, 5], 0.5)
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
def knockS(): n = int(0.16 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 190 * t) + 0.6 * np.sin(2 * np.pi * 410 * t) + 0.25 * rng.standard_normal(n) * np.exp(-t / 0.01)) * np.exp(-t / 0.035)
def beep(f=1320, dur=0.13): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.35 * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.01)
def wind(dur): n = int(dur * SR); x = rng.standard_normal(n); k = 220; y = np.convolve(x, np.ones(k) / k, 'same') * 9; t = np.arange(n) / SR; return y * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * t)) * np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
def knocks(t0, n=3, gap=0.35, vol=0.8):
    for k_ in range(n): put(sfx, knockS(), t0 + k_ * gap, vol)
put(sfx, pop(1100), wt(0, 'Ever'), 0.5)
for i_, w_, f_ in ((2, 'Mochi', 900), (2, 'Zara', 1050), (2, 'Dash', 1250)): put(sfx, pop(f_), wt(i_, w_), 0.45)
put(sfx, beep(), S0(3) + 0.05, 0.7)
put(sfx, creak(0.5, 300), S0(6) + 0.1, 0.3); put(sfx, thud(110, 0.25), wt(7, 'real') - 0.1, 0.4)
for k_ in range(6): put(sfx, tick(), wt(8, 'We') + 0.2 + k_ * 0.11, 0.3)
put(sfx, W, S0(10), 0.4)
put(sfx, wind(S0(12) - S0(11)), S0(11), 0.5); knocks(wt(11, 'knocking') + 0.25, 3, 0.42)
put(sfx, whoosh(0.5, 400, 3000), S0(12) + 0.05, 0.5); put(sfx, pop(700), S0(13) + 0.05, 0.5)
put(sfx, beep(660, 0.3), S0(15) + 0.05, 0.4); put(sfx, pop(1200), wt(15, 'With'), 0.5)
put(sfx, thud(120, 0.2), wt(17, 'Exactly'), 0.45)
put(sfx, wind(S0(19) - S0(18)), S0(18), 0.5); knocks(wt(18, 'Every') + 0.17, 2, 0.36); knocks(wt(18, 'One') + 0.17, 3, 0.36)
for i_, w_ in ((119, 'net'), (119, 'flashlight'), (119, 'candy')): put(sfx, pop(1000), wt(i_, w_), 0.45)
put(sfx, wind(S0(22) - S0(20)), S0(20), 0.55)
for nth_ in range(3): put(sfx, knockS(), wt(20, 'Knock', nth_) + 0.08, 0.95)
for tt in np.arange(S0(21) + 0.3, S0(22) - 0.2, 0.62): put(sfx, thud(55, 0.3), tt, 0.35)
put(sfx, creak(0.7, 260), S0(22) + 0.1, 0.4); put(sfx, chime(880, 1.6), wt(22, 'And', 0), 0.7); put(sfx, thud(50, 0.7), wt(22, 'And', 0), 0.6)
for i_, w_, f_ in ((22, 'Two', 1047), (22, 'nose', 1175), (22, 'smile', 1319)): put(sfx, chime(f_, 0.6), wt(i_, w_), 0.5)
for k_ in range(3): put(sfx, beep(1320 + k_ * 180, 0.12), LN[23]['words'][k_]['s'] + 0.02, 0.7)
put(sfx, thud(140, 0.2), wt(123, 'dropped') + 0.25, 0.5); put(sfx, tick(), wt(123, 'dropped') + 0.42, 0.5)
put(sfx, chime(1320, 0.8), S0(26) + 0.1, 0.4); put(sfx, pop(900), wt(26, 'I', 1) + 0.1, 0.4)
put(sfx, pop(1300), wt(28, 'Double'), 0.6); put(sfx, pop(1500), wt(28, 'Double') + 0.18, 0.5)
for k_ in range(8): put(sfx, tick(), S0(29) + 0.3 + k_ * 0.12, 0.25)
put(sfx, chime(1568, 1.0), wt(31, 'Seventy'), 0.4)
put(sfx, pop(1000), wt(32, 'deal'), 0.45)
put(sfx, whoosh(0.8, 300, 2400), wt(132, 'I', 0), 0.45); put(sfx, chime(1047, 2.0), wt(132, 'The', 1), 0.5); put(sfx, chime(1568, 2.0), wt(132, 'It'), 0.5)
knocks(S0(33) + 0.5, 2, 0.35, 0.7)
for k_ in range(14): put(sfx, tick(), S0(34) + 0.1 + k_ * 0.09, 0.28)
put(sfx, whoosh(0.5, 400, 3000), wt(34, 'Triple'), 0.5); put(sfx, pop(700), wt(34, 'scream'), 0.5)
put(sfx, thud(70, 0.5), wt(35, 'As'), 0.4)
put(sfx, creak(0.5, 320), S0(36) - 0.5, 0.35); put(sfx, tick(), S0(36) + 0.05, 0.6); put(sfx, pop(1200), wt(36, 'porch'), 0.6)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
