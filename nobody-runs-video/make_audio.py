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
SH = lambda i, word=None, nth=0: (wt(i, word, nth) - 0.05) if word else (S0(i) - 0.06)      # a shot's start, as shots.js S() sets it
HAPPY = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; SNEAK = [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, 0, 3]]; TENSE = [[-3, 0, 4], [-3, 0, 4], [-5, -2, 2], [-6, -3, 1]]; HERO = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
bed(0.3, S0(5) - 0.1, 84, SNEAK, [0, 2, 1, 2, 0, 1, 3, 1], 0.42)                                                  # the rule: an uneasy tiptoe tune
bed(S0(5), S0(8) - 0.1, 100, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.3, bass=False)                                   # Dash's dare at sundown
bed(S0(8), SH(10, 'branch') - 0.15, 138, HAPPY, [0, 1, 2, 4, 2, 1, 2, 4], 0.42)                                   # the race
drone(SH(11), S0(18) - 0.1, (-29, -22, -17), 0.55); bed(S0(14), S0(18) - 0.2, 150, TENSE, [0, 1, 2, 1, 0, 1, 3, 1], 0.45)   # the thing, the chase
drone(S0(18), SH(26, 'turned'), (-31, -24), 0.5)                                                                  # walking: almost nothing
drone(SH(26, 'turned'), S0(29) - 0.1, (-27, -20, -15), 0.4)
bed(S0(29), S0(33) - 0.2, 80, SNEAK, [0, None, 2, None, 1, None, 3, None], 0.32, bass=False)                      # Dash in the hedge
bed(S0(33), SH(36, 'changed') - 0.1, 104, HAPPY, [0, 2, 1, 2, 4, 2, 1, 2], 0.3, bass=False)                     # the next morning
drone(SH(36, 'changed'), DUR - 0.3, (-29, -22, -17), 0.55)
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
def glass(f=1500): n = int(0.1 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.004)) * np.exp(-t / 0.02)
def ping(f=2600, dur=0.5): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.41 * t)) * np.exp(-t / 0.09)
def noise(dur, k=6): n = int(dur * SR); x = rng.standard_normal(n); return x - np.convolve(x, np.ones(k) / k, 'same')
def bleep(f, dur=0.09): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * np.minimum(1, (dur - t) / 0.01)
def hum(f=50, dur=1.0): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
def sniff(dur=0.28): n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = x - np.convolve(x, np.ones(3) / 3, 'same'); return y * np.sin(np.pi * t / dur) ** 2 * (0.4 + 0.6 * t / dur)
def mixs(a, b): n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
def stomp(): return mixs(thud(42, 0.7), 0.4 * thud(70, 0.3))                                       # the thing's foot
def bark(): n = int(0.16 * SR); t = np.arange(n) / SR; f = 520 * (1 - 0.4 * t / 0.16); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sign(np.sin(ph)) * 0.4 + 0.3 * rng.standard_normal(n)) * np.sin(np.pi * t / 0.16)
def leaves(dur): n = int(dur * SR); t = np.arange(n) / SR; return noise(dur, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / dur)
def crack(): return mixs(0.9 * tick(), 0.6 * noise(0.12, 1) * np.exp(-np.arange(int(0.12 * SR)) / SR / 0.03))
def heart(t0, t1, every=0.8):
    for tt in np.arange(t0, t1, every): put(sfx, thud(48, 0.2), tt, 0.3); put(sfx, thud(48, 0.2), tt + 0.18, 0.2)
