import { useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { celebrate } from "../ui/Overlays";
import { Logo } from "../ui/icons";
import { NextObjective, notifyProgress, useResearch } from "../ui/Objectives";
import { nodeById } from "../game/research";
import { tx } from "../i18n";
import { MiniBetaLab, myCpu } from "./Lab";
import { PUZZLES } from "./puzzles";
import { OPS } from "./isa";
import { readProgramStars as readStars, saveProgramStars } from "./progress";

/** Chapter 7: write programs for the Mini-Beta, the 8-bit CPU with the Beta's instruction set. */
export function ProgramScreen() {
  const [stars, setStars] = useState(readStars);
  const locale = useStore(editor, (s) => s.locale);
  // puzzles open with the research map: each one sits in the CPU chapter, between the parts you build
  const { state } = useResearch();
  const open = (i: number) => state.get(`pg-${PUZZLES[i]!.id}`) !== "locked";
  const asked = PUZZLES.findIndex((p) => p.id === editor.get().programId);
  const firstOpen = PUZZLES.findIndex((p, i) => open(i) && !stars[p.id]);
  const [idx, setIdx] = useState(asked >= 0 ? asked : Math.max(0, firstOpen));
  const [sheet, setSheet] = useState(false);
  const pz = PUZZLES[idx]!;
  /** What to finish before a locked puzzle opens. */
  const needs = (i: number) =>
    (nodeById(`pg-${PUZZLES[i]!.id}`)?.deps ?? [])
      .filter((d) => state.get(d) !== "done")
      .map((d) => {
        const n = nodeById(d);
        return n ? `${n.icon} ${tx(n.title, locale)}` : d;
      })
      .join(", ");
  const hasCpu = !!myCpu();

  return (
    <div className="programs">
      <header className="jr-top">
        <button className="brand" onClick={() => editor.set({ screen: "home" })}>
          <Logo />
          <span className="wordmark">Forge</span>
        </button>
        <span className="jr-title">Program the Mini-Beta</span>
        <span className="grow" />
        <button className={`btn sm${sheet ? " primary" : ""}`} onClick={() => setSheet(!sheet)}>
          Instruction sheet
        </button>
      </header>
      <div className="pg-body">
        <nav className="pg-list">
          {PUZZLES.map((p, i) => (
            <button key={p.id} className={`pg-item${i === idx ? " on" : ""}`} disabled={!open(i)} onClick={() => setIdx(i)} title={open(i) ? undefined : `Opens after: ${needs(i)}`}>
              <span className="pg-n">{stars[p.id] ? "✓" : open(i) ? i + 1 : "🔒"}</span>
              <span className="pg-name">{p.title}</span>
              {stars[p.id] ? <span className="pg-stars">{"★".repeat(stars[p.id]!)}</span> : null}
            </button>
          ))}
        </nav>
        <main className="pg-main">
          <div className="pg-head">
            {hasCpu && <span className="cpu-badge">Runs on your own CPU</span>}
            <h2>{pz.title}</h2>
            <p>{pz.story}</p>
            <p className="pg-idea">💡 {pz.idea}</p>
          </div>
          {sheet && (
            <div className="pg-sheet">
              {OPS.map((o) => (
                <div key={o.name}>
                  <b>{o.name}</b> <span>{o.does}</span>
                </div>
              ))}
              <div>
                <b>LDI(v, Rc)</b> <span>Rc = v</span>
              </div>
              <div>
                <b>IN(Rc) · OUT(Ra)</b> <span>read an input · write an output</span>
              </div>
              <div>
                <b>BR(label)</b> <span>always jump · HALT() stops</span>
              </div>
            </div>
          )}
          {!open(idx) ? (
            <div className="cpu-locked">
              <b>🔒 Not yet</b>
              <p>This puzzle opens on the map after: {needs(idx)}.</p>
              <NextObjective className="btn go" />
            </div>
          ) : (
            <MiniBetaLab
              key={pz.id}
              puzzle={pz}
              onSolved={(_, s) => {
                if (saveProgramStars(pz.id, s)) {
                  setStars(readStars());
                  notifyProgress();
                }
                celebrate();
              }}
            />
          )}
          {stars[pz.id] &&
            idx < PUZZLES.length - 1 &&
            (open(idx + 1) ? (
              <button className="btn go pg-next" onClick={() => setIdx(idx + 1)}>
                Next: {PUZZLES[idx + 1]!.title} →
              </button>
            ) : (
              <div className="cpu-next">
                <span>Next puzzle opens after: {needs(idx + 1)}</span>
                <NextObjective className="btn go" />
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}
