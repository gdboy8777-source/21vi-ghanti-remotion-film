#!/usr/bin/env python3
"""Frame-accurate Hindi narration alignment (runs on GitHub Actions).
1. faster-whisper (hi, word timestamps) transcribes the REAL narration audio.
2. Script words are aligned to the recognised words (banded Needleman-Wunsch, fuzzy token similarity).
3. Item (sentence) start/end are refined to the true acoustic onset/offset using a 10 ms RMS envelope.
Output: timing/align.json  (seconds in the audio file; the audio is the master clock).
Honest label: ASR word timing + acoustic refinement - NOT a phoneme forced aligner."""
import json, re, sys, unicodedata, subprocess, wave, array, math
import numpy as np
from rapidfuzz import fuzz
from faster_whisper import WhisperModel

SRC = sys.argv[1]; ITEMS = sys.argv[2]; OUT = sys.argv[3]; MODEL = sys.argv[4] if len(sys.argv) > 4 else "small"
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",SRC,"-ac","1","-ar","16000","/tmp/a16.wav"],check=True)
w = wave.open("/tmp/a16.wav"); n = w.getnframes(); pcm = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32)/32768.0; sr = w.getframerate()
dur = n/sr
hop = int(sr*0.01); env = np.array([math.sqrt(float(np.mean(pcm[i:i+hop*2]**2))) for i in range(0, len(pcm)-hop*2, hop)])
peak = float(np.percentile(env, 97)); thr = max(peak*0.10, 0.004)

model = WhisperModel(MODEL, device="cpu", compute_type="int8", cpu_threads=4)
segs, info = model.transcribe("/tmp/a16.wav", language="hi", word_timestamps=True, vad_filter=True,
    vad_parameters=dict(min_silence_duration_ms=250), beam_size=2, condition_on_previous_text=False, temperature=0.0,
    initial_prompt="मोहन, नथुआ, जगत सिंह, जगता काका, बाड़ा, भैंसें, खूँटा, घंटी, अमावस, करईखेड़ा, बुंदेलखंड, पिताजी, अम्मा।")
asr = []
for s in segs:
    for ww in (s.words or []):
        asr.append((ww.word.strip(), float(ww.start), float(ww.end)))
print("asr words", len(asr), "dur", dur, flush=True)

def norm(t):
    t = unicodedata.normalize("NFC", t)
    t = t.replace("\u093c", "").replace("\u0901", "\u0902").replace("ड़","ड").replace("ढ़","ढ").replace("क़","क").replace("ख़","ख").replace("ग़","ग").replace("ज़","ज").replace("फ़","फ")
    return re.sub(r"[^\u0900-\u097F\w]", "", t.replace("\u0964",""))

script = json.load(open(ITEMS, encoding="utf-8"))["items"]
sw = []  # (item index, word)
for it in script:
    for tok in re.findall(r"[^\s]+", it["text"]):
        nt = norm(tok)
        if nt: sw.append((it["i"], tok, nt))
aw = [(norm(t), s, e) for t, s, e in asr if norm(t)]
N, M = len(sw), len(aw)
print("script words", N, "asr words", M, flush=True)
band = 220; GAP = -0.35
NEG = -1e9
score = {}  # banded DP
def sim(i, j):
    a, b = sw[i][2], aw[j][0]
    r = fuzz.ratio(a, b) / 100.0
    need = 0.85 if min(len(a), len(b)) <= 3 else 0.6   # short function words must match (almost) exactly
    return (r - need) * 3.0 + 0.4 if r >= need else -0.9
D = [dict() for _ in range(N+1)]; B = [dict() for _ in range(N+1)]
def center(i): return int(i * M / max(N,1))
for j in range(0, min(M, band)+1): D[0][j] = j*GAP; B[0][j] = 2
for i in range(1, N+1):
    c = center(i)
    for j in range(max(0, c-band), min(M, c+band)+1):
        best = NEG; bk = 0
        if j > 0 and (i-1) in range(N+1) and (j-1) in D[i-1]:
            v = D[i-1][j-1] + sim(i-1, j-1)
            if v > best: best, bk = v, 1
        if j in D[i-1]:
            v = D[i-1][j] + GAP
            if v > best: best, bk = v, 3   # script word unmatched
        if (j-1) in D[i]:
            v = D[i][j-1] + GAP
            if v > best: best, bk = v, 2   # extra ASR word
        if bk: D[i][j] = best; B[i][j] = bk
i, j = N, M
if j not in D[i]: j = max(D[i], key=lambda k: D[i][k])
match = {}
while i > 0 and j >= 0:
    k = B[i].get(j, 3)
    if k == 1:
        if sim(i-1, j-1) > 0: match[i-1] = j-1
        i -= 1; j -= 1
    elif k == 3: i -= 1
    else: j -= 1
print("matched script words", len(match), "/", N, flush=True)

