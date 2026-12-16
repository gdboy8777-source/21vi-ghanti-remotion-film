import React from "react";
import type { Layer, SceneCtx, SceneDef, Spot } from "../engine/types";
import { INK, Birds, Cloud, TinRoof, Hen } from "../engine/furniture";
import { CharpaiBack, CharpaiFront, DryingMat, Piri, WaterPots, BambooFence, Haystack } from "../engine/assets";
import { DungCakes, HandPump, Chulha, Diya, Matka, NeemTree, PlasterWall, Doorway, BarredWindow, TiledRoof, ThatchLeanTo, Tulsi, CropField, Wires, ElectricPole, FamilyPhotos } from "../engine/india/kit";
import { Cow, Dog, Frog, type AnimalMode } from "../engine/india/animals";
import { Sky, Puddle } from "../engine/india/common";
import { frand } from "../engine/math";

// ───────────────────────────────────────────────────────────────────────────────────────────────
//  KARAIKHEDA (fictional Bundelkhand village, Madhya Pradesh) — original story-specific sets,
//  built ONLY from the Indian-Edition kit (same outline weight, palette logic and shape language).
//  Production assumption (documented in docs/PRODUCTION_BIBLE.md): mud-plastered one-storey house,
//  country-tile (khapra) roof, lipai-plastered courtyard, neem trees, wheat fields, tin/thatch cattle shed.
// ───────────────────────────────────────────────────────────────────────────────────────────────
const lay = (key: string, y: number, node: React.ReactNode): Layer => ({ key, y, node });

type Tod = "day" | "dusk" | "night" | "dark"; // dark = amavasya (moonless)

const dirt = (y: number, c1: string, c2: string, wet = 0) => (
  <g>
    <rect x={-500} y={y} width={2920} height={1300 - y} fill={c1} stroke={INK} strokeWidth={5} />
    <rect x={-500} y={y + 90} width={2920} height={1300} fill={c2} opacity={0.5} />
    {Array.from({ length: 16 }).map((_, i) => (
      <path key={i} d={`M ${-300 + i * 150},${y + 40 + (i % 3) * 36} q 30,-6 56,2`} stroke={INK} strokeOpacity={0.14} strokeWidth={3} fill="none" />
    ))}
    {wet > 0 && <rect x={-500} y={y + 6} width={2920} height={200} fill="#3b4a66" opacity={0.16 * wet} />}
  </g>
);

const SkyFor: React.FC<{ id: string; tod: Tod; f: number }> = ({ id, tod, f }) => {
  if (tod === "day") return (<g><Sky id={id} top="#9fd0ea" bottom="#fbe7c2" y1={640} /><Cloud x={420} y={150} f={f} s={1.1} speed={0.08} /><Cloud x={1250} y={100} f={f} s={0.8} speed={0.05} /><Birds f={f} y={250} n={4} speed={1.2} /></g>);
  if (tod === "dusk") return (<g><Sky id={id} top="#5d6d8f" bottom="#e9a46a" y1={640} /><Cloud x={500} y={170} f={f} s={1.3} speed={0.05} color="#c9a9a0" /><Cloud x={1300} y={110} f={f} s={1.0} speed={0.04} color="#b79aa0" /></g>);
  return (
    <g>
      <Sky id={id} top={tod === "dark" ? "#070a1c" : "#0c1233"} bottom={tod === "dark" ? "#1b2442" : "#2c3b6a"} y1={640} />
      {Array.from({ length: tod === "dark" ? 90 : 56 }).map((_, i) => (
        <circle key={i} cx={frand("sx", i) * 1920} cy={frand("sy", i) * 430} r={0.8 + frand("sr", i) * 1.8} fill="#fff6d8" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 40 + i))} />
      ))}
      {tod === "night" && <Cloud x={1380} y={160} f={f} s={1.2} speed={0.03} color="#39456e" />}
    </g>
  );
};

/** whole-frame night grade — plain alpha blending only (the engine draws Overlay inside an isolated face-mask group, so blend modes have no backdrop there).
 *  Cool dark wash that opens up around the lantern (ctx.lightAt) + soft warm practical-light pools. */
