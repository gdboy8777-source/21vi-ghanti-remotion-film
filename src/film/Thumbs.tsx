import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { EpisodeFrame } from "../engine/Episode";
import { compile } from "../engine/timeline";
import { FONT } from "../engine/fonts";
import type { Action, RoleSlot, SceneId } from "../engine/types";
import { role, emote, fx, grab, cond, walk } from "./dsl";

/**
 * Three ORIGINAL YouTube thumbnails (1280×720). Each is a purpose-staged shot (own scene set-up, own pose, own camera) rendered
 * with the same Indian-Edition engine, plus Devanagari typography — never a frame taken from the finished film.
 */
const shot = (scene: SceneId, roles: RoleSlot[], beats: Action[], key: string) => compile({ key, title: key, en: key, scene, logline: key, roles, beats, genre: "horror" }, 11);

const Text: React.FC<{ children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties }> = ({ children, size, color = "#ffd23f", style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, color, WebkitTextStroke: `${Math.round(size / 9)}px #1a1020`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.55)", ...style }}>{children}</div>
);

const Frame: React.FC<{ tl: ReturnType<typeof shot>; f: number; children: React.ReactNode; tint?: string }> = ({ tl, f, children, tint }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <div style={{ width: 1920, height: 1080, transform: "scale(0.66667)", transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>
      <EpisodeFrame tl={tl} f={f} handheld={0} bubbles={false} boil={false} grain={false} debug={false} v2 />
    </div>
    {tint && <AbsoluteFill style={{ background: tint }} />}
    {children}
  </AbsoluteFill>
);

/** T1 — extreme emotion close-up: Mohan, lantern in hand, at the baada at night */
export const Thumb1: React.FC = () => {
  const tl = useMemo(() => shot("kh-baada-haunt", [role("mohan", "approach", { props: ["lantern"] })], [emote("mohan", "terrified"), cond("mohan", "pale", "face"), fx("shot", "insert", { who: "mohan", dur: 100, level: 1 }), { t: "wait", frames: 120 }], "thumb1"), []);
  return (
    <Frame tl={tl} f={90}>
      <div style={{ position: "absolute", left: 38, top: 40, width: 560 }}>
        <Text size={176} color="#ffd23f">21वीं</Text>
        <Text size={176} color="#ffffff" style={{ marginTop: -8 }}>घंटी?</Text>
      </div>
      <div style={{ position: "absolute", left: 38, bottom: 34 }}>
        <Text size={64} color="#ff5a4d">कौन बजाता था?</Text>
      </div>
    </Frame>
  );
};

/** T2 — two-character conflict: mother grips her son, the door of the house behind them */
export const Thumb2: React.FC = () => {
  const tl = useMemo(
    () => shot("kh-aangan-night", [role("mohan", "yard", { props: ["lantern"] }), role("maa", "doorstep")], [walk("maa", { near: "mohan", gap: 60 }), grab("maa", "mohan"), emote("maa", "terrified"), emote("mohan", "shock"), fx("shot", "hero", { dur: 80 }), { t: "wait", frames: 150 }], "thumb2"),
    [],
  );
  return (
    <Frame tl={tl} f={120}>
      <div style={{ position: "absolute", right: 34, top: 36, width: 600, textAlign: "right" }}>
        <Text size={132} color="#ffffff">जवाब मत</Text>
        <Text size={168} color="#ffd23f" style={{ marginTop: -6 }}>देना!</Text>
      </div>
    </Frame>
  );
};

/** T3 — the mystery object: twenty buffaloes, twenty-one stakes, the last one empty with a swaying rope */
export const Thumb3: React.FC = () => {
  const tl = useMemo(() => shot("kh-baada-end", [], [fx("shot", "reveal", { dur: 80 }), fx("fog", "on", { level: 0.35 }), { t: "wait", frames: 160 }], "thumb3"), []);
  return (
    <Frame tl={tl} f={100} tint="linear-gradient(180deg, rgba(10,12,32,0.55) 0%, rgba(10,12,32,0) 45%)">
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center" }}>
        <Text size={118} color="#ffffff">बीस भैंसें…</Text>
        <Text size={150} color="#ffd23f" style={{ marginTop: -4 }}>इक्कीस घंटियाँ!</Text>
      </div>
      <div style={{ position: "absolute", right: 36, bottom: 30, width: 190, height: 190, borderRadius: "50%", background: "#c99a38", border: "9px solid #1a1020", boxShadow: "0 8px 0 rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Text size={116} color="#1a1020" style={{ WebkitTextStroke: "0px", textShadow: "none" }}>21</Text>
      </div>
    </Frame>
  );
};
