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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
bed(0.3, S0(6) - 0.1, 104, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.5)                                   # the rule
bed(S0(6), S0(10) - 0.2, 84, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.35, bass=False)        # sleepover
bed(S0(10), S0(17) - 0.1, 118, SNEAK, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                               # plans one to three
bed(S0(17), S0(20) - 0.2, 108, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)                              # the roof
bed(S0(20), S0(24) - 0.2, 80, SNEAK, [0, None, 1, None, 2, None, 1, None], 0.35, bass=False)       # Grandma
drone(S0(24), S0(29), (-27, -20, -15), 0.5)                                                        # midnight
bed(S0(36), DUR - 0.9, 104, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.45)
# the party in the fridge: four on the floor, locked to the picture (the shots pulse on sin(13.2 t))
party = np.zeros(N); BEAT = 2 * np.pi / 13.2; T0 = (np.pi / 2) / 13.2
def kick(): n = int(0.22 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (48 + 90 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.08)
def hat(): n = int(0.05 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(4) / 4, 'same')) * np.exp(-t / 0.012)
PA, PB = wt(26, 'She') - 0.3, wt(32, 'Clunk') - 0.1
k0 = int(np.ceil((PA - T0) / BEAT)); LEAD = [0, 3, 7, 10, 12, 10, 7, 3]; BASS = [-24, -24, -21, -19]
for k in range(k0, int((PB - T0) / BEAT) + 1):
    tb = T0 + k * BEAT; put(party, kick(), tb, 1.0); put(party, hat(), tb + BEAT / 2, 0.35); put(party, note(NOTE(BASS[(k // 4) % 4]), BEAT * 0.45, 'bass'), tb + BEAT / 2, 0.7)
    for j in range(2): put(party, note(NOTE(LEAD[(2 * k + j) % 8] + 12), BEAT * 0.45, 'pluck'), tb + j * BEAT / 2, 0.3)
party[int(PB * SR):] = 0
muff = np.convolve(party, np.ones(260) / 260, 'same')                                              # heard through the fridge door
tt = np.arange(N) / SR; openk = np.clip((tt - (S0(29) + 0.3)) / 0.8, 0, 1); party = muff * (1 - openk) * 0.55 + party * openk
tail = np.zeros(N); 
for k in range(4): put(tail, kick(), EL(38) + 0.15 + k * BEAT, 1.0)
party += np.convolve(tail, np.ones(260) / 260, 'same') * 0.6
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
def clunk(): return np.concatenate([thud(75, 0.3)[:int(0.3 * SR)], np.zeros(10)]) + np.pad(tick() * 0.8, (0, int(0.3 * SR) + 10 - int(0.08 * SR)))
def rattle(dur=0.6): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = (x - np.convolve(x, np.ones(6) / 6, 'same')) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * t))); return y * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.08) * 0.8
def growl(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; f = 42 + 14 * np.sin(2 * np.pi * 3.1 * t) + 9 * np.sin(2 * np.pi * 7.3 * t); ph = 2 * np.pi * np.cumsum(f) / SR; x = rng.standard_normal(n); lp = np.convolve(x, np.ones(180) / 180, 'same') * 9; return (np.sign(np.sin(ph)) * 0.35 + np.sin(ph) * 0.7 + lp) * np.sin(np.pi * t / dur) ** 0.8
def crunchs(): n = int(0.16 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * np.exp(-t / 0.03) * (np.sin(2 * np.pi * 38 * t) > 0)
def beep(f=880, dur=0.09): n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.01)
def splat(): n = int(0.12 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return np.convolve(x, np.ones(40) / 40, 'same') * 6 * np.exp(-t / 0.03)
put(sfx, clunk(), wt(1, 'Clunk'), 1.0)
for i_ in range(3): put(sfx, tick(), S0(2) + 0.04 + i_ * 0.1, 0.6)
put(sfx, rattle(0.6), wt(2, 'The', 1) + 0.15, 0.5); put(sfx, rattle(0.7), wt(2, 'pulls') + 0.1, 0.5)
for k_ in range(3): put(sfx, creak(0.2, 620 + 70 * k_), wt(2, 'screws') + k_ * 0.24, 0.35)
put(sfx, pop(900), wt(0, 'Not'), 0.4); put(sfx, tick(), wt(3, 'four'), 0.4); put(sfx, tick(), S0(4), 0.5)
put(sfx, creak(0.5, 300), wt(5, 'Then') + 0.1, 0.3)
put(sfx, growl(0.9), wt(6, 'I') + 0.05, 0.9); put(sfx, growl(0.8), wt(6, 'It') + 0.1, 0.8)
put(sfx, pop(1100), wt(9, 'Five', 1), 0.5)
put(sfx, thud(110, 0.2), wt(10, 'Dash') + 0.45, 0.4); put(sfx, creak(0.8, 240), wt(10, 'He') + 0.15, 0.45)
put(sfx, pop(700), wt(10, 'came') - 0.05, 0.8); put(sfx, thud(90, 0.3), wt(10, 'came') + 0.4, 0.5)
for k_ in range(2): put(sfx, beep(880), wt(10, 'did') + 0.05 + k_ * 0.33, 0.35)
put(sfx, pop(1200), wt(11, 'Zara'), 0.4)
for w_ in ('Left', 'Right'): put(sfx, tick(), wt(12, w_) + 0.1, 0.5)
put(sfx, tick(), wt(12, 'Left', 1) + 0.1, 0.5)
put(sfx, W, wt(13, 'And') + 0.4, 0.3); put(sfx, pop(1400), S0(14), 0.6); put(sfx, chime(1760, 0.7), wt(15, 'ice'), 0.4)
for k_ in range(3): put(sfx, crunchs(), wt(15, 'Dash') + 0.42 + k_ * 0.17, 0.7)
put(sfx, whoosh(0.5, 400, 2600), wt(17, 'And'), 0.4); put(sfx, tick(), wt(18, 'hooked') + 0.7, 0.6)
for tt_ in np.arange(wt(18, 'He', 1), EL(18), 0.07): put(sfx, tick(), tt_, 0.22)
put(sfx, pop(500), EL(18) - 0.3, 0.6); put(sfx, creak(0.6, 200), S0(19) + 0.2, 0.4)
put(sfx, pop(380), wt(19, 'For') - 0.02, 1.0)
for k_ in range(9): put(sfx, splat(), wt(19, 'For') + 0.35 + k_ * 0.11 + 0.03 * (k_ % 3), 0.5)
put(sfx, tick(), wt(21, 'lamp') + 0.25, 0.9); put(sfx, chime(1320, 0.6), wt(21, 'lamp') + 0.3, 0.3)
put(sfx, clunk(), wt(23, 'clunk'), 0.9)
for k_ in range(3): put(sfx, tick(), S0(24) + 0.1 + k_ * 0.5, 0.35)
for k_ in (0, 0.3, 0.6): put(sfx, knockw(210), wt(28, 'He') - 0.05 + 0.3 + k_ + 0.1, 0.9)
put(sfx, creak(0.9, 260), S0(29) + 0.3, 0.5)
put(sfx, clunk(), wt(32, 'Clunk') - 0.1, 1.0)
put(sfx, tick(), wt(33, 'very'), 0.2)
put(sfx, whoosh(0.5, 300, 1500), wt(37, 'A') - 1.1, 0.35); put(sfx, chime(1568, 0.9), wt(37, 'It') + 0.1, 0.45); put(sfx, pop(1300), S0(38), 0.4)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32; party = party / max(1e-6, np.abs(party).max()) * 0.3 * (0.45 + 0.55 * duck)
mix = voice + music + sfx + party
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