const NightWash: React.FC<{ ctx: SceneCtx; id: string; tod: Tod; lamps?: { x: number; y: number; r: number }[] }> = ({ ctx, id, tod, lamps = [] }) => {
  const rgb = tod === "dusk" ? "58,34,56" : tod === "dark" ? "6,10,38" : "10,16,52";
  const a = tod === "dusk" ? 0.3 : tod === "dark" ? 0.62 : 0.52;
  const L = ctx.lightAt;
  return (
    <g opacity={1 - ctx.blackout * 0.2}>
      <defs>
        <radialGradient id={`nw-${id}`} gradientUnits="userSpaceOnUse" cx={L?.x ?? 960} cy={L?.y ?? 700} r={760}>
          <stop offset="0" stopColor={`rgba(${rgb},${L ? 0.04 : a})`} />
          <stop offset="0.3" stopColor={`rgba(${rgb},${L ? a * 0.55 : a})`} />
          <stop offset="1" stopColor={`rgba(${rgb},${a})`} />
        </radialGradient>
        {lamps.map((_, i) => (
          <radialGradient key={i} id={`lamp-${id}-${i}`}>
            <stop offset="0" stopColor="rgba(255,176,84,0.34)" />
            <stop offset="1" stopColor="rgba(255,176,84,0)" />
          </radialGradient>
        ))}
        <radialGradient id={`lg-${id}`}>
          <stop offset="0" stopColor="rgba(255,190,100,0.30)" />
          <stop offset="1" stopColor="rgba(255,190,100,0)" />
        </radialGradient>
      </defs>
      <rect x={-600} y={-600} width={3200} height={2400} fill={`url(#nw-${id})`} />
      {lamps.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={l.r * (1 + Math.sin(ctx.f / 9 + i) * 0.015)} fill={`url(#lamp-${id}-${i})`} />
      ))}
      {L && <circle cx={L.x} cy={L.y} r={360 * (1 + Math.sin(ctx.f / 7) * 0.012)} fill={`url(#lg-${id})`} />}
    </g>
  );
};

