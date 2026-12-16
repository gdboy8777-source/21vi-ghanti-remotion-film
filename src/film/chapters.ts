import { chapter, role, n, s, v, emote, look, walk, enter, fx, cond, posture, react, grab, seq, par, event, wait, type Chapter } from "./dsl";

/**
 * THE FILM — 44 chapters, one per location/beat-group, covering script items 0..243 in narration order.
 * Production assumptions (see docs/PRODUCTION_BIBLE.md): fictional village Karaikheda, Bundelkhand (MP), contemporary.
 * The 22-years-ago story is staged in the same style (young Nathua / Jagat Singh / small girl who becomes Mohan's mother).
 */
const NIGHT_LANTERN = ["lantern" as const];

export const CHAPTERS: Chapter[] = [
  // ───────────────────────── COLD OPEN ─────────────────────────
  chapter({ id: "c01-intro", title: "Karaikheda introduces itself", from: 0, to: 0, scene: "kh-aangan-day", roles: [role("mohan", "yard")] }, () => [
    n(0, look("mohan", "baada-gate", 70), fx("shot", "hero", { dur: 150 })),
  ]),

  chapter({ id: "c02-night-call", title: "21 bells — Mohan runs for his mother", from: 1, to: 6, scene: "kh-aangan-night", handheld: 0.55,
    roles: [role("mohan", "gate", { hidden: true, props: ["lantern"] }), role("maa", "doorstep", { hidden: true })] }, () => [
    s(1, "mohan", { emo: "terrified", g: "beckon" }, enter("mohan", "right", "yard")),
    s(2, "maa", { emo: "worried", g: "open" }, event("door-open"), enter("maa", "door", "doorstep")),
    s(3, "mohan", { emo: "nervous", g: "point", pointAt: "baada-gate" }),
    s(4, "maa", { emo: "irritated", g: "shrug" }),
    s(5, "mohan", { emo: "worried", g: "count" }),
    n(6, emote("maa", "terrified"), cond("maa", "pale", "face"), fx("shot", "creep", { who: "maa", dur: 140 })),
  ]),

  chapter({ id: "c03-dont-answer", title: "Mother's warning; the voice of the dead father", from: 7, to: 17, scene: "kh-aangan-night", handheld: 0.6,
    voices: { 10: "unknown", 14: "father" },
    roles: [role("mohan", "yard", { props: ["lantern"] }), role("maa", "doorstep")] }, () => [
    n(7, seq(walk("maa", { near: "mohan", gap: 80 }), grab("maa", "mohan"))),
    s(8, "maa", { emo: "worried", g: "explain" }),
    s(9, "mohan", { emo: "nervous" }),
    v(10, fx("scare", "shadow"), look("mohan", "baada-gate", 80), emote("maa", "terrified")),
    n(11, react("mohan", "gasp", 24), fx("shot", "heartbeat", { who: "mohan", dur: 90 })),
    n(12, emote("mohan", "shock")),
    n(13, emote("mohan", "grief")),
    v(14, fx("fog", "on", { level: 0.35 }), look("mohan", "baada-gate", 70)),
    n(15, seq(walk("maa", { near: "mohan", gap: 54 }), grab("maa", "mohan")), emote("maa", "terrified")),
    n(16, emote("mohan", "terrified"), fx("shot", "heartbeat", { who: "maa", dur: 120 })),
    n(17, emote("mohan", "dazed"), look("mohan", "doorstep", 50), fx("shot", "creep", { who: "mohan", dur: 400 })),
  ]),

  // ───────────────────────── THE BAADA — SET-UP ─────────────────────────
  chapter({ id: "c04-transition", title: "The old thing nobody speaks about", from: 18, to: 19, scene: "kh-aangan-day", roles: [role("mohan", "pump")] }, () => [
    n(18, look("mohan", "baada-gate", 60)),
    n(19, fx("mood", "dread", { level: 0.25, dur: 200 }), emote("mohan", "worried")),
  ]),

  chapter({ id: "c05-baada-reveal", title: "Establishing the baada: 20 buffaloes, 21 stakes", from: 20, to: 21, scene: "kh-baada-day",
    roles: [role("mohan", "gate", { hidden: true, props: ["basket"] })] }, () => [
    n(20, fx("shot", "reveal", { dur: 260 })),
    n(21, enter("mohan", "left", "mid")),
  ]),

  chapter({ id: "c06-memory-father", title: "Memory: counting with Babuji; the empty stake", from: 22, to: 27, scene: "kh-baada-dusk", flashback: true,
    roles: [role("baap", "mid"), role("mohan_k", "gate", { hidden: true })] }, () => [
    n(22, fx("mood", "calm", { level: 0.2 }), fx("shot", "reveal", { dur: 200 })),
    n(23, enter("mohan_k", "left", { near: "baap", gap: 90 }), walk("baap", "approach")),
    s(24, "mohan_k", { emo: "surprised", g: "point", pointAt: "last-stake" }, walk("baap", "last-stake")),
    s(25, "baap", { emo: "happy", g: "explain" }),
    s(26, "mohan_k", { emo: "disbelief" }),
    s(27, "baap", { emo: "happy", g: "open" }),
  ]),

  chapter({ id: "c07-village-rules", title: "The village rule: never count at night, never near amavasya", from: 28, to: 31, scene: "kh-aangan-day",
    roles: [role("mohan", "yard"), role("kaka", "gate", { hidden: true })] }, () => [
    n(28, react("mohan", "laugh", 30)),
    n(29, enter("kaka", "left", "pump"), emote("kaka", "worried")),
    n(30, emote("mohan", "happy"), react("mohan", "shake", 24)),
    n(31, walk("mohan", { near: "kaka", gap: 140 }), emote("mohan", "grumpy")),
  ]),

  chapter({ id: "c08-wet-rope", title: "The fallen rope with wet mud — Jagta Kaka's warning", from: 32, to: 45, scene: "kh-baada-dusk",
    roles: [role("mohan", "gate", { hidden: true, props: ["basket"] }), role("kaka", "mid")] }, () => [
    n(32, enter("mohan", "left", "approach")),
    n(33, walk("mohan", "last-stake"), posture("mohan", "kneel", 36)),
    n(34, look("mohan", "sky", 50), emote("mohan", "suspicious")),
    n(35, posture("mohan", "upright", 20), walk("mohan", { near: "kaka", gap: 120 })),
    s(36, "mohan", { emo: "curious", g: "point", pointAt: "last-stake" }),
    s(37, "kaka", { emo: "grumpy", g: "point" }),
    s(38, "mohan", { emo: "happy", g: "shrug" }),
    s(39, "kaka", { emo: "angry", g: "beckon" }),
    s(40, "mohan", { emo: "laugh", g: "open" }),
    n(41, emote("kaka", "restrained-anger"), look("kaka", "last-stake", 60)),
    n(42, emote("kaka", "worried")),
    s(43, "kaka", { emo: "menacing", g: "explain" }),
    s(44, "mohan", { emo: "worried" }),
    n(45, walk("kaka", "gate"), emote("mohan", "dazed")),
  ]),

  chapter({ id: "c09-dinner", title: "Dinner: 'Who was Nathua?' — Mother's hands freeze", from: 46, to: 54, scene: "kh-ghar-night",
    roles: [role("mohan", "piri-eat", { props: ["plate"] }), role("maa", "piri-eat2", { props: ["plate"] })] }, () => [
    n(46, { t: "eat", who: "mohan", bites: 2 }),
    s(47, "mohan", { emo: "curious" }),
    n(48, emote("maa", "terrified"), react("maa", "gasp", 20)),
    s(49, "maa", { emo: "worried", emo2: "angry", mix: 0.4 }),
    s(50, "mohan", { emo: "curious", g: "open" }),
    s(51, "maa", { emo: "angry", g: "chest" }),
    s(52, "mohan", { emo: "worried", g: "explain" }),
    n(53, emote("maa", "sad"), look("maa", "thali", 80)),
    s(54, "maa", { emo: "worried", g: "beckon" }),
  ]),

  chapter({ id: "c10-rain-evening", title: "After the rain: wet fields, buffaloes late to the baada", from: 55, to: 56, scene: "kh-baada-dusk",
    roles: [role("mohan", "gate", { hidden: true })] }, () => [
    n(55, fx("weather", "drizzle", { level: 0.35, dur: 120 }), fx("shot", "reveal", { dur: 240 })),
    n(56, enter("mohan", "left", "mid"), walk("mohan", "gate"), event("door-close")),
  ]),

  chapter({ id: "c11-one-am", title: "1 a.m.: the loose rope; Mohan leaves with the lantern", from: 57, to: 61, scene: "kh-ghar-night",
    roles: [role("mohan", "charpai", { props: ["lantern"] }), role("maa", "chulha")] }, () => [
    n(57, emote("mohan", "surprised"), { t: "stand", who: "mohan" }),
    s(58, "mohan", { emo: "worried", g: "explain" }, walk("mohan", { near: "maa", gap: 120 })),
    s(59, "maa", { emo: "worried", g: "rest" }),
    s(60, "mohan", { emo: "happy", g: "open" }),
    n(61, walk("mohan", "door"), event("door-open")),
  ]),

  // ───────────────────────── THE FIRST NIGHT AT THE BAADA ─────────────────────────
  chapter({ id: "c12-silence", title: "Night at the baada: silence, frogs, the bell", from: 62, to: 69, scene: "kh-baada-wet-night",
    roles: [role("mohan", "gate", { hidden: true, props: NIGHT_LANTERN })] }, () => [
    n(62, enter("mohan", "left", "mid"), fx("shot", "creep", { who: "mohan", dur: 200 })),
    n(63, walk("mohan", "rope-buffalo"), seq(wait(60), posture("mohan", "kneel", 50))),
    n(64, posture("mohan", "upright", 14), emote("mohan", "nervous"), fx("shot", "heartbeat", { who: "mohan", dur: 70 })),
    n(65, look("mohan", "last-stake", 50), react("mohan", "gasp", 20)),
    n(66, look("mohan", "last-stake", 70)),
    n(67, emote("mohan", "suspicious")),
    n(68, emote("mohan", "nervous"), fx("shot", "heartbeat", { who: "mohan", dur: 60 })),
    n(69, emote("mohan", "terrified")),
  ]),

  chapter({ id: "c13-rope", title: "The empty stake: the rope moves by itself", from: 70, to: 73, scene: "kh-baada-haunt", handheld: 0.4,
    roles: [role("mohan", "mid", { props: NIGHT_LANTERN })] }, () => [
    n(70, walk("mohan", "approach"), fx("shot", "creep", { who: "mohan", dur: 130 })),
    n(71, walk("mohan", "last-stake"), look("mohan", "last-stake", 60)),
    n(72, emote("mohan", "shock"), fx("fog", "on", { level: 0.3 })),
    n(73, emote("mohan", "terrified"), cond("mohan", "pale", "face")),
  ]),

  chapter({ id: "c14-father-voice", title: "'Mohan!' — the father's voice from outside; handprint on the shoulder; flight", from: 74, to: 86, scene: "kh-baada-haunt", handheld: 0.9,
    voices: { 75: "unknown", 76: "unknown", 78: "father", 80: "thought", 82: "unknown" },
    roles: [role("mohan", "last-stake", { props: NIGHT_LANTERN })] }, () => [
    n(74, walk("mohan", "mid")),
    v(75, react("mohan", "gasp", 20), look("mohan", "gate", 40)),
    v(76, emote("mohan", "terrified")),
    n(77, emote("mohan", "shock")),
    v(78, fx("scare", "shadow"), emote("mohan", "terrified")),
    n(79, emote("mohan", "terrified"), cond("mohan", "sweat", "face")),
    v(80, emote("mohan", "grief")),
    n(81, emote("mohan", "grief")),
    v(82, fx("scare", "slam"), look("mohan", "last-stake", 30)),
    n(83, react("mohan", "gasp", 20), fx("shot", "whip", { dur: 40 })),
    n(84, look("mohan", "last-stake", 70), emote("mohan", "shock")),
    n(85, cond("mohan", "dirt", "torso", 1), emote("mohan", "terrified"), fx("shot", "insert", { who: "mohan", dur: 130 })),
    n(86, walk("mohan", "gate"), fx("shot", "shake", { dur: 160, level: 0.8 })),
  ]),

  chapter({ id: "c15-mother-at-door", title: "Mother waits at the door: 'it was Nathua'", from: 87, to: 93, scene: "kh-aangan-night", handheld: 0.5,
    roles: [role("mohan", "right-yard", { hidden: true, props: NIGHT_LANTERN }), role("maa", "doorstep")] }, () => [
    n(87, enter("mohan", "right", "yard"), emote("maa", "worried")),
    s(88, "maa", { emo: "angry", g: "point" }),
    s(89, "mohan", { emo: "terrified", g: "open" }),
    n(90, cond("maa", "tears", "face"), emote("maa", "grief")),
    s(91, "maa", { emo: "sad", emo2: "worried", mix: 0.4, g: "chest" }),
    s(92, "mohan", { emo: "worried", g: "explain" }),
    s(93, "maa", { emo: "sad", g: "beckon" }),
  ]),

  chapter({ id: "c16-three-am", title: "3 a.m.: footsteps in the courtyard; mother's voice from outside — but she lies beside him", from: 94, to: 106, scene: "kh-ghar-night", handheld: 0.45,
    voices: { 100: "mother-imitation", 104: "mother-imitation" },
    roles: [role("mohan", "bed-a"), role("maa", "bed-b")] }, () => [
    n(94, posture("mohan", "lie", 40), posture("maa", "lie", 40), emote("mohan", "tired")),
    n(95, look("mohan", "door", 70), react("mohan", "gasp", 20)),
    n(96, emote("mohan", "nervous")),
    n(97, fx("scare", "shadow")),
    n(98, look("mohan", "door", 90), emote("mohan", "terrified")),
    n(99, fx("shot", "heartbeat", { who: "mohan", dur: 70 })),
    v(100, emote("mohan", "shock"), fx("fog", "on", { level: 0.25 })),
    n(101, look("mohan", "bed-b", 50)),
    n(102, look("mohan", "bed-b", 80)),
    n(103, emote("maa", "terrified"), fx("shot", "insert", { who: "maa", dur: 200 })),
    v(104, emote("mohan", "terrified")),
    n(105, grab("maa", "mohan"), emote("mohan", "pained")),
    n(106, emote("mohan", "tired"), emote("maa", "tired")),
  ]),

  chapter({ id: "c17-morning-talk", title: "Morning: Mother sits Mohan beside her", from: 107, to: 109, scene: "kh-ghar-day",
    roles: [role("mohan", "piri-eat2"), role("maa", "piri-eat")] }, () => [
    n(107, emote("maa", "tired"), look("maa", "piri-eat2", 60)),
    s(108, "maa", { emo: "worried", g: "explain" }),
    s(109, "mohan", { emo: "nervous", g: "rest" }),
  ]),

  // ───────────────────────── FLASHBACK — 22 YEARS AGO ─────────────────────────
  chapter({ id: "c18-nathua-intro", title: "Flashback: Nathua, the village's cattle-keeper", from: 110, to: 113, scene: "kh-baada-day", flashback: true,
    roles: [role("nathua", "mid", { props: ["broom"] })] }, () => [
    n(110, fx("mood", "calm", { level: 0.2 }), fx("shot", "reveal", { dur: 200 })),
    n(111, walk("nathua", "rope-buffalo")),
    n(112, { t: "task", who: "nathua", kind: "sweep", dur: 150 }),
    n(113, emote("nathua", "happy"), walk("nathua", "approach")),
  ]),

  chapter({ id: "c19-the-bell", title: "Flashback: the brass bell; the nightly count; Nathua's line", from: 114, to: 116, scene: "kh-baada-dusk", flashback: true,
    roles: [role("nathua", "mid", { props: ["stick", "bell"] })] }, () => [
    n(114, emote("nathua", "happy"), fx("shot", "insert", { who: "nathua", dur: 180 })),
    n(115, walk("nathua", "last-stake"), react("nathua", "nod", 30)),
    s(116, "nathua", { emo: "happy", g: "count" }),
  ]),

  chapter({ id: "c20-the-ledger", title: "Flashback: Jagat Singh's fake buffalo; Nathua discovers it", from: 117, to: 124, scene: "kh-aangan-panchayat", flashback: true,
    roles: [role("jagat_y", "charpai", { props: ["notebook", "pen"] }), role("nathua", "gate", { hidden: true, props: ["notebook"] })] }, () => [
    n(117, { t: "write", who: "jagat_y", dur: 150 }),
    n(118, emote("jagat_y", "suspicious"), { t: "write", who: "jagat_y", dur: 90 }),
    n(119, enter("nathua", "left", "yard"), emote("nathua", "suspicious")),
    n(120, look("nathua", "charpai", 80), emote("nathua", "disbelief")),
    n(121, walk("nathua", "pump"), emote("nathua", "worried")),
    n(122, look("jagat_y", "pump", 60), emote("jagat_y", "menacing")),
    n(123, { t: "stand", who: "jagat_y" }, emote("jagat_y", "angry")),
    n(124, walk("jagat_y", { near: "nathua", gap: 150 }), emote("jagat_y", "angry")),
  ]),

  chapter({ id: "c21-tied", title: "Flashback: 'I did nothing' — tied to the last stake", from: 125, to: 127, scene: "kh-baada-night", flashback: true,
    roles: [role("jagat_y", "approach"), role("nathua", "last-stake")] }, () => [
    s(125, "nathua", { emo: "worried", g: "open" }),
    n(126, emote("jagat_y", "menacing"), { t: "look", who: "jagat_y", at: "mid", dur: 40 }),
    n(127, { t: "sit", who: "nathua", spot: "ground-stake" }, emote("nathua", "sad")),
  ]),

  chapter({ id: "c22-locked-in", title: "Flashback: the little girl locked in the room", from: 128, to: 130, scene: "kh-ghar-night", flashback: true,
    roles: [role("maa_k", "centre")] }, () => [
    n(128, fx("shot", "reveal", { dur: 180 })),
    n(129, emote("maa_k", "crying"), cond("maa_k", "tears", "face")),
    n(130, walk("maa_k", "door"), emote("maa_k", "crying")),
  ]),

  chapter({ id: "c23-the-cry", title: "Flashback: all night his voice from the baada; then silence", from: 131, to: 133, scene: "kh-baada-night", flashback: true,
    roles: [role("nathua", "ground-stake")] }, () => [
    n(131, emote("nathua", "crying"), fx("shot", "creep", { who: "nathua", dur: 220 })),
    s(132, "nathua", { emo: "crying", emo2: "angry", mix: 0.3, g: "open" }),
    n(133, { t: "apparate", who: "nathua", mode: "vanish", dur: 40 }),
  ]),

  chapter({ id: "c24-morning-after", title: "Flashback: the morning after — lathi on the ground, only the bell on the stake", from: 134, to: 135, scene: "kh-baada-dawn", flashback: true,
    roles: [role("kaka", "gate", { hidden: true })] }, () => [
    n(134, event("door-open"), enter("kaka", "left", "mid")),
    n(135, walk("kaka", "approach"), look("kaka", "last-stake", 80), fx("shot", "insert", { dur: 200 })),
  ]),

  chapter({ id: "c25-the-lie", title: "Flashback: 'Nathua ran away with the money' — his mother waits", from: 136, to: 137, scene: "kh-aangan-day", flashback: true,
    roles: [role("jagat_y", "yard"), role("dadi", "charpai")] }, () => [
    n(136, emote("jagat_y", "menacing"), look("jagat_y", "gate", 60)),
    n(137, look("dadi", "gate", 150), emote("dadi", "sad"), fx("shot", "hero", { dur: 150 })),
  ]),

  chapter({ id: "c26-fathers-regret", title: "Present: 'Your father was there that night'", from: 138, to: 140, scene: "kh-ghar-day",
    roles: [role("mohan", "piri-eat2"), role("maa", "piri-eat")] }, () => [
    n(138, emote("mohan", "dazed")),
    s(139, "mohan", { emo: "disbelief", g: "open" }),
    s(140, "maa", { emo: "sad", g: "chest" }),
  ]),

  chapter({ id: "c27-the-bell", title: "The trunk, the cloth bag, Nathua's bell", from: 141, to: 148, scene: "kh-ghar-day",
    roles: [role("mohan", "charpai"), role("maa", "centre", { props: ["bell"] })] }, () => [
    n(141, walk("maa", "trunk")),
    n(142, look("maa", "trunk", 90), emote("maa", "sad")),
    n(143, walk("maa", { near: "mohan", gap: 110 }), { t: "give", from: "maa", to: "mohan", prop: "bell" }),
    s(144, "maa", { emo: "sad", g: "rest" }),
    n(145, look("mohan", "maa", 70), emote("mohan", "dazed")),
    n(146, emote("mohan", "dazed"), fx("shot", "insert", { who: "mohan", dur: 130 })),
    n(147, emote("mohan", "surprised")),
    n(148, emote("mohan", "shock"), fx("shot", "insert", { who: "mohan", dur: 120 })),
  ]),

  chapter({ id: "c28-jagat-at-door", title: "Jagat Singh at the door", from: 149, to: 158, scene: "kh-ghar-day",
    roles: [role("mohan", "centre", { props: ["bell"] }), role("maa", "chulha"), role("jagat", "door", { hidden: true })] }, () => [
    n(149, event("door-open"), look("mohan", "door", 50), emote("maa", "worried")),
    n(150, enter("jagat", "door", "door"), emote("jagat", "menacing")),
    s(151, "jagat", { emo: "suspicious", g: "point" }),
    s(152, "mohan", { emo: "angry", g: "chest" }),
    s(153, "jagat", { emo: "irritated", g: "open" }),
    s(154, "mohan", { emo: "restrained-anger", g: "explain" }),
    n(155, emote("jagat", "angry"), cond("jagat", "sweat", "face")),
    s(156, "jagat", { emo: "menacing", g: "point" }),
    s(157, "mohan", { emo: "angry", g: "chest" }),
    n(158, look("jagat", "centre", 90), emote("jagat", "menacing")),
  ]),

  chapter({ id: "c29-diary", title: "Amavasya: the father's diary; 'give him his name back'", from: 159, to: 168, scene: "kh-ghar-day",
    voices: { 165: "diary" },
    roles: [role("mohan", "trunk", { props: ["notebook"] }), role("maa", "piri-eat")] }, () => [
    n(159, emote("maa", "worried")),
    s(160, "maa", { emo: "worried", g: "explain" }),
    s(161, "mohan", { emo: "worried" }),
    s(162, "maa", { emo: "sad", g: "chest" }),
    n(163, look("mohan", "trunk", 70)),
    n(164, walk("mohan", { near: "maa", gap: 150 }), fx("shot", "insert", { who: "mohan", dur: 150 })),
    v(165, emote("mohan", "dazed")),
    n(166, look("mohan", "piri-eat", 40)),
    n(167, emote("mohan", "worried"), emote("maa", "worried")),
    n(168, emote("mohan", "restrained-anger")),
  ]),

  chapter({ id: "c30-walk-to-baada", title: "1:21 a.m. — no moon, silence, dogs; mother and son walk to the baada", from: 169, to: 172, scene: "kh-lane-night",
    roles: [role("mohan", "start", { props: NIGHT_LANTERN }), role("maa", "start")] }, () => [
    n(169, walk("mohan", "mid"), walk("maa", { near: "mohan", gap: 110 })),
    n(170, fx("shot", "high", { dur: 200 }), walk("mohan", "far")),
    n(171, look("mohan", "far", 40), walk("maa", { near: "mohan", gap: 110 })),
    n(172, emote("maa", "worried")),
  ]),

  chapter({ id: "c31-gate-opens", title: "The baada door opens: twenty buffaloes — and a man by the last stake", from: 173, to: 182, scene: "kh-baada-amavasya", handheld: 0.25,
    roles: [role("mohan", "gate", { props: NIGHT_LANTERN }), role("maa", "gate"), role("nathua", "ground-stake", { props: ["stick"] })] }, () => [
    n(173, event("door-open"), fx("shot", "creep", { who: "mohan", dur: 160 }), { t: "apparate", who: "nathua", mode: "invisible", dur: 1 }),
    n(174, react("mohan", "gasp", 20), emote("mohan", "shock")),
    n(175, fx("shot", "reveal", { dur: 160 })),
    n(176, { t: "apparate", who: "nathua", mode: "appear", dur: 60 }, fx("shot", "heartbeat", { who: "nathua", dur: 120 })),
    n(177, look("mohan", "ground-stake", 40)),
    n(178, fx("shot", "insert", { who: "nathua", dur: 220 }), cond("nathua", "dirt", "face", 1)),
    n(179, grab("mohan", "maa"), emote("mohan", "terrified")),
    s(180, "maa", { emo: "grief", g: "reach-out" }),
    n(181, { t: "stand", who: "nathua" }),
    n(182, fx("mood", "dread", { level: 0.35 })),
  ]),

  chapter({ id: "c32-the-name", title: "'Itne saal laga diye, behen?' — forgiveness; the name returns", from: 183, to: 190, scene: "kh-baada-bell",
    roles: [role("mohan", "mid", { props: ["bell", "notebook"] }), role("maa", "approach", { props: ["pen"] }), role("nathua", "beyond-stake", { props: ["stick"] })] }, () => [
    s(183, "nathua", { emo: "sad", g: "rest" }),
    s(184, "maa", { emo: "grief", emo2: "sad", mix: 0.5, g: "chest" }),
    n(185, emote("nathua", "sad")),
    s(186, "nathua", { emo: "sad", g: "open" }),
    n(187, walk("mohan", "last-stake"), { t: "put", who: "mohan", prop: "bell", at: "last-stake" }),
    n(188, walk("mohan", "register"), walk("maa", { near: "mohan", gap: 110 }), emote("mohan", "worried")),
    n(189, emote("mohan", "shock"), fx("shot", "insert", { who: "mohan", dur: 170 })),
    n(190, { t: "give", from: "maa", to: "mohan", prop: "pen" }, seq(wait(50), { t: "write", who: "mohan", dur: 150 })),
  ]),

  chapter({ id: "c33-all-bells", title: "All the bells ring together; Jagat Singh sees him", from: 191, to: 199, scene: "kh-baada-ring", handheld: 0.7,
    roles: [role("mohan", "register"), role("maa", "mid"), role("nathua", "beyond-stake", { props: ["stick"] }), role("jagat", "gate", { hidden: true })] }, () => [
    n(191, fx("shot", "shake", { dur: 200, level: 0.7 }), react("maa", "gasp", 20)),
    n(192, look("mohan", "gate", 60)),
    n(193, enter("jagat", "left", "gate"), emote("jagat", "terrified")),
    n(194, emote("jagat", "shock")),
    n(195, posture("jagat", "collapse", 40), emote("jagat", "terrified")),
    s(196, "jagat", { emo: "terrified", g: "reach-out" }),
    n(197, look("nathua", "gate", 120), fx("shot", "insert", { who: "nathua", dur: 180 })),
    n(198, cond("nathua", "dirt", "face", 1), cond("nathua", "hollow-eyes", "eye", 0.6)),
    n(199, posture("jagat", "kneel", 30), emote("jagat", "grief")),
  ]),

  chapter({ id: "c34-confession", title: "Confession; 'my count is complete'; he walks to the last stake", from: 200, to: 204, scene: "kh-baada-ring", handheld: 0.3,
    roles: [role("mohan", "register"), role("maa", "mid"), role("nathua", "beyond-stake", { props: ["stick"] }), role("jagat", "gate")] }, () => [
    s(200, "jagat", { emo: "grief", emo2: "terrified", mix: 0.4, g: "clutch" }, posture("jagat", "kneel", 20)),
    n(201, look("nathua", "gate", 90), emote("nathua", "sad")),
    n(202, look("nathua", "register", 70)),
    s(203, "nathua", { emo: "sad", g: "rest" }),
    n(204, walk("nathua", "last-stake")),
  ]),

  chapter({ id: "c35-gone", title: "Eyes closed — and the baada is empty; the bell rings once", from: 205, to: 208, scene: "kh-baada-bell",
    roles: [role("mohan", "register"), role("maa", "mid"), role("jagat", "gate"), role("nathua", "last-stake", { props: ["stick"] })] }, () => [
    n(205, emote("mohan", "sleeping"), emote("maa", "sleeping")),
    n(206, { t: "apparate", who: "nathua", mode: "vanish", dur: 60 }, emote("mohan", "shock")),
    n(207, fx("shot", "insert", { dur: 200 }), look("mohan", "last-stake", 90)),
    n(208, emote("mohan", "relieved"), emote("maa", "relieved")),
  ]),

  chapter({ id: "c36-panchayat", title: "Next day: Jagat confesses before the panchayat; the register is corrected", from: 209, to: 211, scene: "kh-aangan-panchayat",
    roles: [role("jagat", "yard"), role("maa", "charpai"), role("mohan", "doorstep"), role("kaka", "pump")] }, () => [
    n(209, emote("jagat", "grief"), posture("jagat", "kneel", 40), fx("shot", "reveal", { dur: 220 })),
    n(210, emote("maa", "crying"), cond("maa", "tears", "face")),
    n(211, emote("mohan", "relieved"), emote("kaka", "relieved")),
  ]),

  // ───────────────────────── THE AFTERMATH ─────────────────────────
  chapter({ id: "c37-wakes", title: "Another night: Mohan wakes to a bell outside", from: 212, to: 216, scene: "kh-ghar-night", handheld: 0.2,
    roles: [role("mohan", "bed-a")] }, () => [
    n(212, emote("mohan", "relieved"), posture("mohan", "sleep", 40)),
    n(213, posture("mohan", "wake", 30)),
    n(214, look("mohan", "door", 120), emote("mohan", "nervous")),
    n(215, emote("mohan", "suspicious"), { t: "stand", who: "mohan" }),
    n(216, walk("mohan", "door"), event("door-open")),
  ]),

  chapter({ id: "c38-bell-on-door", title: "The bell on his own door; mud creeps under it; a line written in mud", from: 217, to: 224, scene: "kh-aangan-night-bell", handheld: 0.5,
    voices: { 224: "keeper" },
    roles: [role("mohan", "door")] }, () => [
    n(217, fx("shot", "insert", { dur: 220 }), emote("mohan", "shock")),
    n(218, emote("mohan", "dazed")),
    n(219, look("mohan", "baada-gate", 50), look("mohan", "gate", 50)),
    n(220, emote("mohan", "terrified")),
    n(221, look("mohan", "doorstep", 120), fx("shot", "low", { dur: 160 })),
    n(222, walk("mohan", "yard")),
    n(223, look("mohan", "door", 100), emote("mohan", "terrified")),
    v(224, fx("scare", "shadow"), fx("fog", "on", { level: 0.3 })),
  ]),

  chapter({ id: "c39-mother-sees", title: "Mother sees the writing: 'Inside — quick!'", from: 225, to: 230, scene: "kh-aangan-night-bell", handheld: 0.6,
    roles: [role("mohan", "yard"), role("maa", "door", { hidden: true })] }, () => [
    n(225, react("mohan", "gasp", 20), emote("mohan", "terrified")),
    n(226, event("door-open"), enter("maa", "door", "doorstep"), emote("maa", "terrified"), cond("maa", "pale", "face")),
    s(227, "maa", { emo: "terrified", g: "beckon" }),
    s(228, "mohan", { emo: "terrified", g: "open" }),
    n(229, emote("maa", "terrified")),
    n(230, event("door-close")),
  ]),

  chapter({ id: "c40-bell-inside", title: "The bell rings INSIDE the house", from: 231, to: 234, scene: "kh-ghar-night", handheld: 0.4,
    voices: { 234: "keeper" },
    roles: [role("mohan", "centre"), role("maa", "door")] }, () => [
    n(231, look("mohan", "door", 50), fx("shot", "creep", { who: "mohan", dur: 140 })),
    n(232, look("mohan", "door", 50), walk("mohan", { near: "maa", gap: 130 })),
    s(233, "maa", { emo: "terrified", g: "clutch" }),
    v(234, fx("scare", "shadow"), emote("mohan", "terrified"), emote("maa", "terrified")),
  ]),

  chapter({ id: "c41-never-again", title: "Present: every amavasya at 1:21 a bell rings; he never turns", from: 235, to: 239, scene: "kh-ghar-night",
    roles: [role("mohan", "charpai")] }, () => [
    n(235, fx("mood", "dread", { level: 0.3 }), emote("mohan", "tired")),
    n(236, look("mohan", "centre", 100), fx("shot", "creep", { who: "mohan", dur: 220 })),
    n(237, emote("mohan", "nervous"), fx("fog", "on", { level: 0.25 })),
    n(238, emote("mohan", "restrained-anger"), fx("shot", "heartbeat", { who: "mohan", dur: 100 })),
    n(239, emote("mohan", "dazed")),
  ]),

  chapter({ id: "c42-final-wide", title: "Final wide: twenty buffaloes, the empty stake still waiting", from: 240, to: 241, scene: "kh-baada-end",
    roles: [] }, () => [
    n(240, fx("shot", "reveal", { dur: 300 })),
    n(241, fx("fog", "on", { level: 0.35 }), fx("mood", "dread", { level: 0.3 })),
  ]),

  chapter({ id: "c43-question", title: "To the audience: would you open the door?", from: 242, to: 243, scene: "kh-aangan-night",
    roles: [role("mohan", "charpai", { props: NIGHT_LANTERN })] }, () => [
    n(242, emote("mohan", "worried"), look("mohan", "door", 100)),
    n(243, emote("mohan", "neutral"), react("mohan", "nod", 26)),
  ]),
];

void [wait, par];
