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
# sections: (start, end, mood)
t_noon = LN[19]['start']; t_stuck = LN[22]['start']; t_go = LN[28]['start']; t_tick = wt(42, 'tick'); t_after = LN[46]['start']
def bed(t0, t1, bpm, chords, pattern, vol, kind='pluck', bass=True):
    beat = 60 / bpm; k = 0; t = t0
    while t < t1 - 0.05:
        ch = chords[(k // 8) % len(chords)]; step = pattern[k % len(pattern)]
        if step is not None: put(music, note(NOTE(ch[step % len(ch)] + 12 * (step // len(ch))), beat * 0.9, kind), t, vol)
        if bass and k % 4 == 0: put(music, note(NOTE(ch[0] - 24), beat * 1.8, 'bass'), t, vol * 1.3)
        k += 1; t += beat / 2
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-5, -1, 2]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
bed(0.2, t_stuck - 0.2, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.5)
for t in np.arange(t_stuck + 0.6, t_go, 1.2): put(music, note(NOTE(-15), 1.1, 'bass'), t, 0.7)             # heartbeat-like low pulse
bed(t_go, t_tick - 0.3, 132, TENSE, [0, 1, 2, 1, 0, 1, 2, 3], 0.5)
bed(t_tick + 0.9, t_after, 112, HERO, [0, 2, 1, 2, 3, 2, 1, 2], 0.5)
bed(t_after, DUR - 0.6, 112, HAPPY, [0, 2, 4, 2, 1, 2, 4, 5], 0.55)
put(music, sum(note(NOTE(s), 2.2, 'pad') for s in (0, 4, 7, 12)), DUR - 2.4, 0.25)
# --- sound effects ---
def whoosh(dur=0.35, lo=500, hi=4000):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / SR; f = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); ph = 0; lp = 0.0
    for i in range(n): a = min(1, 2 * np.pi * f[i] / SR); lp += a * (x[i] - lp); y[i] = lp
    return y * np.sin(np.pi * t / dur) ** 2 * 0.9
def thud(f=70, dur=0.35): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 - 0.5 * t / dur)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
def pop(f=900): n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 + 3 * t)) * np.exp(-t / 0.03)
def tick(): n = int(0.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 2200 * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t / 0.012)
def bell(f=660, dur=1.6): n = int(dur * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * m * t) * a for m, a in ((1, 1), (2.76, 0.4), (5.4, 0.2))) * np.exp(-t / 0.5)
def splash(dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.convolve(x, np.ones(6) / 6, 'same'); return (x - y) * np.minimum(1, t / 0.01) * np.exp(-t / 0.25) * 0.8
def siren(dur): n = int(dur * SR); t = np.arange(n) / SR; f = 600 + 300 * np.sin(2 * np.pi * 1.6 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.1) * np.minimum(1, (dur - t) / 0.2) * 0.5
W = whoosh()
put(sfx, bell(), wt(0, 'noon'), 0.35); put(sfx, tick(), wt(1, 'twelve'), 0.8)
for w_ in ('Cars', 'Dogs', 'Soup'): put(sfx, pop(700 + 150 * ('CDS'.index(w_[0]))), wt(1, w_), 0.5)
put(sfx, siren(LN[7]['end'] - wt(7, 'howls')), wt(7, 'howls'), 0.35)
for i, w_ in ((10, 'swim'), (11, 'flips'), (16, 'chased'), (30, "I'd"), (38, 'unclipped'), (40, 'Dash')): put(sfx, W, wt(i, w_) - 0.1, 0.5)
put(sfx, tick(), wt(10, 'unclip'), 0.7); put(sfx, tick(), wt(28, 'unclipped') + 0.1, 0.9); put(sfx, tick(), wt(37, 'click'), 1.0)
put(sfx, bell(), wt(19, 'twelve'), 0.4); put(sfx, whoosh(0.8, 300, 1500), wt(19, 'lifted'), 0.4)
for w_ in ('Fifty', 'nine', 'Sixty'): put(sfx, tick(), wt(21, w_), 0.5)
for w_ in ('Sixty', 'sixty-two'): put(sfx, tick(), wt(23, w_), 0.6)
put(sfx, thud(55, 0.6), LN[22]['start'], 0.7)
for k_, w_ in enumerate(('kicked', 'Then', 'Then')): put(sfx, thud(110), wt(29, w_, 1 if k_ == 2 else 0) + 0.1, 0.6); put(sfx, W, wt(29, w_, 1 if k_ == 2 else 0) + 0.15, 0.5)
put(sfx, pop(1200), wt(42, 'popped'), 0.9); put(sfx, tick(), t_tick, 1.2); put(sfx, bell(880, 2.0), t_tick + 0.1, 0.45)
put(sfx, whoosh(0.5, 2000, 300), LN[44]['start'], 0.5)
for w_ in ('Cars', 'Dogs'): put(sfx, thud(60 if w_ == 'Cars' else 120), wt(44, w_) + 0.12, 0.9)
put(sfx, splash(0.4), wt(44, 'Soup') + 0.2, 0.4); put(sfx, splash(1.1), LN[45]['start'] + 0.05, 0.8)
put(sfx, thud(90), wt(51, 'boots'), 0.5)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
