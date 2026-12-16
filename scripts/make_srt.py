#!/usr/bin/env python3
"""Separate Hindi .srt (never burned in) from the aligned narration timing. usage: make_srt.py timing/align.json out/hindi.srt"""
import json, re, sys
A = json.load(open(sys.argv[1], encoding="utf-8")); out = []
def ts(t):
    ms = int(round(t * 1000)); h, r = divmod(ms, 3600000); m, r = divmod(r, 60000); s, ms = divmod(r, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
END = re.compile(r"[।?!…]$|[.]$")
cues = []
for it in A["items"]:
    words = it["words"]; chunk = []; chars = 0
    def flush(last=False):
        global chunk, chars
        if not chunk: return
        cues.append([chunk[0]["s"], chunk[-1]["e"], " ".join(w["t"] for w in chunk)])
        chunk = []; chars = 0
    for k, w in enumerate(words):
        chunk.append(w); chars += len(w["t"]) + 1
        if END.search(w["t"]) and chars > 18 or chars > 70 or (w["t"].endswith(",") and chars > 46): flush()
    flush()
    # first cue starts at the refined acoustic onset, last cue ends at the refined offset of the item
    first = len(cues) - sum(1 for _ in range(0))  # placeholder to keep structure simple
    item_cues = [c for c in cues if it["start_asr"] - 1e-3 <= c[0] <= it["end_asr"] + 1e-3] if "start_asr" in it else []
    if item_cues:
        item_cues[0][0] = it["start"]; item_cues[-1][1] = it["end"]
cues.sort(key=lambda c: c[0])
for a, b in zip(cues, cues[1:]):
    if a[1] > b[0] - 0.02: a[1] = max(a[0] + 0.3, b[0] - 0.02)
with open(sys.argv[2], "w", encoding="utf-8") as f:
    for i, (s, e, t) in enumerate(cues, 1):
        f.write(f"{i}\n{ts(s)} --> {ts(max(e, s + 0.3))}\n{t}\n\n")
print("cues", len(cues))