// ═════════════ 1 · Mohan's house frontage + courtyard ═════════════
function aangan(id: string, tod: Tod, withCrowd = false, doorBell = false): SceneDef {
  const night = tod === "night" || tod === "dark";
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <SkyFor id={`${id}-sky`} tod={tod} f={f} />
        <CropField x={-300} y={540} w={2500} h={110} kind="wheat" f={f} />
        <NeemTree x={1230} y={700} s={1.15} f={f} />
        <NeemTree x={1760} y={700} s={0.9} f={f} ph={2} />
        <PlasterWall x={-100} y={640} w={2200} h={230} tone="#d6b48a" peel={0.5} damp={0.5} />
        <path d="M -100,640 h 2200" stroke={INK} strokeWidth={8} />
        {/* main house — mud/plaster walls, khapra (country-tile) roof, wooden door, small barred window */}
        <PlasterWall x={40} y={380} w={640} h={500} tone="#cfa77a" peel={0.7} damp={0.6} />
        <TiledRoof x={40} y={380} w={640} h={110} />
        <ThatchLeanTo x={70} y={700} w={560} h={72} />
        <Doorway x={250} y={880} w={130} h={235} color="#7a5a3a" open={ctx.doorOpen} />
        <BarredWindow x={500} y={520} w={80} h={100} frame="#6b5a48" lit={night} />
        {doorBell && (
          <g>
            {/* Nathua's brass bell hangs on the house door; wet mud creeps in under it and a line is written on the door in mud */}
            <g transform={`translate(372,776) rotate(${Math.sin(f / 9) * 3})`}>
              <line x1={0} y1={-16} x2={0} y2={0} stroke={INK} strokeWidth={3} />
              <path d="M -12,26 Q -11,4 0,2 Q 11,4 12,26 Z" fill="#c99a38" stroke={INK} strokeWidth={3} />
              <circle cx={0} cy={30} r={3.5} fill="#7a5a1c" stroke={INK} strokeWidth={2} />
            </g>
            <path d="M 262,800 q 22,-10 40,0 t 36,-4 M 268,830 q 30,-10 52,2 t 30,-4" stroke="#4a3320" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.85} />
            <path d="M 255,884 q 60,34 130,10 t 110,22 L 500,884 Z" fill="#5a4630" stroke={INK} strokeWidth={3} opacity={0.9} />
          </g>
        )}
        <path d="M 120,880 h 520" stroke={INK} strokeOpacity={0.2} strokeWidth={12} />
        <ElectricPole x={900} y={700} h={460} />
        <Wires x1={900} x2={-60} y={240} sag={50} />
        <Wires x1={900} x2={1980} y={240} sag={60} />
        {/* the baada (cattle-shed) gate at the back of the yard — a separate asset from the house door */}
        <rect x={1396} y={606} width={14} height={270} fill="#7a5a36" stroke={INK} strokeWidth={4} />
        <rect x={1880} y={606} width={14} height={270} fill="#7a5a36" stroke={INK} strokeWidth={4} />
        <TinRoof x={1380} y={560} w={520} h={90} color="#a8a29a" slope={26} />
        <Haystack x={1830} y={880} s={0.8} />
        {dirt(870, "#d9b88e", "#cfa77a", tod === "dusk" || night ? 0.4 : 0)}
        <ellipse cx={1080} cy={930} rx={150} ry={22} fill="none" stroke="#b78e5f" strokeWidth={5} opacity={0.5} />
        {night && <Puddle x={760} y={1010} w={170} f={f} sky="#27345a" />}
      </g>
    );
  };
  const layers: SceneDef["layers"] = (ctx) => {
    const f = ctx.f;
    const L: Layer[] = [
      lay(`${id}-dung`, 880, <DungCakes x={140} y={880} />),
      lay(`${id}-matka`, 905, <g><Matka x={760} y={906} s={0.9} /><Matka x={810} y={910} s={0.75} lid={false} /></g>),
      lay(`${id}-tulsi`, 900, <Tulsi x={330} y={940} f={f} />),
      lay(`${id}-fence`, 870, <BambooFence x={20} y={880} w={0} h={0} />),
      lay(`${id}-pump`, 930, <HandPump x={1000} y={930} f={f} />),
      lay(`${id}-cb`, 961.4, <CharpaiBack x={1260} y={962} />),
      lay(`${id}-cf`, 962.6, <CharpaiFront x={1260} y={962} at={1260} />),
      lay(`${id}-pots`, 975, <WaterPots x={1180} y={972} />),
    ];
    if (!night) L.push(lay(`${id}-hen`, 1010, <Hen x={880} y={1012} f={f} wander={120} chick />));
    L.push(lay(`${id}-dog`, 1005, <Dog x={410} y={1006} f={f} mode={night ? "rest" : "sleep"} coat="#c9a064" />));
    if (withCrowd) {
      // panchayat gathering: elders sit on the ground in a half-circle (background figures only)
      L.push(lay(`${id}-mat`, 985, <DryingMat x={1000} y={1000} w={520} />));
    }
    return L;
  };
  const spots: Spot[] = [
    { id: "gate", kind: "stand", x: 150, y: 990, face: 1, why: "आँगन के फाटक पर", roles: ["*"] },
    { id: "door", kind: "stand", x: 330, y: 972, face: 1, why: "घर के दरवाज़े पर", roles: ["*"] },
    { id: "doorstep", kind: "stand", x: 440, y: 992, face: 1, why: "दरवाज़े की चौखट के सामने", roles: ["*"] },
    { id: "yard", kind: "stand", x: 860, y: 1010, face: -1, why: "आँगन के बीच", roles: ["*"] },
    { id: "pump", kind: "stand", x: 1040, y: 992, face: -1, why: "हैंडपंप के पास", roles: ["*"] },
    { id: "charpai", kind: "sit", seatKind: "charpai", x: 1260, y: 962, seatH: 50, face: -1, why: "आँगन की चारपाई", roles: ["*"] },
    { id: "baada-gate", kind: "stand", x: 1500, y: 1004, face: 1, why: "बाड़े के फाटक की ओर", roles: ["*"] },
    { id: "right-yard", kind: "stand", x: 1320, y: 1030, face: -1, why: "आँगन का दाहिना कोना", roles: ["*"] },
  ];
  return {
    id,
    name: "करईखेड़ा — मोहन का आँगन",
    en: "Karaikheda: Mohan's house courtyard (Bundelkhand, MP)",
    blurb: "मिट्टी-प्लास्टर का एक मंज़िला घर, खपरैल की छत, लिपा हुआ आँगन, नीम, हैंडपंप, चारपाई और पीछे बाड़ा",
    time: tod === "day" ? "सुबह" : tod === "dusk" ? "शाम" : "रात",
    floor: { y0: 900, y1: 1035, s0: 0.96, s1: 1.04 },
    bounds: { x0: 0, x1: 1920 },
    spots,
    blocked: [{ x: 940, y: 880, w: 120, h: 60 }, { x: 1130, y: 940, w: 270, h: 40 }],
    points: { handle: { x: 368, y: 800 }, door: { x: 315, y: 800 }, charpai: { x: 1260, y: 930 }, "baada-gate": { x: 1500, y: 800 }, sky: { x: 960, y: 120 }, pump: { x: 1000, y: 790 } },
    entrances: { left: { x: -120, y: 990 }, right: { x: 2040, y: 1010 }, door: { x: 335, y: 975 } },
    Back,
    layers,
    Overlay: night || tod === "dusk" ? ({ ctx }) => <NightWash ctx={ctx} id={id} tod={tod} lamps={night ? [{ x: 330, y: 820, r: 260 }] : []} /> : undefined,
    grade: tod === "day" ? { warm: "rgba(255,214,150,0.12)", dark: 0.12 } : { warm: "rgba(255,190,110,0.06)", dark: 0.38 },
  };
}

