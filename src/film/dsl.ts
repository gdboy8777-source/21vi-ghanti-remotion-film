import type { Action, CharSpec, Emotion, GestureName, RoleSlot, SceneId } from "../engine/types";
import SCRIPT from "../../timing/script_items.json";

export const ITEMS = SCRIPT.items as { i: number; who: string; text: string }[];
export const TEXT = (i: number) => ITEMS[i].text;

/**
 * Beat DSL. EVERY script item is bound to exactly one helper call (n / s / v), in script order.
 * The compiler consumes one audio cue per narrate/say action, so cue k == script item (from + k).
 * Each helper first `sync`s the action chain to the item's audio cue, so physical actions that illustrate a line
 * start with that line (never before it).
 */
let USED: number[] = [];
let SAYS: number[] = [];
const take = (i: number) => {
  USED.push(i);
  return i;
};

type Ex = { emo?: Emotion; emo2?: Emotion; mix?: number; g?: GestureName; pointAt?: string; to?: string | string[] };

const wrap = (lead: number, main: Action, pre: Action[]): Action[] => [{ t: "sync", lead }, pre.length ? { t: "par", actions: [...pre, main] } : main];

/** narration item */
export const n = (i: number, ...pre: Action[]): Action[] => wrap(0, { t: "narrate", text: TEXT(take(i)) }, pre);
/** spoken dialogue by a visible character (Hindi lip-sync from the real audio timing) */
export const s = (i: number, who: string, ex: Ex = {}, ...pre: Action[]): Action[] => {
  SAYS.push(i);
  return wrap(8, { t: "say", who, text: TEXT(take(i)), ...ex }, pre);
};
/** off-screen / supernatural / inner voice — no visible speaker; shown by the VoiceOverlay at its real audio timing */
export const v = (i: number, ...pre: Action[]): Action[] => wrap(0, { t: "narrate", text: TEXT(take(i)) }, pre);

// small action constructors
export const emote = (who: string, emo: Emotion): Action => ({ t: "emote", who, emo });
export const look = (who: string, at: string, dur = 50): Action => ({ t: "look", who, at, dur });
export const walk = (who: string, to: string | { near: string; gap?: number }): Action => ({ t: "walk", who, to });
export const enter = (who: string, from: string, to: string | { near: string; gap?: number }): Action => ({ t: "enter", who, from, to });
export const fx = (kind: Extract<Action, { t: "fx" }>["kind"], mode?: string, o: { level?: number; dur?: number; who?: string; delay?: number } = {}): Action => ({ t: "fx", kind, mode, ...o });
export const cond = (who: string, kind: Extract<Action, { t: "condition" }>["kind"], site?: Extract<Action, { t: "condition" }>["site"], level = 1): Action => ({ t: "condition", who, kind, site, level });
export const posture = (who: string, mode: Extract<Action, { t: "posture" }>["mode"], dur = 24): Action => ({ t: "posture", who, mode, dur });
export const react = (who: string, kind: Extract<Action, { t: "react" }>["kind"], dur = 30): Action => ({ t: "react", who, kind, dur });
export const grab = (who: string, target: string): Action => ({ t: "strike", who, target, kind: "grab" });
export const seq = (...actions: Action[]): Action => ({ t: "seq", actions });
export const par = (...actions: Action[]): Action => ({ t: "par", actions });
export const event = (name: Extract<Action, { t: "event" }>["name"]): Action => ({ t: "event", name });
export const wait = (frames: number): Action => ({ t: "wait", frames });

export interface Chapter {
  id: string;
  title: string; // production label
  from: number;
  to: number; // inclusive script item range
  scene: SceneId;
  roles: RoleSlot[];
  beats: Action[];
  handheld: number; // 0 = stable (default); >0 = motivated handheld intensity
  flashback?: boolean;
  /** items that are voices/diary pages (no visible speaker) → overlay */
  sayItems?: number[]; // script item of each dialogue line, in order (for per-word lip-sync timing)
  voices?: Record<number, "unknown" | "father" | "mother-imitation" | "nathua" | "diary" | "thought" | "keeper">;
}

export function chapter(c: Omit<Chapter, "beats" | "handheld"> & { handheld?: number }, build: () => Action[][]): Chapter {
  USED = [];
  SAYS = [];
  const beats = build().flat();
  const want = Array.from({ length: c.to - c.from + 1 }, (_, k) => c.from + k);
  if (USED.length !== want.length || USED.some((x, k) => x !== want[k])) {
    throw new Error(`chapter ${c.id}: items ${USED.join(",")} != expected ${c.from}..${c.to}`);
  }
  return { ...c, handheld: c.handheld ?? 0, beats, sayItems: [...SAYS] };
}

