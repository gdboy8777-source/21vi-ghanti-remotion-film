// Light diagnostic (no rendering): compiles every chapter against the alignment timing and reports engine issues / sync drift.
import { CHAPTERS } from "../src/film/chapters";
import { timelineOf } from "../src/film/Film";
import { BOUNDS } from "../src/film/timing";

let bad = 0;
CHAPTERS.forEach((c, k) => {
  try {
    const tl = timelineOf(k);
    const errs = tl.issues.filter((i) => i.level === "error");
    const drift = tl.sync.filter((s) => s.drift > 12);
    if (errs.length || drift.length) bad++;
    console.log(`${c.id.padEnd(22)} frames ${BOUNDS[k + 1] - BOUNDS[k]}  lines ${tl.lines.length} errs ${errs.length} drift>12f ${drift.length}`);
    errs.forEach((e) => console.log("   ERR", e.msg));
    drift.slice(0, 3).forEach((d) => console.log("   drift", d.what, d.drift));
  } catch (e) {
    bad++;
    console.log(c.id, "THROW", (e as Error).message.slice(0, 200));
  }
});
console.log(bad ? `${bad} chapter(s) need attention` : "ALL CHAPTERS COMPILE CLEAN");
