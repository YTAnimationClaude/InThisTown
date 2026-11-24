# measures how a word is delivered: pause before it, length, loudness against the rest of the line, pitch level and direction
import sys, numpy as np, soundfile as sf, librosa
def measure(path, s, e, prev_end):
    y, sr = sf.read(path, dtype='float32'); 
    if y.ndim > 1: y = y.mean(axis=1)
    f0, vf, _ = librosa.pyin(y, fmin=120, fmax=700, sr=sr, frame_length=2048, hop_length=256)
    tt = np.arange(len(f0)) * 256 / sr; rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=256)[0][:len(f0)]
    w = (tt >= s) & (tt <= e) & ~np.isnan(f0); rest = (tt < prev_end) & ~np.isnan(f0)
    fw = f0[w]; n = len(fw)
    if n < 4: return None
    third = max(1, n // 3); st = 12 * np.log2(np.median(fw[-third:]) / np.median(fw[:third]))
    return dict(pause=round(s - prev_end, 2), dur=round(e - s, 2), loud_db=round(20 * np.log10(rms[(tt >= s) & (tt <= e)].max() / np.median(rms[tt < prev_end])), 1),
                pitch_vs_line_st=round(12 * np.log2(np.median(fw) / np.median(f0[rest])), 1), peak_vs_line_st=round(12 * np.log2(fw.max() / np.median(f0[rest])), 1), glide_st=round(float(st), 1), total=round(len(y) / sr, 2))
if __name__ == '__main__': print(measure(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])))