// ═════════════ 2 · the baada: 21 wooden stakes, 20 buffaloes, the last stake always empty ═════════════
export const STAKE_X = Array.from({ length: 21 }, (_, i) => 150 + i * 82); // locked master layout: stake #21 at x=1790
function baada(id: string, tod: Tod, opts: { wet?: boolean; ringing?: boolean; bell?: boolean; sway?: number; still?: boolean; lathi?: boolean } = {}): SceneDef {
  const night = tod === "night" || tod === "dark";
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <SkyFor id={`${id}-sky`} tod={tod} f={f} />
        <CropField x={-300} y={560} w={2600} h={120} kind="wheat" f={f} />
        <NeemTree x={260} y={680} s={1.2} f={f} />
        <NeemTree x={1500} y={690} s={1.0} f={f} ph={3} />
        <PlasterWall x={-100} y={650} w={2200} h={200} tone="#cdae86" peel={0.6} damp={0.7} />
        <path d="M -100,650 h 2200" stroke={INK} strokeWidth={8} />
        {/* the shed: tin + thatch roof on rough wooden posts, open on the long side */}
        <TinRoof x={60} y={470} w={1850} h={96} color="#8f8a86" slope={22} />
        <ThatchLeanTo x={60} y={560} w={1850} h={64} />
        {[60, 520, 980, 1440, 1880].map((x) => <rect key={x} x={x - 8} y={560} width={18} height={300} fill="#6b4a2c" stroke={INK} strokeWidth={4} />)}
        <Haystack x={110} y={860} s={0.7} />
        {dirt(850, tod === "day" || tod === "dusk" ? "#b99a70" : "#a98b64", "#8f7552", opts.wet ? 1 : 0.2)}
        {opts.wet && [420, 980, 1500].map((x, i) => <Puddle key={i} x={x} y={1000 + (i % 2) * 14} w={220} f={f} sky={night ? "#27345a" : "#b4c6d8"} />)}
        {opts.wet && night && Array.from({ length: 4 }).map((_, i) => <Frog key={i} x={330 + i * 410} y={1030} f={f} ph={i * 7} />)}
      </g>
    );
  };
  const layers: SceneDef["layers"] = (ctx) => {
    const f = ctx.f;
    const L: Layer[] = [];
    const modes: AnimalMode[] = ["stand", "rest", "stand", "graze", "rest"];
    // 20 buffaloes — 5 base variations (mode / facing / scale / phase), alternating depth rows; stake 21 (index 20) is ALWAYS empty
    for (let i = 0; i < 20; i++) {
      const x = STAKE_X[i];
      const row = i % 2;
      const m = opts.still ? "stand" : modes[(i * 3) % 5];
      L.push(lay(`${id}-buf${i}`, 862 + row * 22, <Cow x={x + (row ? 22 : -8)} y={874 + row * 24} f={f} kind="buffalo" mode={m} s={0.5 + row * 0.04 + frand("bs", i) * 0.03} dir={i % 3 === 0 ? -1 : 1} ph={i * 1.7} />));
    }
    // stakes + ropes + bells
    STAKE_X.forEach((x, i) => {
      const last = i === 20;
      const sw = last ? (opts.sway ?? 0) * Math.sin(f / 7) * 16 + (opts.sway ?? 0) * Math.sin(f / 3.1) * 4 : 0;
      const ringSw = opts.ringing ? Math.sin(f / 2.2 + i) * 6 : 0;
      L.push(
        lay(`${id}-stake${i}`, 905 + (last ? 60 : 0),
          <g>
            <rect x={x - 9} y={last ? 770 : 868} width={18} height={last ? 220 : 104} rx={4} fill={last ? "#4d3520" : "#7a5a36"} stroke={INK} strokeWidth={4} />
            <path d={`M ${x - 9},${last ? 778 : 876} l 18,10`} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />
            {last ? (
              <g>
                {/* the empty 21st stake: a rope hangs loose from it (moves by itself when the story says so) */}
                <path d={`M ${x},792 q ${-24 + sw},50 ${-10 + sw * 1.6},170`} stroke="#b89a66" strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d={`M ${x},792 q ${-24 + sw},50 ${-10 + sw * 1.6},170`} stroke={INK} strokeOpacity={0.45} strokeWidth={2} fill="none" />
                {opts.bell && (
                  <g transform={`translate(${x + 14 + ringSw},806) rotate(${ringSw * 2})`}>
                    <line x1={0} y1={-14} x2={0} y2={0} stroke={INK} strokeWidth={3} />
                    <path d="M -10,22 Q -9,2 0,0 Q 9,2 10,22 Z" fill="#b8892f" stroke={INK} strokeWidth={3} />
                    <circle cx={0} cy={26} r={3} fill="#7a5a1c" stroke={INK} strokeWidth={1.5} />
                  </g>
                )}
              </g>
            ) : (
              <path d={`M ${x},884 q 18,14 30,34`} stroke="#b89a66" strokeWidth={5} fill="none" strokeLinecap="round" />
            )}
          </g>),
      );
    });
    if (opts.lathi) {
      // the morning after: Nathua's lathi lies on the ground beside the 21st stake
      L.push(lay(`${id}-lathi`, 1030, (
        <g>
          <rect x={1560} y={1020} width={190} height={11} rx={5} transform="rotate(-6 1560 1020)" fill="#7a4d2e" stroke={INK} strokeWidth={3.5} />
        </g>
      )));
    }
    // (the engine renders the baada gate leaf here so that it can open for entrances)
    const open = ctx.doorOpen;
    L.push(lay(`${id}-gate`, 990, (
      <g>
        <rect x={40} y={700} width={14} height={310} fill="#6b4a2c" stroke={INK} strokeWidth={4} />
        <g transform={`translate(54 ${760}) skewY(${-open * 8})`}>
          <rect x={0} y={0} width={Math.max(18, 150 * (1 - open * 0.85))} height={240} fill="#8a6a46" stroke={INK} strokeWidth={5} />
          {[50, 120, 190].map((y) => <line key={y} x1={0} y1={y} x2={Math.max(18, 150 * (1 - open * 0.85))} y2={y} stroke={INK} strokeOpacity={0.4} strokeWidth={4} />)}
        </g>
      </g>
    )));
    return L;
  };
  const spots: Spot[] = [
    { id: "gate", kind: "stand", x: 250, y: 990, face: 1, why: "बाड़े के दरवाज़े के भीतर", roles: ["*"] },
    { id: "mid", kind: "stand", x: 820, y: 1000, face: 1, why: "बाड़े के बीच, भैंसों के आगे", roles: ["*"] },
    { id: "rope-buffalo", kind: "stand", x: 1030, y: 996, face: -1, why: "ढीली रस्सी वाली भैंस के पास", roles: ["*"] },
    { id: "approach", kind: "stand", x: 1480, y: 1000, face: 1, why: "आखिरी खूँटे की ओर बढ़ते हुए", roles: ["*"] },
    { id: "last-stake", kind: "stand", x: 1690, y: 1000, face: 1, why: "इक्कीसवें खूँटे के सामने", roles: ["*"] },
    { id: "beyond-stake", kind: "stand", x: 1795, y: 1022, face: -1, why: "इक्कीसवें खूँटे के पास", roles: ["*"] },
    { id: "ground-stake", kind: "sit", seatKind: "plank", x: 1770, y: 1008, seatH: 20, face: 1, why: "खूँटे के पास ज़मीन पर", roles: ["*"] },
    { id: "register", kind: "stand", x: 1560, y: 1020, face: 1, why: "बहीखाता खोलने की जगह", roles: ["*"] },
  ];
  return {
    id,
    name: "करईखेड़ा — बाड़ा",
    en: "Karaikheda: the baada (cattle shed, 21 stakes)",
    blurb: "इक्कीस लकड़ी के खूँटे, बीस भैंसें, आखिरी खूँटा हमेशा खाली",
    time: tod === "day" ? "सुबह" : tod === "dusk" ? "शाम" : "रात",
    floor: { y0: 940, y1: 1040, s0: 0.98, s1: 1.05 },
    bounds: { x0: 0, x1: 1920 },
    spots,
    blocked: [],
    points: { handle: { x: 170, y: 840 }, "last-stake": { x: STAKE_X[20] - 40, y: 790 }, door: { x: 120, y: 800 }, sky: { x: 960, y: 120 }, herd: { x: 900, y: 800 } },
    entrances: { left: { x: -120, y: 990 }, right: { x: 2040, y: 1010 } },
    Back,
    layers,
    Overlay: night || tod === "dusk" ? ({ ctx }) => <NightWash ctx={ctx} id={id} tod={tod} /> : undefined,
    grade: tod === "day" ? { warm: "rgba(255,214,150,0.12)", dark: 0.14 } : { warm: "rgba(255,190,110,0.05)", dark: 0.42 },
  };
}

