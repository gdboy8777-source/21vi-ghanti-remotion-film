import { itemStart, itemEnd } from "../src/film/timing";
// representative frames for the style-validation / contact checks: [label, item, fraction of the item]
const picks: [string, number, number][] = [["voice-overlay-father", 10, 0.5], ["dialogue-two-shot-kaka", 37, 0.5], ["closeup-terror", 85, 0.6], ["give-bell", 143, 0.8], ["diary-devanagari", 165, 0.9], ["baada-wide", 175, 0.5], ["all-bells", 191, 0.5], ["door-writing", 224, 0.5]];
console.log(picks.map(([l, i, p]) => `${l}:${Math.round(itemStart(i) + (itemEnd(i) - itemStart(i)) * p)}`).join(" "));
