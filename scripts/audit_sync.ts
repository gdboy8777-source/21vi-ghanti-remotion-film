// Sync audit of the animation source against the aligned narration: every dialogue/narration cue, the viseme onset of each spoken line.
import fs from "fs";
import { CHAPTERS } from "../src/film/chapters";
import { timelineOf } from "../src/film/Film";
import { BOUNDS, itemStart, itemEnd, FPS, TOTAL_FRAMES } from "../src/film/timing";

const rows: any[] = [];
let worst = 0;
CHAPTERS.forEach((c, k) => {
  const tl = timelineOf(k);
  tl.lines.forEach((l, li) => {
    const item = c.sayItems![li];
    const wantS = itemStart(item) - BOUNDS[k], wantE = itemEnd(item) - BOUNDS[k];
    const seg = l.track?.segs.find((s: any) => s.k !== "REST");
    const onset = seg ? seg.f0 : null;
    const d = onset === null ? null : onset - wantS;
    if (d !== null) worst = Math.max(worst, Math.abs(d));
    rows.push({ chapter: c.id, item, kind: "say", cueStart: wantS, lineStart: l.start, lineEnd: l.end, wantEnd: wantE, firstVisemeOnsetDeltaFrames: d });
  });
  tl.narr.forEach((nr) => rows.push({ chapter: c.id, kind: "narr", f0: nr.f0, f1: nr.f1 }));
  const late = tl.sync.filter((s) => s.drift > 6);
  late.forEach((s) => rows.push({ chapter: c.id, kind: "action-late", what: s.what, frame: s.frame, driftFrames: s.drift }));
});
const mismatch = rows.filter((r) => r.kind === "say" && (r.lineStart !== r.cueStart || Math.abs(r.lineEnd - r.wantEnd) > 1));
const late = rows.filter((r) => r.kind === "action-late");
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/sync_audit.json", JSON.stringify({ fps: FPS, totalFrames: TOTAL_FRAMES, dialogueLines: rows.filter((r) => r.kind === "say").length, cueMismatches: mismatch.length, worstVisemeOnsetDeltaFrames: worst, actionsLate: late.length, rows }, null, 1));
console.log(`dialogue lines ${rows.filter((r) => r.kind === "say").length}; cue mismatches ${mismatch.length}; worst viseme-onset delta ${worst}f; actions >6f late ${late.length}`);
late.slice(0, 25).forEach((r) => console.log("  late:", r.chapter, r.what, r.driftFrames + "f"));
