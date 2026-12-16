import ALIGN from "../../timing/align.json";
import { CHAPTERS } from "./chapters";

/** The narration audio is the master clock: every frame number below derives from the aligned audio seconds × 30. */
export const FPS = 30;
type AItem = { i: number; start: number; end: number; words: { t: string; s: number; e: number }[] };
const A = ALIGN as unknown as { duration: number; items: AItem[] };
const byItem: Record<number, AItem> = Object.fromEntries(A.items.map((x) => [x.i, x]));

export const AUDIO_SECONDS = A.duration;
export const TOTAL_FRAMES = Math.ceil(A.duration * FPS);
export const itemStart = (i: number) => Math.round(byItem[i].start * FPS);
export const itemEnd = (i: number) => Math.max(itemStart(i) + 6, Math.round(byItem[i].end * FPS));

/** chapter k occupies [B[k], B[k+1]) — boundaries sit in the middle of the silence between the last and first spoken items, so no word is ever cut */
export const BOUNDS: number[] = CHAPTERS.map((c, k) => {
  if (k === 0) return 0;
  const prevEnd = itemEnd(CHAPTERS[k - 1].to);
  const thisStart = itemStart(c.from);
  const mid = Math.round((prevEnd + thisStart) / 2);
  return Math.min(mid, thisStart - 2);
});
BOUNDS.push(TOTAL_FRAMES);

export const chapterFrames = (k: number) => BOUNDS[k + 1] - BOUNDS[k];

export function cuesFor(k: number) {
  const c = CHAPTERS[k];
  const b = BOUNDS[k];
  const cues: { start: number; end: number }[] = [];
  for (let i = c.from; i <= c.to; i++) cues.push({ start: itemStart(i) - b, end: itemEnd(i) - b });
  return { cues, durationFrames: chapterFrames(k) };
}

export function alignFor(k: number) {
  const c = CHAPTERS[k];
  const b = BOUNDS[k] / FPS;
  const out: Record<number, { text: string; t0: number; t1: number }[]> = {};
  (c.sayItems ?? []).forEach((item, li) => {
    const it = byItem[item];
    if (it?.words?.length) out[li] = it.words.map((w) => ({ text: w.t, t0: w.s - b, t1: w.e - b }));
  });
  return out;
}

export const chapterOfFrame = (f: number) => {
  for (let k = 0; k < CHAPTERS.length; k++) if (f < BOUNDS[k + 1]) return k;
  return CHAPTERS.length - 1;
};
