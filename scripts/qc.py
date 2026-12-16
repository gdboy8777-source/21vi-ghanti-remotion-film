#!/usr/bin/env python3
"""QC on the FINAL ENCODED video. usage: qc.py final.mp4 narration.wav timing/align.json out/"""
import json, subprocess, sys, math, os
import numpy as np
V, NAR, ALIGN, OUT = sys.argv[1:5]
A = json.load(open(ALIGN, encoding="utf-8"))
def probe(path):
    return json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", path], capture_output=True, text=True).stdout)
p = probe(V); vs = next(s for s in p["streams"] if s["codec_type"] == "video"); as_ = next(s for s in p["streams"] if s["codec_type"] == "audio")
exp_frames = math.ceil(A["duration"] * 30)
rep = {"width": vs["width"], "height": vs["height"], "fps": vs["r_frame_rate"], "frames_decoded": int(vs["nb_read_frames"]), "frames_expected": exp_frames,
       "video_duration": float(vs.get("duration", 0)), "audio_duration": float(as_.get("duration", 0)), "audio_codec": as_["codec_name"], "narration_duration": A["duration"]}
rep["frame_count_ok"] = rep["frames_decoded"] == exp_frames
rep["resolution_ok"] = (rep["width"], rep["height"]) == (1920, 1080)
rep["av_duration_delta_ms"] = round((rep["audio_duration"] - rep["video_duration"]) * 1000, 1)
# audio alignment of the encoded audio against the original narration (cross-correlation of 10 ms envelopes)
def env(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); h = 80
    return np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)])
a, b = env(NAR), env(V); n = min(len(a), len(b)); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
c = np.fft.irfft(np.fft.rfft(a, 2 * n) * np.conj(np.fft.rfft(b, 2 * n)))
lags = np.concatenate([c[-50:], c[:51]]); k = int(np.argmax(lags)) - 50
rep["narration_vs_final_audio_lag_ms"] = k * 10; rep["narration_vs_final_audio_lag_ok"] = abs(k) <= 2
# per-segment check at many points: compare local lag around 40 positions
res = []
for pos in np.linspace(0.02, 0.98, 40):
    s = int(pos * n); w = 600; aa = a[s:s + w]; bb = b[s:s + w]
    if len(aa) < w or aa.std() < 1e-6: continue
    cc = np.fft.irfft(np.fft.rfft(aa, 2 * w) * np.conj(np.fft.rfft(bb, 2 * w))); L = np.concatenate([cc[-15:], cc[:16]]); res.append((int(np.argmax(L)) - 15) * 10)
rep["local_lag_ms_min_max"] = [min(res), max(res)] if res else None
json.dump(rep, open(os.path.join(OUT, "qc_numeric.json"), "w"), indent=1)
print(json.dumps(rep, indent=1))
sys.exit(0 if rep["frame_count_ok"] and rep["resolution_ok"] and rep["narration_vs_final_audio_lag_ok"] else 1)
