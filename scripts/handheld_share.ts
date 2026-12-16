import { CHAPTERS } from "../src/film/chapters";
import { BOUNDS, TOTAL_FRAMES } from "../src/film/timing";
let h = 0; const rows: string[] = [];
CHAPTERS.forEach((c, k) => { const d = (BOUNDS[k + 1] - BOUNDS[k]) / 30; if (c.handheld > 0) { h += d; rows.push(`${c.id} ${d.toFixed(1)}s hh=${c.handheld}`); } });
console.log(rows.join("\n")); console.log(`handheld ${h.toFixed(1)}s of ${(TOTAL_FRAMES / 30).toFixed(1)}s = ${((h / (TOTAL_FRAMES / 30)) * 100).toFixed(1)}%`);