# per-word times (interpolate unmatched between anchors)
t0 = [None]*N; t1 = [None]*N
for i, j in match.items(): t0[i] = aw[j][1]; t1[i] = aw[j][2]
anch = [i for i in range(N) if t0[i] is not None]
if not anch: raise SystemExit("no anchors - alignment failed")
# cumulative speech-activity curve (closing gaps < 150 ms) → unmatched words are spread over SPEECH time, weighted by characters
act = (env >= thr).astype(np.float32); k = 15
act = np.convolve(act, np.ones(k), "same") > 0
cum = np.concatenate([[0.0], np.cumsum(act.astype(np.float32)) * 0.01])
def t_at_speech(c):
    j = int(np.searchsorted(cum, c)); return min(len(env) * 0.01, max(0.0, j * 0.01))
def speech_cum(t): return float(cum[min(len(cum) - 1, max(0, int(t / 0.01)))])
clen = [max(1, len(sw[i][2])) for i in range(N)]
def fill(i):
    prev = max([a for a in anch if a < i], default=None); nxt = min([a for a in anch if a > i], default=None)
    if prev is None: return (max(0, t0[nxt]-0.25*(nxt-i)), t0[nxt])
    if nxt is None: return (t1[prev], min(dur, t1[prev]+0.25*(i-prev)))
    a = t1[prev]; b = t0[nxt]; ca, cb = speech_cum(a), speech_cum(b)
    run = clen[prev + 1:nxt]; tot = float(sum(run)) or 1.0; before = float(sum(clen[prev + 1:i]))
    s0 = ca + (cb - ca) * before / tot; s1 = ca + (cb - ca) * (before + clen[i]) / tot
    return (t_at_speech(s0), t_at_speech(s1))
for i in range(N):
    if t0[i] is None:
        a, b = fill(i); t0[i], t1[i] = a, max(a+0.05, b)

def refine_onset(t):
    lo = max(0, int((t-0.40)/0.01)); hi = min(len(env)-1, int((t+0.30)/0.01))
    for k in range(lo, hi):
        if env[k] >= thr and env[k:k+3].min() >= thr*0.7: return k*0.01
    return t
def refine_offset(t):
    lo = max(0, int((t-0.30)/0.01)); hi = min(len(env)-1, int((t+0.45)/0.01))
    last = None
    for k in range(lo, hi):
        if env[k] >= thr: last = k
    return (last+1)*0.01 if last is not None else t

# pause-delimited speech segments (>=250 ms silence) – item edges are snapped to real segment boundaries when one is close
segsE = []; st = None; q = 0
for k_, v_ in enumerate(env >= thr):
    if v_:
        if st is None: st = k_
        q = 0
    elif st is not None:
        q += 1
        if q >= 25: segsE.append((st * 0.01, (k_ - q + 1) * 0.01)); st = None; q = 0
if st is not None: segsE.append((st * 0.01, len(env) * 0.01))
def snap_start(t, tol=0.7):
    c = min(segsE, key=lambda s_: abs(s_[0] - t)); return c[0] if abs(c[0] - t) <= tol else t
def snap_end(t, tol=0.7):
    c = min(segsE, key=lambda s_: abs(s_[1] - t)); return c[1] if abs(c[1] - t) <= tol else t
items = []
for it in script:
    idxs = [k for k, (ii, _, _) in enumerate(sw) if ii == it["i"]]
    if not idxs: continue
    s = t0[idxs[0]]; e = t1[idxs[-1]]
    ms = sum(1 for k in idxs if k in match)
    items.append({"i": it["i"], "who": it["who"], "start_asr": round(s,3), "end_asr": round(e,3),
        "start": round(snap_start(refine_onset(s)),3), "end": round(snap_end(refine_offset(e)),3),
        "matched": ms, "words_total": len(idxs),
        "words": [{"t": sw[k][1], "s": round(t0[k],3), "e": round(t1[k],3), "m": (k in match)} for k in idxs]})
# monotonic guard
for a, b in zip(items, items[1:]):
    if b["start"] < a["end"]: b["start"] = round(a["end"] + 0.02, 3)
    if b["end"] <= b["start"]: b["end"] = round(b["start"] + 0.2, 3)
poor = [x["i"] for x in items if x["matched"] < 0.5*x["words_total"]]
rate = [(x["i"], round(sum(len(w["t"]) for w in x["words"]) / max(0.2, x["end"] - x["start"]), 1)) for x in items]
odd = [r for r in rate if r[1] < 5 or r[1] > 26]
out = {"audio": SRC, "duration": dur, "sample_rate_16k_analysis": sr, "model": MODEL, "method": "faster-whisper word timestamps + banded sequence alignment to script + 10ms RMS onset/offset refinement (NOT a phoneme forced aligner)",
       "asr_words": len(asr), "script_words": N, "matched_words": len(match), "low_confidence_items": poor, "speech_rate_outliers_chars_per_s": odd, "items": items,
       "asr_raw": [{"t": t, "s": round(s,3), "e": round(e,3)} for t, s, e in asr]}
json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("items", len(items), "low confidence", len(poor), poor[:30])