put(sfx, thud(60, 0.6), wt(0, 'runs'), 0.45)                                                  # the rule lands
for k_ in (1.0,): put(sfx, sniff(0.45), SH(0) + k_, 0.5)                                       # the hook: it sniffs
put(sfx, sniff(0.35), SH(0, 'chasing') + 0.3, 0.45)
steps(SH(1) + 0.2, SH(1, 'Pouring'), 0.55, 0.14, 120)
put(sfx, rain(SH(1, 'dog') - SH(1, 'Pouring') + 0.4), SH(1, 'Pouring'), 0.55)
for k_ in (0.1, 0.45, 0.8, 1.3): put(sfx, bark(), SH(1, 'dog') + k_, 0.5)                      # the dog snapping
put(sfx, sweep(1900, 2300, 0.5), SH(2, 'Catching') + 0.15, 0.35)                              # the cop's whistle
steps(SH(2, 'Catching'), SH(2, 'walk'), 0.16, 0.2, 110)                                       # the kid runs
steps(SH(2, 'walk'), SH(3), 0.24, 0.22, 100)                                                  # the very fast walk
steps(SH(3), SH(3, 'ticket'), 0.42, 0.16, 110)                                                # Mister Pell jogs
put(sfx, noise(0.25, 2) * np.hanning(int(0.25 * SR)), SH(3, 'ticket') + 0.2, 0.4)              # the ticket
put(sfx, noise(SH(4, 'changed') - SH(4, 'woods') + 0.4, 40) * 3, SH(4, 'woods'), 0.25)        # wind in the woods
put(sfx, whoosh(0.4, 400, 2400), SH(8) + 0.25, 0.4)
steps(SH(8) + 0.3, SH(10, 'branch') - 0.1, 0.17, 0.22, 95)                                     # running
put(sfx, noise(SH(9, 'shoes') - SH(9, 'wind'), 30) * 4, SH(9, 'wind'), 0.35)                   # wind in my ears
tb = SH(10, 'branch'); put(sfx, crack(), tb + 0.02, 1.0); put(sfx, leaves(0.8), tb + 0.05, 0.35)   # the branch snaps
put(sfx, thud(140, 0.2), tb + 0.62, 0.35)                                                      # and lands
for k_ in range(3): put(sfx, stomp(), SH(11) + 0.6 + k_ * 1.21, 0.8)                           # it steps out of the trees
put(sfx, leaves(1.2), SH(11) + 0.2, 0.3)
t13 = SH(13); put(sfx, sniff(), t13 + 0.95, 0.8); put(sfx, sniff(), t13 + 1.25, 0.8)
t13b = SH(13, 'sniffed')
for k_ in (0.0, 0.3, 0.6): put(sfx, sniff(), t13b + k_, 0.9)
steps(SH(14), SH(15, 'thing'), 0.15, 0.24, 95)                                                 # running for real
tt_ = SH(15, 'thing'); sp = np.pi / 5.2
for k_ in range(5): put(sfx, stomp(), tt_ + 0.1 + k_ * sp, 1.0)
for k_ in range(int((S0(16) - tt_) / sp)): put(sfx, stomp(), tt_ + 0.1 + (k_ + 5) * sp, 0.8)
steps(S0(16), SH(16, 'chase'), 0.16, 0.22, 95)
tc_ = SH(16, 'chase')
for k_ in range(4): put(sfx, stomp(), tc_ + 0.2 + k_ * sp, 0.9)
steps(SH(17), S0(18), 0.16, 0.2, 95)
t18 = wt(18, 'walked'); steps(S0(18), t18 - 0.4, 0.26, 0.2, 95)
for k_ in range(int((S0(19) - S0(18)) / 0.87)): put(sfx, stomp(), S0(18) + 0.3 + k_ * 0.87, 0.6)   # it runs up behind
for w_ in range(3): put(sfx, stomp(), wt(19, 'Thump', w_), 1.0)                               # Thump. Thump. Thump.
steps(t18, SH(24), np.pi / 3.0, 0.12, 120)                                                     # Milo's slow steps
for k_ in range(int((SH(24) - SH(19, 'right')) / (np.pi / 2.0))): put(sfx, stomp(), SH(19, 'right') + 0.4 + k_ * np.pi / 2.0, 0.35)   # its slow steps behind him
heart(S0(20), SH(24), 0.85)
for tt in np.arange(SH(20), EL(20), 0.9): put(sfx, sniff(0.3), tt + 0.1, 0.4)
for tt in np.arange(S0(21), SH(21, 'bumped'), 0.5): put(sfx, sniff(0.22), tt + 0.1, 0.45)
put(sfx, thud(90, 0.25), SH(21, 'bumped') + 0.18, 0.5)
put(sfx, creak(0.7, 380), SH(24) + 0.05, 0.45)                                                 # the gate
steps(SH(24, 'path'), wt(25, 'door'), 0.6, 0.14, 130)
for tt in (wt(24, 'One'), wt(24, 'time')): put(sfx, thud(110, 0.18), tt, 0.3)
tw = SH(26, 'turned')
for k_ in range(int((S0(27) - tw - 0.8) / (np.pi / 2.2))): put(sfx, stomp(), tw + 0.9 + k_ * np.pi / 2.2, 0.45 * (1 - k_ * 0.08))   # walking away
put(sfx, noise(S0(29) - S0(27), 40) * 2, S0(27), 0.15)                                         # night air
put(sfx, leaves(min(2.0, SH(29, 'stepped') - S0(29))), S0(29), 0.6)                            # the hedge rustles
put(sfx, leaves(0.9), SH(29, 'stepped'), 0.4)
steps(SH(29, 'stepped') + 0.2, SH(29, 'stepped') + 3.6, 1.2, 0.1, 140)                         # very, very carefully
steps(SH(33, 'started') + 0.1, S0(34), 0.15, 0.2, 130)                                         # Mochi runs
put(sfx, whoosh(0.35, 500, 3000), S0(34) + 0.05, 0.45); put(sfx, thud(100, 0.2), S0(34) + 0.25, 0.4)   # caught by the hood
put(sfx, creak(0.6, 320), S0(36) + 0.1, 0.3)                                                   # the door
put(sfx, sniff(0.6), SH(36, 'changed') + 0.5, 0.5); put(sfx, chime(392, 2.0), SH(36, 'changed') + 0.2, 0.25)   # out in the woods
voice, _ = sf.read('audio/voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
# duck music/sfx under the voice
e = np.abs(voice); k = int(0.05 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = np.maximum.accumulate(e[::-1] * 0 + e)  # smoothed envelope
duck = 1 - 0.6 * np.clip(e / 0.05, 0, 1); duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = music / max(1e-6, np.abs(music).max()) * 0.11 * duck; sfx = sfx / max(1e-6, np.abs(sfx).max()) * 0.32
mix = voice + music + sfx
sf.write('audio/premix.wav', np.clip(mix[:int(DUR * SR)], -1, 1), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/premix.wav', '-af', 'alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'audio/mix.wav'], check=True)
print('mix ok', DUR)
