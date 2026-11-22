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
bed(0.3, S0(5) - 0.15, 112, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                                   # life up high
bed(S0(5), S0(7) - 0.1, 88, SNEAK, [0, None, 2, None, 1, None, 2, None], 0.4, bass=False)           # what is wrong with the ground?
bed(S0(7), wt(7, 'sneezed') - 0.1, 104, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.4)           # Saturday
drone(S0(9), S0(13), (-27, -20, -15), 0.35)                                                         # Mochi looks over the edge
bed(wt(13, 'So'), S0(18) - 0.1, 118, HERO, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)                           # the plan
bed(S0(18), S0(21) - 0.1, 100, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.42)                               # the rope
bed(S0(21), wt(23, 'snapped') - 0.05, 124, HERO, [0, 2, 1, 2, 0, 2, 4, 2], 0.55)                    # the team
drone(S0(25) - 0.2, S0(27), (-24, -17, -12), 0.3)                                                   # nobody breathes
bed(wt(28, 'And') + 0.5, S0(31) - 0.1, 120, HAPPY, [0, 2, 4, 2, 0, 2, 4, 5], 0.55)                  # everybody down
bed(S0(31), S0(33) - 0.2, 92, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.4)                     # Grandma
bed(S0(33), DUR - 0.9, 80, HERO, [0, None, 2, None, 4, None, 2, None], 0.38, bass=False)            # the next morning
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
def whistle(f0, f1, dur, vib=0.02): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur) * (1 + vib * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.08)
def chirp(): return np.concatenate([np.pad(whistle(2600 + 300 * k, 4200 + 200 * k, 0.07, 0), (0, int(0.05 * SR))) for k in (0, 1, 0)])
def snap(): n = int(0.25 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); return (x - np.convolve(x, np.ones(3) / 3, 'same')) * np.exp(-t / 0.02) * 2 + np.sin(2 * np.pi * 900 * t * (1 - 1.5 * t)) * np.exp(-t / 0.06)
put(sfx, whoosh(1.1, 600, 3000), S0(2) + 0.1, 0.5); put(sfx, rattle(0.9), S0(2) + 0.2, 0.25); put(sfx, whoosh(0.5, 800, 3500), S0(3), 0.45)
put(sfx, pop(900), wt(0, 'Not'), 0.35)
for k_ in range(3): put(sfx, knockw(300 - 30 * (k_ % 2)), wt(1, 'stilts') - 0.1 + k_ * 0.32, 0.5)
for k_ in range(3): put(sfx, creak(0.18, 520 + 60 * k_), S0(4) + 0.15 + k_ * 0.45, 0.3)
put(sfx, creak(0.5, 300), wt(4, 'It') + 0.3, 0.35); put(sfx, pop(350), wt(4, 'halfway') + 0.45, 0.5)
put(sfx, growl(0.6), wt(5, 'lava') - 0.05, 0.5); put(sfx, splat(), wt(5, 'quicksand'), 0.6); put(sfx, pop(1100), wt(5, 'Mom'), 0.3)
for k_ in range(3): put(sfx, creak(0.5, 230 + 30 * (k_ % 2)), S0(6) + 0.1 + k_ * 1.1, 0.3)
for tt_ in np.arange(wt(7, 'Then'), wt(7, 'And'), 0.33): put(sfx, knockw(240), tt_, 0.3)
put(sfx, whistle(500, 1300, 0.55, 0), wt(7, 'sneezed') - 0.5, 0.25); put(sfx, whoosh(0.3, 1500, 6000), wt(7, 'sneezed') + 0.12, 1.0); put(sfx, pop(700), wt(7, 'sneezed') + 0.12, 0.7)
put(sfx, whistle(1900, 320, wt(8, 'He') + 0.2 - S0(8) - 0.2), S0(8) + 0.2, 0.22)
put(sfx, thud(90, 0.25), wt(8, 'He') + 0.2, 0.6); put(sfx, pop(520), wt(8, 'He') + 0.42, 0.4)
put(sfx, pop(1200), wt(13, 'So'), 0.4)
for tt_ in np.arange(S0(14) + 0.1, S0(14) + 0.9, 0.08): put(sfx, tick(), tt_, 0.25)
for w_ in ((14, 'short', 0), (14, 'short', 1), (18, 'short', 0)): put(sfx, whistle(420, 250, 0.35, 0), wt(*w_) + 0.05, 0.35)
put(sfx, W, wt(14, 'Zara'), 0.3); put(sfx, pop(1000), wt(14, 'jump'), 0.4); put(sfx, pop(1200), wt(14, 'shoelaces'), 0.4)
put(sfx, chime(1320, 0.6), wt(15, 'mailman'), 0.3); put(sfx, snap() , wt(15, 'suspenders'), 0.35)
for k_, w_ in enumerate(('Fishing', 'Jump', 'Shoelaces', 'Zip', 'Suspenders', 'Scarf')): put(sfx, pop(600 + 120 * k_), wt(18, w_), 0.5); put(sfx, tick(), wt(18, w_) + 0.08, 0.4)
for tt_ in np.arange(wt(18, 'We'), wt(18, 'Down'), 0.09): put(sfx, tick(), tt_, 0.2)
for k_ in range(3): put(sfx, creak(0.3, 420 - 70 * k_), wt(18, 'Down', k_), 0.45); put(sfx, pop(700 - 120 * k_), wt(18, 'Down', k_), 0.4)
put(sfx, chime(1760, 0.6), S0(20), 0.4)
put(sfx, creak(0.25, 500), S0(21) + 0.3, 0.3)
for k_, w_ in enumerate((('Dash', 0), ('Zara', 0), ('I', 0), ('mailman', 0))): put(sfx, thud(100 + 15 * k_, 0.15), wt(21, *w_) + 0.3, 0.5); put(sfx, pop(700 + 150 * k_), wt(21, *w_) + 0.3, 0.3)
for tt_ in np.arange(S0(22) + 0.1, wt(22, 'She'), 0.36): put(sfx, creak(0.16, 380 + 40 * (int(tt_ * 10) % 3)), tt_, 0.28)
put(sfx, pop(1300), wt(22, 'grabbed') + 0.1, 0.6); put(sfx, chime(1568, 0.6), wt(22, 'grabbed') + 0.15, 0.35)
put(sfx, creak(0.75, 300), S0(23) + 0.05, 0.6); put(sfx, snap(), wt(23, 'snapped'), 1.0); put(sfx, whoosh(0.3, 900, 5000), wt(23, 'snapped') + 0.03, 0.6)
put(sfx, whistle(1300, 420, 0.5, 0), S0(24) + 0.06, 0.3); put(sfx, thud(75, 0.35), S0(24) + 0.6, 0.9); put(sfx, pop(900), S0(24) + 0.68, 0.5); put(sfx, pop(1100), S0(24) + 0.78, 0.45)
for k_ in range(5): put(sfx, pop(1500 + 150 * (k_ % 2)), wt(26, 'wiggled') + k_ * 0.11, 0.22)
put(sfx, chime(1760, 0.8), S0(27) + 0.05, 0.5)
put(sfx, tick(), wt(28, 'Dash') + 0.1, 0.4); put(sfx, tick(), wt(28, 'I') + 0.15, 0.4); put(sfx, W, wt(28, 'And') + 0.05, 0.5)
for k_ in range(3): put(sfx, thud(85 + 12 * k_, 0.3), S0(29) - 0.12 + k_ * 0.07, 0.8)
for k_ in range(3): put(sfx, thud(120, 0.15), wt(29, 'It', 1) + 0.1 + k_ * 0.39, 0.35)
put(sfx, chime(1320, 0.9), wt(29, 'Soft'), 0.3)
for w_, n_ in (('The', 2), ('Mom', 0), ('Mister', 0)): put(sfx, whistle(1100, 380, 0.6, 0), wt(30, w_, n_) + 0.02, 0.22); put(sfx, thud(95, 0.25), wt(30, w_, n_) + 0.72, 0.6)
put(sfx, whistle(900, 380, 1.0, 0.04), S0(31) + 0.05, 0.2); put(sfx, thud(95, 0.2), S0(31) + 1.08, 0.4); put(sfx, pop(520), wt(31, 'shoe'), 0.5)
for k_ in range(5): put(sfx, pop(1500 + 150 * (k_ % 2)), wt(32, 'tickles') - 0.2 + k_ * 0.11, 0.22)
put(sfx, chirp(), wt(33, 'A') + 0.25, 0.45); put(sfx, chirp(), wt(33, 'She') + 0.5, 0.4); put(sfx, chirp(), DUR - 1.0, 0.35)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
