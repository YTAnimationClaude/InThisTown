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
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
bed(0.3, S0(7) - 0.1, 96, HAPPY, [0, 2, 1, 2, 0, 1, 3, 1], 0.4)                                                  # the one pass, Dash's sleeve
drone(S0(7), S0(12) - 0.1, (-27, -20, -15), 0.45); bed(S0(7) + 0.3, S0(12) - 0.3, 62, TENSE, [0, None, None, 2, None, 1, None, None], 0.3, bass=False)   # what happens to a kid who leaves
bed(S0(12), S0(18) - 0.2, 100, SNEAK, [0, 2, 1, 2, 0, 2, 4, 2], 0.4)                                              # the crying in the hallway, the walk out
drone(S0(18), S0(25) - 0.1, (-29, -22, -17), 0.5); bed(S0(18) + 0.3, S0(25) - 0.3, 58, TENSE, [0, None, None, None, 2, None, None, None], 0.24, bass=False)   # the hallway loops
drone(S0(25), S0(29) - 0.1, (-31, -24, -19, -12), 0.5)                                                             # footsteps, Pell's old pass
bed(S0(29), S0(30) - 0.1, 80, HERO, [0, None, 2, None, 4, None, 2, None], 0.34)                                     # held up high, the next door
bed(S0(30), S0(35) - 0.1, 84, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.32)                                    # back in class, the sandwich
drone(S0(35), DUR - 0.2, (-27, -20, -15), 0.4)                                                                     # Dash, listening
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
def sweep(f0, f1, dur): n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def steps(t0, t1, every=0.5, vol=0.22, f=95):
    for tt in np.arange(t0, t1, every): put(sfx, thud(f, 0.16), tt, vol)
def shutter(t0, vol=0.6):   # camera click: a sharp tick, the mirror, a second tick; the flash whine after
    put(sfx, tick(), t0, vol); put(sfx, thud(240, 0.06), t0 + 0.01, vol * 0.6); put(sfx, tick(), t0 + 0.07, vol * 0.8); put(sfx, sweep(3200, 5200, 0.35), t0 + 0.05, vol * 0.12)
put(sfx, chime(988, 0.8), wt(0, 'school'), 0.35)                                               # the school bell, on the hallway shot
put(sfx, thud(120, 0.25), wt(3, 'gone'), 0.4)                                                  # USED: the stamp on Pip's pass
put(sfx, pop(700), wt(5, 'lunchbox'), 0.2)                                                     # the lunchbox lid
steps(wt(16, 'walked') - 0.05, EL(16) + 0.2, 0.42, 0.18)                                        # out the door
put(sfx, tick(), wt(18, 'clicked'), 0.5); put(sfx, thud(240, 0.07), wt(18, 'clicked') + 0.02, 0.35)   # the door clicks shut
steps(S0(19) - 0.06, wt(22, 'ran') - 0.1, 0.52, 0.16)                                           # walking the hallway, lap after lap
steps(wt(22, 'ran'), wt(22, 'Next') - 0.1, 0.24, 0.2)                                            # running
put(sfx, sweep(220, 150, 1.2), wt(22, 'dimmer'), 0.18)                                          # the lights sag
put(sfx, thud(55, 0.7), wt(23, 'saw') + 0.05, 0.35)                                             # the boy
steps(S0(25) + 0.2, EL(25) + 0.6, 0.98, 0.3, 65)                                                 # slow, grown-up footsteps
put(sfx, whoosh(0.5, 400, 2200), wt(29, 'held'), 0.2)                                           # the pass held up
put(sfx, chime(784, 1.0), wt(29, 'classroom'), 0.25)                                            # the next door: their classroom
put(sfx, whoosh(0.3, 900, 3500), wt(32, 'Page'), 0.18)                                          # page forty-two
put(sfx, pop(500), wt(34, 'sandwich'), 0.18)                                                    # the sandwich on his desk
put(sfx, sweep(260, 120, 0.9), wt(35, 'Listening'), 0.22)                                       # listening
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
