import { useMemo } from "react";
import { CHAPTERS } from "./film/chapters";
import { BOUNDS, FPS, TOTAL_FRAMES, AUDIO_SECONDS } from "./film/timing";

const REPO = "https://github.com/gdboy8777-source/21vi-ghanti-remotion-film";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const GATES: { t: string; d: string; wf?: string }[] = [
  { t: "Public GitHub repository is the workspace", d: "Source, beat map, scenes, workflows and docs are committed milestone by milestone.", wf: "" },
  { t: "01 · Audio probe + narration alignment", d: "Real Hindi narration → word timings (ASR + script alignment + acoustic onset refinement).", wf: "align.yml" },
  { t: "02 · Smoke test + style validation", d: "Close-up, two-shot, interaction, Devanagari and environment stills rendered on the runner.", wf: "02-smoke.yml" },
  { t: "03 · Segmented render → mix → QC → delivery", d: "Deterministic frame segments, lossless join, ducked music + SFX, SRT, thumbnails, QC, draft release.", wf: "03-render.yml" },
];

export default function App() {
  const stats = useMemo(() => {
    const dur = CHAPTERS.map((_, k) => (BOUNDS[k + 1] - BOUNDS[k]) / FPS);
    const hand = CHAPTERS.reduce((a, c, k) => a + (c.handheld > 0 ? dur[k] : 0), 0);
    return { dur, hand, handPct: (hand / (TOTAL_FRAMES / FPS)) * 100 };
  }, []);

  return (
    <div className="min-h-screen bg-[#120d18] text-[#f3e8d6]" style={{ fontFamily: "'Hind','Noto Sans Devanagari',system-ui,sans-serif" }}>
      <header className="relative overflow-hidden border-b-4 border-[#e3a83b]/70">
        <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(ellipse at 75% 20%, #3b2a58 0%, transparent 60%), radial-gradient(ellipse at 15% 90%, #5a3a1c 0%, transparent 55%)" }} />
        <div className="relative mx-auto max-w-6xl px-6 py-14">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#e3a83b]">Remotion · 2D · Hindi folk-horror · GitHub-first production</p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">हमारे गाँव में रात को <span className="text-[#ffd23f]">21वीं घंटी</span> कौन बजाता था?</h1>
          <p className="mt-5 max-w-3xl text-lg text-[#d9cdb8]">
            Karaikheda, Bundelkhand — twenty buffaloes, twenty-one stakes, and one bell nobody can explain. A fully code-drawn Indian-Edition 2D film, timed frame-by-frame to the real Hindi narration and rendered on GitHub Actions.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <a className="rounded-full bg-[#e3a83b] px-5 py-2 font-semibold text-[#1a1020] hover:bg-[#ffd23f]" href={REPO} target="_blank" rel="noreferrer">Repository</a>
            <a className="rounded-full border border-[#e3a83b] px-5 py-2 hover:bg-[#e3a83b]/10" href={`${REPO}/actions`} target="_blank" rel="noreferrer">GitHub Actions runs</a>
            <a className="rounded-full border border-[#e3a83b] px-5 py-2 hover:bg-[#e3a83b]/10" href={`${REPO}/releases`} target="_blank" rel="noreferrer">Releases (draft)</a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-6 py-12">
        <section className="grid gap-4 md:grid-cols-4">
          {[
            ["Narration (master clock)", mmss(AUDIO_SECONDS)],
            ["Frames @ 30 fps", TOTAL_FRAMES.toLocaleString()],
            ["Chapters / script items", `${CHAPTERS.length} / 244`],
            ["Handheld share", `${stats.handPct.toFixed(1)} % (target ≈ 20)`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="text-xs uppercase tracking-widest text-[#e3a83b]">{k}</div>
              <div className="mt-2 text-3xl font-bold">{v}</div>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold">Production pipeline</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {GATES.map((g) => (
              <a key={g.t} href={g.wf ? `${REPO}/actions/workflows/${g.wf}` : REPO} target="_blank" rel="noreferrer" className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[#e3a83b]">
                <div className="font-semibold">{g.t}</div>
                <p className="mt-1 text-sm text-[#cdbfa8]">{g.d}</p>
              </a>
            ))}
          </div>
          <p className="mt-4 text-sm text-[#cdbfa8]">Raw inputs (narration, music, style ZIP, script file) are never committed; workflows fetch them from Drive via encrypted repository secrets.</p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold">Narration → visual beat map (chapters)</h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-white/10 text-xs uppercase tracking-widest text-[#e3a83b]">
                <tr><th className="p-3">#</th><th className="p-3">Chapter</th><th className="p-3">Script items</th><th className="p-3">Set</th><th className="p-3">Camera</th><th className="p-3 text-right">Length</th></tr>
              </thead>
              <tbody>
                {CHAPTERS.map((c, k) => (
                  <tr key={c.id} className="border-t border-white/5 hover:bg-white/5">
                    <td className="p-3 text-[#e3a83b]">{k + 1}</td>
                    <td className="p-3">{c.title}{c.flashback && <span className="ml-2 rounded bg-[#5a3a1c] px-2 py-0.5 text-xs">22 yrs ago</span>}</td>
                    <td className="p-3 tabular-nums">{c.from}–{c.to}</td>
                    <td className="p-3 text-[#cdbfa8]">{String(c.scene).replace("kh-", "")}</td>
                    <td className="p-3">{c.handheld > 0 ? <span className="rounded bg-[#7a2b2b] px-2 py-0.5 text-xs">handheld {c.handheld}</span> : <span className="text-[#9a8f7e]">locked-off / motivated</span>}</td>
                    <td className="p-3 text-right tabular-nums">{stats.dur[k].toFixed(1)} s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-[#9a8f7e]">Hindi narration is the single master clock — visuals follow the voice, never the reverse.</footer>
    </div>
  );
}
