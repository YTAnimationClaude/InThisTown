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
bed(0.3, S0(6) - 0.1, 92, HAPPY, [0, 2, 1, 2, 0, 1, 4, 1], 0.42)                                                    # every house gets a letter: a bright morning tune
bed(S0(6), S0(10) - 0.1, 70, SNEAK, [0, None, 2, None, 1, None, None, None], 0.3, bass=False)                        # the mailman is sick
bed(S0(10), S0(12) - 0.1, 104, HAPPY, [0, 2, 1, 2, 0, 2, 4, 2], 0.42)                                                 # the kids take the route
bed(S0(12), S0(20) - 0.1, 88, SNEAK, [0, 1, 2, 1, 0, 1, 3, 1], 0.36)                                                  # the same handwriting, signed A Friend
drone(S0(20), S0(21) - 0.1, (-24, -17, -12, -5), 0.45)                                                               # he wrote to everybody nobody wrote to
bed(S0(21), S0(24) - 0.1, 62, TENSE, [2, None, None, 3, None, 2, None, None], 0.26, bass=False); drone(S0(22), S0(24) - 0.1, (-27, -20, -15), 0.35)   # nobody writes to the mailman
bed(S0(24), S0(27) - 0.1, 100, HAPPY, [0, None, 2, None, 4, None, 2, None], 0.36)                                      # the whole street writes
bed(S0(27), S0(30) - 0.1, 94, HAPPY, [0, 2, 1, 2, 0, 1, 4, 1], 0.38)                                                  # the bulging satchel
drone(S0(30), S0(31) - 0.1, (-24, -17, -12, -8), 0.5); bed(S0(30) + 0.4, S0(31) - 0.3, 60, HERO, [2, None, None, 3, None, 2, None, None], 0.24, bass=False)   # he holds them for a while
bed(S0(31), DUR - 1.6, 86, HERO, [0, None, 2, None, 4, None, 2, None], 0.38)                                          # delivering to himself
drone(DUR - 2.4, DUR - 0.2, (-24, -17, -12), 0.45)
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
def crickets(t0, t1, vol=0.12):
    r = np.random.default_rng(11); t = t0
    while t < t1:
        f = 4200 + r.random() * 900
        for k_ in range(3): n = int(0.035 * SR); tt = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.035) ** 2, t + k_ * 0.06, vol)
        t += 0.35 + r.random() * 0.5
def whistle(t0, notes, beat=0.22, vol=0.22):                                                    # the mailman's little tune
    t = t0
    for nn in notes:
        if nn is not None:
            f = NOTE(nn + 24); n = int(beat * 0.95 * SR); tt = np.arange(n) / SR
            put(sfx, np.sin(2 * np.pi * f * tt + 0.004 * f * np.sin(2 * np.pi * 6 * tt)) * np.minimum(1, tt / 0.03) * np.minimum(1, (beat * 0.95 - tt) / 0.05), t, vol)
        t += beat
def rustle(dur=0.4, vol=0.25): n = int(dur * SR); x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); t = np.arange(n) / SR; return y * np.abs(np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / dur) * vol * 4
def scribble(t0, t1, vol=0.12):
    for tt in np.arange(t0, t1, 0.16): put(sfx, rustle(0.12, 1), tt, vol)
def beep(f=2600): n = int(0.09 * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (0.09 - t) / 0.01)
def clank(): return knockw(420) + 0.6 * knockw(640)
def boxdoor(t_open, t_close=None):                                                              # the little door: a creak open, a soft clank shut
    put(sfx, creak(0.4, 520), t_open, 0.3)
    if t_close is not None: put(sfx, creak(0.5, 470), t_close, 0.25); put(sfx, clank(), t_close + 0.72, 0.5)
