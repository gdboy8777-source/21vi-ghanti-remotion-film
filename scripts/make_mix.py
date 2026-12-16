#!/usr/bin/env python3
"""Final audio mix: narration (master clock, t=0, never shifted/stretched) + music ducked ~30 dB below narration + sparse low-level SFX/ambience.
usage: make_mix.py inputs/narration.wav inputs/music.mp3 timing/align.json out/mix.wav"""
import json, subprocess, sys, wave, math, re
import numpy as np
NAR, MUS, ALIGN, OUT = sys.argv[1:5]
SR = 48000
A = json.load(open(ALIGN, encoding="utf-8")); DUR = A["duration"]
t0 = {it["i"]: it["start"] for it in A["items"]}; t1 = {it["i"]: it["end"] for it in A["items"]}
N = int(math.ceil(DUR * SR)); rng = np.random.default_rng(21)
sfx = np.zeros(N, dtype=np.float32)
def add(t, sig, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    j = min(N, i + len(sig)); sfx[i:j] += (sig[: j - i] * g).astype(np.float32)
def bell(dur=2.6, f0=1180.0, g=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * t + p) * np.exp(-t / d) for a, r, d, p in [(1.0, 1.0, 0.9, 0), (0.55, 2.76, 0.5, 1), (0.35, 5.4, 0.3, 2), (0.2, 8.93, 0.18, 3)])
    s *= np.minimum(1, t / 0.002)
    return (s / np.max(np.abs(s)) * g).astype(np.float32)
def thud(g=0.5):
    t = np.arange(int(0.22 * SR)) / SR
    return (np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.05) * g + rng.normal(0, 0.05, len(t)) * np.exp(-t / 0.02)).astype(np.float32)
def knock(g=0.8):
    t = np.arange(int(0.18 * SR)) / SR
    return (np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.04) * g + np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.02) * 0.4 * g).astype(np.float32)
def bark(g=0.5):
    t = np.arange(int(0.25 * SR)) / SR
    f = 520 - 260 * t
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) * (1 + 0.4 * np.sin(2 * np.pi * 60 * t)) * g).astype(np.float32)
# --- story-specific events (anchored to the aligned item onsets) ---
for i in (66, 68, 69, 214, 231): add(t0[i] + 0.12, bell(2.4, 1180), 0.9)
add(t0[64] + 0.05, bell(1.8, 1180), 0.5)
for k in range(21): add(t0[191] + 0.1 + k * 0.05 + rng.uniform(0, 0.05), bell(3.2, rng.uniform(900, 1500)), 0.35)
add(t0[207] + 0.1, bell(3.4, 1180), 0.9); add(t0[236] + 6.5, bell(3.0, 1180), 0.5)
t = t0[95]
while t < t1[98]: add(t, thud(), 0.5); t += 0.95
for k in range(3): add(t0[149] + 0.25 + k * 0.42, knock(), 0.9)
add(t0[171] + 0.4, bark(), 0.6); add(t0[171] + 1.1, bark(), 0.5)
# --- ambience: crickets on night spans, rain on the after-rain evening ---
def span(a, b, kind, g):
    s, e = int(t0[a] * SR), int(t1[b] * SR); n = e - s
    t = np.arange(n) / SR
    env = np.minimum(1, np.minimum(t / 2.0, (n / SR - t) / 2.0))
    if kind == "cricket":
        sig = np.sin(2 * np.pi * 4300 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * t)) ** 3 + 0.6 * np.sin(2 * np.pi * 5100 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 6.1 * t + 1)) ** 3
    else:
        sig = rng.normal(0, 1, n); sig = np.convolve(sig, np.ones(6) / 6, mode="same")
    sfx[s:e] += (sig * env * g).astype(np.float32)
for a, b in [(1, 17), (46, 54), (57, 106), (125, 133), (169, 208), (212, 243)]: span(a, b, "cricket", 0.035)
span(55, 56, "rain", 0.05)
sfx = np.clip(sfx, -1, 1)
w = wave.open("/tmp/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sfx * 32767).astype("<i2").tobytes()); w.close()
def mean_db(path, extra=()):
    r = subprocess.run(["ffmpeg", "-i", path, *extra, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.search(r"mean_volume: (-?[\d.]+) dB", r).group(1))
nm = mean_db(NAR); ngain = -20.0 - nm
mm = mean_db(MUS, ("-t", "120",)); mgain = (-20.0 - 30.0) - mm  # music mean level = narration mean - 30 dB (initial reference), then ducked further
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=mono,volume={ngain:.2f}dB,asplit=2[n1][n2];"
      f"[1:a]aresample={SR},aformat=channel_layouts=mono,volume={mgain:.2f}dB,atrim=0:{DUR:.3f},asetpts=N/SR/TB[m];"
      f"[m][n1]sidechaincompress=threshold=0.01:ratio=8:attack=30:release=600[md];"
      f"[2:a]aresample={SR},volume=-17dB[sx];"
      f"[n2][md][sx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,aformat=channel_layouts=stereo[out]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", NAR, "-stream_loop", "-1", "-i", MUS, "-i", "/tmp/sfx.wav", "-filter_complex", fc, "-map", "[out]", "-t", f"{DUR:.3f}", "-ar", str(SR), OUT], check=True)
print("mix ok; narration gain %.1f dB, music gain %.1f dB" % (ngain, mgain))