// ═════════════ 3 · inside the house (kitchen/sleeping room) ═════════════
function ghar(id: string, tod: Tod): SceneDef {
  const night = tod === "night" || tod === "dark";
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <rect x={-500} y={-400} width={2920} height={1400} fill="#c9a679" />
        <PlasterWall x={-100} y={60} w={2120} h={840} tone="#c79f72" peel={0.8} damp={0.9} />
        {/* roof beams */}
        {[120, 520, 920, 1320, 1720].map((x) => <rect key={x} x={x} y={40} width={26} height={170} fill="#6b4a2c" stroke={INK} strokeWidth={4} />)}
        <rect x={-100} y={40} width={2120} height={34} fill="#5e3f26" stroke={INK} strokeWidth={5} />
        {/* wall niche with a diya, old framed photos, window onto the dark yard, door onto the courtyard */}
        <rect x={150} y={330} width={96} height={118} rx={6} fill="#6e4f36" stroke={INK} strokeWidth={5} />
        <Diya x={198} y={436} f={f} s={0.8} />
        <FamilyPhotos x={420} y={300} />
        <BarredWindow x={760} y={330} w={140} h={170} frame="#6b5a48" lit={false} />
        <rect x={768} y={338} width={124} height={154} fill={night ? "#0a1030" : "#cfe6f2"} opacity={0.95} />
        <Doorway x={1560} y={900} w={190} h={420} color="#7a5a3a" open={ctx.doorOpen} />
        {/* floor: lipai-plastered earth */}
        {dirt(890, "#cfa77a", "#bf9568")}
        <Chulha x={1250} y={968} f={f} lit={!night || true} />
      </g>
    );
  };
  const layers: SceneDef["layers"] = () => {
    return [
      lay(`${id}-mat1`, 940, <DryingMat x={560} y={982} w={210} />),
      lay(`${id}-mat2`, 940, <DryingMat x={830} y={982} w={210} />),
      lay(`${id}-trunk`, 940,
        <g>
          <rect x={80} y={846} width={230} height={118} rx={6} fill="#4f6577" stroke={INK} strokeWidth={5} />
          <rect x={80} y={846} width={230} height={26} rx={6} fill="#5f788c" stroke={INK} strokeWidth={5} />
          {[110, 190, 270].map((x) => <rect key={x} x={x - 4} y={846} width={9} height={118} fill="#3a4a58" stroke={INK} strokeWidth={2.5} />)}
          <rect x={183} y={888} width={26} height={22} rx={3} fill="#b8892f" stroke={INK} strokeWidth={3} />
        </g>),
      lay(`${id}-cb`, 961.4, <CharpaiBack x={520} y={962} />),
      lay(`${id}-cf`, 962.6, <CharpaiFront x={520} y={962} at={520} />),
      lay(`${id}-piri`, 990, <Piri x={1060} y={1000} h={46} />),
      lay(`${id}-pots`, 985, <g><Matka x={1400} y={1000} s={1} /><Matka x={1448} y={1004} s={0.8} lid={false} /></g>),
      lay(`${id}-wp`, 984, <WaterPots x={1370} y={1006} />),
    ];
  };
  return {
    id,
    name: "करईखेड़ा — घर का कमरा",
    en: "Karaikheda: inside Mohan's house",
    blurb: "मिट्टी की दीवारें, कोने में पुराना संदूक, चूल्हा, चारपाई, दीवार के आले में दीया",
    time: tod === "day" ? "सुबह" : "रात",
    floor: { y0: 905, y1: 1040, s0: 0.98, s1: 1.06 },
    bounds: { x0: 40, x1: 1880 },
    spots: [
      { id: "door", kind: "stand", x: 1500, y: 990, face: -1, why: "दरवाज़े के भीतर", roles: ["*"] },
      { id: "centre", kind: "stand", x: 900, y: 1005, face: 1, why: "कमरे के बीच", roles: ["*"] },
      { id: "trunk", kind: "stand", x: 340, y: 990, face: -1, why: "पुराने संदूक के पास", roles: ["*"] },
      { id: "charpai", kind: "sit", seatKind: "charpai", x: 520, y: 962, seatH: 50, face: 1, why: "चारपाई पर", roles: ["*"] },
      { id: "piri-eat", kind: "sit", seatKind: "piri", x: 1060, y: 1000, seatH: 46, face: -1, why: "पीढ़ी पर बैठकर खाना", roles: ["*"] },
      { id: "piri-eat2", kind: "sit", seatKind: "piri", x: 1160, y: 1012, seatH: 46, face: 1, why: "सामने पीढ़ी पर", roles: ["*"] },
      { id: "bed-a", kind: "stand", x: 600, y: 1010, face: 1, why: "ज़मीन पर बिछौने के पास", roles: ["*"] },
      { id: "bed-b", kind: "stand", x: 860, y: 1010, face: 1, why: "ज़मीन पर बिछौने के पास", roles: ["*"] },
      { id: "chulha", kind: "stand", x: 1230, y: 1020, face: -1, why: "चूल्हे के पास", roles: ["*"] },
    ],
    blocked: [{ x: 80, y: 846, w: 230, h: 90 }, { x: 1230, y: 940, w: 80, h: 40 }],
    points: { handle: { x: 1585, y: 770 }, door: { x: 1560, y: 760 }, trunk: { x: 190, y: 850 }, thali: { x: 1060, y: 940 }, sky: { x: 960, y: 120 } },
    entrances: { left: { x: -40, y: 1000 }, right: { x: 1960, y: 1000 }, door: { x: 1540, y: 1000 } },
    Back,
    layers,
    Overlay: night ? ({ ctx }) => <NightWash ctx={ctx} id={id} tod="night" lamps={[{ x: 198, y: 420, r: 340 }, { x: 1250, y: 940, r: 260 }]} /> : undefined,
    grade: tod === "day" ? { warm: "rgba(255,214,150,0.1)", dark: 0.22 } : { warm: "rgba(255,170,90,0.08)", dark: 0.42 },
  };
}

