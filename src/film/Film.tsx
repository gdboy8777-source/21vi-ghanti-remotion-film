import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { EpisodeView } from "../engine/Episode";
import { compile, type Timeline } from "../engine/timeline";
import { FONT } from "../engine/fonts";
import { CHAPTERS } from "./chapters";
import { TEXT } from "./dsl";
import { BOUNDS, alignFor, chapterFrames, cuesFor, itemEnd, itemStart } from "./timing";

const SEED = 7;
const cache = new Map<number, Timeline>();
export function timelineOf(k: number): Timeline {
  let tl = cache.get(k);
  if (!tl) {
    const c = CHAPTERS[k];
    tl = compile({ key: c.id, title: c.title, en: c.title, scene: c.scene, logline: c.title, roles: c.roles, beats: c.beats, genre: "horror" }, SEED, { audio: cuesFor(k), align: alignFor(k) });
    cache.set(k, tl);
  }
  return tl;
}

const VOICE_STYLE: Record<string, { color: string; border: string; italic?: boolean }> = {
  unknown: { color: "#dfe6f3", border: "#8aa0c8" },
  father: { color: "#e9e2d0", border: "#a89a78" },
  "mother-imitation": { color: "#ece0d6", border: "#a88f86" },
  keeper: { color: "#e6dde6", border: "#9a7fa8" },
  nathua: { color: "#e9e2d0", border: "#a89a78" },
  thought: { color: "#cfd8e6", border: "#6f819f", italic: true },
};

/** Unseen / supernatural / diary voices: drawn at the real audio onset, in the top safe strip (never over faces). */
const VoiceOverlay: React.FC<{ k: number }> = ({ k }) => {
  const c = CHAPTERS[k];
  const f = useCurrentFrame();
  if (!c.voices) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Object.entries(c.voices).map(([key, kind]) => {
        const i = Number(key);
        const a = itemStart(i) - BOUNDS[k];
        const b = itemEnd(i) - BOUNDS[k] + 10;
        if (f < a - 2 || f > b + 8) return null;
        const op = interpolate(f, [a, a + 6, b - 6, b + 8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const text = TEXT(i);
        if (kind === "diary") {
          const shown = Math.floor(interpolate(f, [a, itemEnd(i) - BOUNDS[k] - 8], [0, [...text].length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          return (
            <div key={i} style={{ position: "absolute", right: 70, top: 50, width: 780, opacity: op, transform: "rotate(1.2deg)", background: "#efe0b8", border: "5px solid #2b1d33", borderRadius: 10, padding: "26px 34px 30px", boxShadow: "0 8px 0 rgba(43,29,51,0.35)", backgroundImage: "repeating-linear-gradient(transparent 0 52px, rgba(120,90,60,0.28) 52px 54px)" }}>
              <div style={{ fontFamily: FONT, fontSize: 40, lineHeight: "54px", color: "#2b1d33", fontWeight: 600 }}>{[...text].slice(0, shown).join("")}</div>
            </div>
          );
        }
        const st = VOICE_STYLE[kind] ?? VOICE_STYLE.unknown;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center", opacity: op * (0.88 + 0.12 * Math.sin(f / 5)) }}>
            <div style={{ maxWidth: 1250, background: "rgba(14,18,36,0.74)", border: `4px dashed ${st.border}`, borderRadius: 40, padding: "14px 44px", fontFamily: FONT, fontSize: 56, fontWeight: 700, lineHeight: 1.35, color: st.color, fontStyle: st.italic ? "italic" : "normal", textAlign: "center", textShadow: "0 3px 0 rgba(0,0,0,0.5)" }}>{text}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ChapterView: React.FC<{ k: number }> = ({ k }) => {
  const tl = useMemo(() => timelineOf(k), [k]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <EpisodeView tl={tl} handheld={CHAPTERS[k].handheld} bubbles boil={false} grain={false} debug={false} v2 />
      <VoiceOverlay k={k} />
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {CHAPTERS.map((c, k) => (
      <Sequence key={c.id} from={BOUNDS[k]} durationInFrames={chapterFrames(k)} name={c.id}>
        <ChapterView k={k} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