/** fixed character design sheet (applied on top of the Indian-Edition archetype so looks never drift between chapters) */
export const DESIGN: Record<string, { pool: string[]; spec: Partial<CharSpec> }> = {
  // MOHAN — present day, ~24, slim rural young adult, muted olive cotton shirt, dusty trousers, sandals
  mohan: { pool: ["up_kisan"], spec: { name: "मोहन", age: "adult", gender: "m", build: "slim", scale: 0.99, hair: "short", hairColor: "#1d1520", beard: "stubble", beardColor: "#2b1d33", outfit: "shirt-pant", top: "#7d8f6a", bottom: "#5f5a4a", footwear: "sandal", glasses: false, wrinkles: false, face: "oval", brow: "arched", nose: "normal", gamchha: false } },
  // MOHAN as a child (memory)
  mohan_k: { pool: ["gaon_ladka"], spec: { name: "मोहन", face: "round", top: "#c7a35a", bottom: "#6b5a48" } },
  // MOTHER — ~50, widow: plain faded cotton saree, no sindoor / bangles / bindi, greying bun, worn face
  maa: { pool: ["gaon_grihini"], spec: { name: "माँ", age: "adult", gender: "f", build: "mid", scale: 0.95, outfit: "saree", top: "#8b7d66", bottom: "#8b7d66", accent: "#a38d6e", hair: "jooda", hairColor: "#5a4e58", wrinkles: true, sindoor: false, bindi: undefined, bangles: undefined, mangalsutra: false, jewel: "none", footwear: "barefoot", face: "heart", brow: "normal", nose: "small" } },
  // MOTHER as a small girl, 22 years ago
  maa_k: { pool: ["gaon_ladki"], spec: { name: "माँ", top: "#b5603c", face: "round" } },
  // FATHER — 35-45 in memory: cream kurta-dhoti, moustache, calm
  baap: { pool: ["up_kisan"], spec: { name: "पिताजी", age: "adult", gender: "m", build: "mid", scale: 1.02, hair: "short", hairColor: "#251b28", beard: "moustache", beardColor: "#251b28", outfit: "dhoti-kurta", top: "#e8dfc8", bottom: "#efe6d2", footwear: "sandal", face: "square", brow: "normal", nose: "broad", wrinkles: false } },
  // JAGTA KAKA — 60-70, thin, white pagri, grey moustache
  kaka: { pool: ["dada_ji"], spec: { name: "जगता काका", age: "elder", gender: "m", build: "slim", scale: 0.94, hair: "pagri", accent: "#f1ead8", hairColor: "#bdb7c0", beard: "moustache", beardColor: "#cfcad2", outfit: "dhoti-kurta", top: "#d9cfb8", bottom: "#e9dfc8", footwear: "sandal", wrinkles: true, face: "long", brow: "thick", nose: "sharp" } },
  // JAGAT SINGH — present ~65: sturdy, maroon pagri, handlebar moustache, cleaner/better cloth
  jagat: { pool: ["up_kisan"], spec: { name: "जगत सिंह", age: "adult", gender: "m", build: "stocky", scale: 1.03, hair: "pagri", accent: "#8a2f2a", hairColor: "#a39ca6", beard: "handlebar", beardColor: "#a39ca6", outfit: "dhoti-kurta", top: "#ece4d0", bottom: "#f2ead8", footwear: "shoes", watch: true, wrinkles: true, face: "square", brow: "thick", nose: "broad" } },
  // JAGAT SINGH — 22 years ago (same face identity, younger: black hair & moustache, no wrinkles)
  jagat_y: { pool: ["up_kisan"], spec: { name: "जगत सिंह", age: "adult", gender: "m", build: "stocky", scale: 1.03, hair: "pagri", accent: "#8a2f2a", hairColor: "#1d1520", beard: "handlebar", beardColor: "#1d1520", outfit: "dhoti-kurta", top: "#ece4d0", bottom: "#f2ead8", footwear: "shoes", watch: false, wrinkles: false, face: "square", brow: "thick", nose: "broad" } },
  // NATHUA — young cattle-keeper (flashback AND the restrained ghost): lean, worn off-white kurta-dhoti, gamchha, barefoot
  nathua: { pool: ["bihar_mazdoor"], spec: { name: "नथुआ", age: "adult", gender: "m", build: "slim", scale: 1.0, hair: "short", hairColor: "#1d1520", beard: "none", outfit: "dhoti-kurta", top: "#e4dcc6", bottom: "#ebe2cc", footwear: "barefoot", gamchha: true, accent: "#b9473a", wrinkles: false, face: "long", brow: "normal", nose: "normal" } },
  // NATHUA'S MOTHER (waiting for her son)
  dadi: { pool: ["dadi"], spec: { name: "नथुआ की माँ", top: "#cfc8bc", sindoor: false, bangles: undefined, mangalsutra: false } },
};

export const role = (id: string, spot: string, o: Partial<RoleSlot> = {}): RoleSlot => {
  const key = id.replace(/\d+$/, "");
  const d = DESIGN[DESIGN[id] ? id : key];
  if (!d) throw new Error("no design for role " + id);
  return { id, pool: d.pool, spot, spec: d.spec, ...o };
};