// ═════════════ 4 · night lane to the baada ═════════════
function lane(id: string, tod: Tod): SceneDef {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <SkyFor id={`${id}-sky`} tod={tod} f={f} />
        <CropField x={-300} y={560} w={2600} h={120} kind="wheat" f={f} />
        <NeemTree x={1500} y={700} s={1.3} f={f} />
        <PlasterWall x={-80} y={480} w={620} h={400} tone="#cfa77a" peel={0.7} damp={0.6} />
        <TiledRoof x={-80} y={480} w={620} h={100} />
        <PlasterWall x={1180} y={560} w={900} h={320} tone="#c9a883" peel={0.6} damp={0.6} />
        <ThatchLeanTo x={1180} y={560} w={900} h={70} />
        <ElectricPole x={760} y={700} h={470} />
        <Wires x1={760} x2={-80} y={250} sag={40} />
        <Wires x1={760} x2={2000} y={250} sag={50} />
        {dirt(870, "#c3a27a", "#a98b64", 0.6)}
        <Puddle x={900} y={1000} w={260} f={f} sky="#27345a" />
        <Puddle x={1400} y={1020} w={200} f={f} sky="#27345a" />
      </g>
    );
  };
  return {
    id,
    name: "करईखेड़ा — गाँव की गली",
    en: "Karaikheda: village lane at night",
    blurb: "कच्ची गली, दोनों ओर मिट्टी की दीवारें, दूर बाड़े की ओर जाता रास्ता, बारिश के बाद की कीचड़",
    time: "रात",
    floor: { y0: 900, y1: 1035, s0: 0.96, s1: 1.04 },
    bounds: { x0: 0, x1: 1920 },
    spots: [
      { id: "start", kind: "stand", x: 220, y: 990, face: 1, why: "घर के पास", roles: ["*"] },
      { id: "mid", kind: "stand", x: 900, y: 1005, face: 1, why: "गली के बीच", roles: ["*"] },
      { id: "far", kind: "stand", x: 1600, y: 1000, face: 1, why: "गली के आखिरी मोड़ पर", roles: ["*"] },
    ],
    blocked: [],
    points: { sky: { x: 960, y: 120 } },
    entrances: { left: { x: -140, y: 990 }, right: { x: 2060, y: 1005 } },
    Back,
    layers: (ctx) => [lay(`${id}-dog`, 1010, <Dog x={1100} y={1012} f={ctx.f} mode="stand" coat="#b89a6a" />)],
    Overlay: ({ ctx }) => <NightWash ctx={ctx} id={id} tod={tod} />,
    grade: { warm: "rgba(255,190,110,0.04)", dark: 0.44 },
  };
}

export const FILM_SCENES: SceneDef[] = [
  aangan("kh-aangan-day", "day"),
  aangan("kh-aangan-panchayat", "day", true),
  aangan("kh-aangan-night", "night"),
  aangan("kh-aangan-night-bell", "night", false, true),
  baada("kh-baada-day", "day"),
  baada("kh-baada-dusk", "dusk", { wet: true }),
  baada("kh-baada-night", "night"),
  baada("kh-baada-wet-night", "night", { wet: true, sway: 0 }),
  baada("kh-baada-haunt", "night", { wet: true, sway: 1 }),
  baada("kh-baada-amavasya", "dark", { wet: true, bell: false }),
  baada("kh-baada-bell", "dark", { wet: true, bell: true }),
  baada("kh-baada-ring", "dark", { wet: true, bell: true, ringing: true }),
  baada("kh-baada-dawn", "day", { bell: true, lathi: true }),
  baada("kh-baada-end", "dark", { wet: true, bell: true, sway: 1 }),
  ghar("kh-ghar-day", "day"),
  ghar("kh-ghar-night", "night"),
  lane("kh-lane-night", "dark"),
];
