import json, re, numpy as np, soundfile as sf, librosa, os
os.environ['HF_HUB_DISABLE_XET'] = '1'
from faster_whisper import WhisperModel
wm = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=2)
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
def words(y, sr):
    segs, _ = wm.transcribe(librosa.resample(y, orig_sr=sr, target_sr=16000), word_timestamps=True, beam_size=5, condition_on_previous_text=False, language='en')
    return [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
def an(path):
    y, sr = sf.read(path, dtype='float32'); y = y / max(1e-6, np.sqrt(np.mean(y ** 2))) * 0.1; ws = words(y, sr)
    if not ws or ws[-1][0] != 'ever' or len(ws) < 6: return {'words': ' '.join(w[0] for w in ws)}
    f0, _, _ = librosa.pyin(y, fmin=130, fmax=600, sr=sr, frame_length=2048, hop_length=256); tt = np.arange(len(f0)) * 256 / sr; rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=256)[0][:len(f0)]
    pe = ws[-2][2]; s = ws[-1][1]; e = len(y) / sr
    # tighten the word start to where sound actually begins after the pause
    q = np.where((tt > pe + 0.02) & (rms > 0.25 * np.median(rms[tt < pe])))[0]; s2 = float(tt[q[0]]) if len(q) else s
    w = (tt >= s2) & ~np.isnan(f0); r = (tt < pe) & ~np.isnan(f0); fw = f0[w]; n = len(fw); ref = np.median(f0[r]); th = max(1, n // 3)
    return dict(total=round(e, 2), outside_end=round(pe, 2), ever_start=round(s2, 2), pause=round(s2 - pe, 2), dur=round(e - s2, 2), voiced=round(n * 256 / sr, 2), loud=round(float(20 * np.log10(rms[tt >= s2].max() / np.median(rms[tt < pe]))), 1),
                pitch=round(float(12 * np.log2(np.median(fw) / ref)), 1), start=round(float(12 * np.log2(np.median(fw[:th]) / ref)), 1), end=round(float(12 * np.log2(np.median(fw[-th:]) / ref)), 1), peak=round(float(12 * np.log2(fw.max() / ref)), 1)) if n >= 5 else {'few': n}
if __name__ == '__main__':
    takes = json.load(open('full.json')); res = {'current': an('../audio/line_000.wav')}; print('current', res['current'], flush=True)
    for k, (txt, seed) in enumerate(takes): res[k] = an(f'full_{k:02d}.wav'); print(k, txt[30:].ljust(12), seed, res[k], flush=True)
    json.dump(res, open('full_metrics.json', 'w'))