def flagup(t0, dur=0.6): put(sfx, sweep(380, 900, dur), t0, 0.18); put(sfx, tick(), t0 + dur, 0.5)
def slot(t0): put(sfx, rustle(0.25), t0 - 0.15, 0.5); put(sfx, knockw(520), t0 + 0.02, 0.25)          # a letter into a mailbox slot
def pageturn(t0, vol=0.45): put(sfx, rustle(0.35), t0, vol)
# morning deliveries
steps(0.2, S0(1) - 0.3, 0.42, 0.16); whistle(0.35, [7, 9, 11, 12, None, 11, 9, 7], 0.22, 0.12)
slot(wt(0, 'single') + 0.05)
steps(S0(1), wt(1, 'house') - 0.2, 0.42, 0.16); slot(wt(1, 'gets') + 0.1)
put(sfx, rain(S0(2) - wt(1, 'No') + 0.2), wt(1, 'No') - 0.05, 0.5)
pageturn(S0(2) + 0.1); pageturn(wt(2, 'Grandma') + 0.1, 0.35); pageturn(wt(2, 'Mochi') + 0.1, 0.35)
pageturn(wt(4, 'gets') + 0.15, 0.5); put(sfx, chime(1568, 0.5), S0(5) + 0.05, 0.25)
# the mailman is sick
put(sfx, whoosh(0.35, 600, 2600), EL(7) + 0.02, 0.35); put(sfx, pop(700), EL(7) + 0.3, 0.25)
put(sfx, rustle(0.4), wt(9, 'Promise') - 0.1, 0.4)
# the route
for k_, tt in enumerate(np.arange(S0(10), wt(10, 'Zara', 1), 0.36)): put(sfx, thud(100, 0.14), tt, 0.14)
pageturn(wt(10, 'read') + 0.05, 0.35)
steps(wt(10, 'Dash', 1), wt(10, 'running') + 0.2, 0.17, 0.22, 115); slot(wt(10, 'running') + 0.35); steps(wt(10, 'running') + 0.85, wt(10, 'I', 1) - 0.1, 0.17, 0.2, 115)
steps(wt(10, 'I', 1), EL(10), 0.62, 0.22, 80)
pageturn(wt(12, 'Half') - 0.1); pageturn(wt(13, 'signed') - 0.2, 0.4)
pageturn(wt(15, 'letter') + 0.1, 0.5); pageturn(wt(15, 'read') + 0.05, 0.4)
put(sfx, pop(1200), wt(17, 'door') + 0.05, 0.35); put(sfx, rustle(0.2, 1), wt(17, 'door') + 0.02, 0.3)
pageturn(S0(18) + 0.2, 0.4)
put(sfx, chime(988, 1.0), wt(19, 'him') + 0.05, 0.3)
# the mailman's own desk at night
scribble(wt(20, 'Every', 1) - 0.1, S0(21) - 0.2, 0.1)
# sunset, an empty satchel
steps(S0(21), wt(21, 'satchel') - 0.2, 0.55, 0.16, 90)
put(sfx, rustle(0.5), wt(23, 'satchel') - 0.1, 0.45); put(sfx, rustle(0.3), wt(23, 'pocket') - 0.05, 0.35)
# night: knocking on every door, writing
crickets(S0(24) - 0.2, S0(27) - 0.2, 0.1)
for k_ in range(3): put(sfx, knockw(250), wt(24, 'knocked') + k_ * 0.2, 0.55)
for k_ in range(3): put(sfx, knockw(230), wt(24, 'every') + 0.1 + k_ * 0.2, 0.35); put(sfx, knockw(270), wt(24, 'every') + 0.2 + k_ * 0.2, 0.3)
scribble(S0(25), wt(25, 'Pell') + 0.6, 0.12); scribble(S0(26), wt(26, 'mostly') - 0.1, 0.12)
put(sfx, chime(1175, 0.8), wt(26, 'mostly') + 0.1, 0.25)
# the morning: the bulging satchel
for tt in np.arange(S0(27) + 0.3, S0(27) + 2.0, 0.55): put(sfx, sweep(2600, 3400, 0.12), tt, 0.1)
put(sfx, thud(60, 0.5), wt(27, 'nearly') + 0.05, 0.5); put(sfx, whoosh(0.4, 300, 1500), wt(27, 'nearly') - 0.1, 0.25)
pageturn(wt(30, 'first') - 0.1, 0.45); pageturn(wt(30, 'second') - 0.1, 0.45)
put(sfx, chime(784, 1.6), wt(30, 'held') + 0.05, 0.3)
# delivering to himself
steps(S0(31) + 0.6, S0(32) - 0.1, 0.42, 0.18); steps(S0(32), wt(32, 'delivered') - 0.2, 0.5, 0.2, 85)
T32 = wt(32, 'delivered') - 0.1
for k_, tt in enumerate(np.arange(T32 + 0.2, S0(33) + 0.2, 0.62)): put(sfx, rustle(0.25), tt, 0.4); put(sfx, knockw(480), tt + 0.12, 0.12)
put(sfx, chime(1047, 1.2), S0(33) + 0.1, 0.3)
put(sfx, rustle(0.3), wt(34, 'Most') + 0.15, 0.45); put(sfx, chime(1319, 1.4), wt(34, 'mustache') + 0.1, 0.3)
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
