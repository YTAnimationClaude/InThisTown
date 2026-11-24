# "Ever" = everything after the longest silence that follows "outside"; pitch is given in semitones against the median pitch of the rest of the line
import json, sys, numpy as np, soundfile as sf, librosa
def an(path, after=0.85):
    y, sr = sf.read(path, dtype='float32'); y = y / np.sqrt(np.mean(y ** 2)) * 0.1
    hop = 128; r2 = librosa.feature.rms(y=y, frame_length=512, hop_length=hop)[0]; t2 = np.arange(len(r2)) * hop / sr; q = np.where((t2 > after) & (r2 < 0.012))[0]
    if len(q) < 8: return None
    run = max(np.split(q, np.where(np.diff(q) > 1)[0] + 1), key=len); pe, s = float(t2[run[0]]), float(t2[run[-1]])
    if s > len(y) / sr - 0.12: return None
    f0, _, _ = librosa.pyin(y, fmin=130, fmax=600, sr=sr, frame_length=2048, hop_length=256); tt = np.arange(len(f0)) * 256 / sr; rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=256)[0][:len(f0)]
    w = (tt >= s) & ~np.isnan(f0); fw = f0[w]; ref = np.median(f0[(tt < pe) & ~np.isnan(f0)])
    if len(fw) < 6: return dict(pause=round(s - pe, 2), word=round(len(y) / sr - s, 2), voiced=len(fw))
    th = max(1, len(fw) // 3); st = lambda v: round(float(12 * np.log2(v / ref)), 1)
    return dict(pause=round(s - pe, 2), word=round(len(y) / sr - s, 2), start=st(np.median(fw[:th])), mid=st(np.median(fw[th:2 * th])), end=st(np.median(fw[-th:])), peak=st(fw.max()), loud=round(float(20 * np.log10(rms[tt >= s].max() / np.median(rms[tt < pe]))), 1), total=round(len(y) / sr, 2), s=round(s, 3), pe=round(pe, 3))
if __name__ == '__main__':
    takes = json.load(open('hook/full.json')); print('old', an('old/line_000_v1.wav'))
    for k, (txt, seed) in enumerate(takes): print(k, txt[30:].ljust(12), an(f'hook/full_{k:02d}.wav'))
