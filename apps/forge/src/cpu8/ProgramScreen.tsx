import { useState } from "react";
import { editor } from "../state/editor";
import { celebrate } from "../ui/Overlays";
import { Logo } from "../ui/icons";
import { MiniBetaLab } from "./Lab";
import { PUZZLES } from "./puzzles";
import { OPS } from "./isa";

const STARS_KEY = "forge:cpu8:stars";
const readStars = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(STARS_KEY) ?? "{}");
  } catch {
    return {};
  }
};

/** Chapter 7: write programs for the Mini-Beta, the 8-bit CPU with the Beta's instruction set. */
export function ProgramScreen() {
  const [stars, setStars] = useState(readStars);
  const firstOpen = PUZZLES.findIndex((p) => !stars[p.id]);
  const [idx, setIdx] = useState(Math.max(0, firstOpen));
  const [sheet, setSheet] = useState(false);
  const pz = PUZZLES[idx]!;
  // a puzzle opens once the one before it is solved: one new idea at a time
  const open = (i: number) => i === 0 || !!stars[PUZZLES[i - 1]!.id];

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
            <button key={p.id} className={`pg-item${i === idx ? " on" : ""}`} disabled={!open(i)} onClick={() => setIdx(i)}>
              <span className="pg-n">{stars[p.id] ? "✓" : open(i) ? i + 1 : "🔒"}</span>
              <span className="pg-name">{p.title}</span>
              {stars[p.id] ? <span className="pg-stars">{"★".repeat(stars[p.id]!)}</span> : null}
            </button>
          ))}
        </nav>
        <main className="pg-main">
          <div className="pg-head">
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
          <MiniBetaLab
            key={pz.id}
            puzzle={pz}
            onSolved={(_, s) => {
              const all = readStars();
              if ((all[pz.id] ?? 0) < s) {
                all[pz.id] = s;
                localStorage.setItem(STARS_KEY, JSON.stringify(all));
                setStars({ ...all });
              }
              celebrate();
            }}
          />
          {stars[pz.id] && idx < PUZZLES.length - 1 && (
            <button className="btn go pg-next" onClick={() => setIdx(idx + 1)}>
              Next: {PUZZLES[idx + 1]!.title} →
            </button>
          )}
        </main>
      </div>
    </div>
  );
}
