import { useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { celebrate } from "../ui/Overlays";
import { AppHeader } from "../ui/AppNav";
import { LocalePicker } from "../ui/LocalePicker";
import { goToNode, notifyProgress, useResearch } from "../ui/Objectives";
import { nodeById, type ResearchNode } from "../game/research";
import { tx } from "../i18n";
import { I } from "../ui/icons";
import { MiniBetaLab, myCpu } from "./Lab";
import { PUZZLES } from "./puzzles";
import { Stars } from "../ui/game/Stars";
import { CpuIntro } from "./CpuIntro";
import { PALETTE, opFormula, roadTo } from "./machine";
import { readProgramStars as readStars, saveProgramStars } from "./progress";
import { opPlain, programText, programUi } from "./programCopy";
import "./programs.css";

/** Chapter 7: write programs for the Mini-Beta, the 8-bit CPU with the Beta's instruction set. */
export function ProgramScreen() {
  const [stars, setStars] = useState(readStars);
  const locale = useStore(editor, (s) => s.locale);
  const u = (
    key: Parameters<typeof programUi>[1],
    vars?: Record<string, string | number>,
  ) => programUi(locale, key, vars);
  // puzzles open with the research map: each one sits in the CPU chapter, between the parts you build
  const { state } = useResearch();
  const open = (i: number) => state.get(`pg-${PUZZLES[i]!.id}`) !== "locked";
  const asked = PUZZLES.findIndex((p) => p.id === editor.get().programId);
  const firstOpen = PUZZLES.findIndex((p, i) => open(i) && !stars[p.id]);
  const [idx, setIdx] = useState(asked >= 0 ? asked : Math.max(0, firstOpen));
  const [sheet, setSheet] = useState(false);
  const pz = PUZZLES[idx]!;
  const title = (i: number) =>
    programText(locale, PUZZLES[i]!.id, "title") || PUZZLES[i]!.title;
  /** What to finish before a locked puzzle opens. */
  const missing = (i: number): ResearchNode[] =>
    (nodeById(`pg-${PUZZLES[i]!.id}`)?.deps ?? [])
      .filter((d) => state.get(d) !== "done")
      .map((d) => nodeById(d))
      .filter((n): n is ResearchNode => !!n);
  const needs = (i: number) =>
    missing(i)
      .map((n) => tx(n.title, locale))
      .join(", ");
  const hasCpu = !!myCpu();
  /** Nothing open yet: the screen explains itself and points at the one next step. */
  const intro = !open(0);
  const road = open(idx) ? null : roadTo(`pg-${pz.id}`, state);
  const solved = PUZZLES.filter((p) => stars[p.id]).length;
  const pick = (i: number) => {
    setIdx(i);
    editor.set({ programId: PUZZLES[i]!.id });
  };

  return (
    <div className="programs cs-programs">
      <AppHeader current="programs">
        <button
          className="cs-programs-sheet-btn"
          aria-pressed={sheet}
          aria-label={u("instructions")}
          onClick={() => setSheet(!sheet)}
        >
          <I.table size={15} /> <span>{u("instructions")}</span>
        </button>
        <LocalePicker compact />
      </AppHeader>
      <div className="cs-programs-body">
        <nav className="cs-programs-list" aria-label={u("puzzles")}>
          <div className="cs-programs-list-head">
            <b>{u("puzzles")}</b>
            <small>
              {u("solvedOf", { done: solved, total: PUZZLES.length })}
            </small>
          </div>
          {PUZZLES.map((p, i) => {
            const s = stars[p.id] ? "done" : open(i) ? "open" : "locked";
            return (
              <button
                key={p.id}
                className="cs-programs-item"
                data-state={s}
                aria-current={i === idx && !intro ? "true" : undefined}
                onClick={() => pick(i)}
                title={
                  s === "locked"
                    ? u("opensAfter", { list: needs(i) })
                    : undefined
                }
              >
                <span className="cs-programs-n" aria-hidden="true">
                  {s === "done" ? (
                    <I.check size={13} />
                  ) : s === "locked" ? (
                    <I.lock size={12} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="cs-programs-name">{title(i)}</span>
                {s === "done" && (
                  <Stars
                    n={stars[p.id] ?? 0}
                    className="cs-cpu-stars"
                    size={11}
                  />
                )}
              </button>
            );
          })}
        </nav>
        <main className="cs-programs-main">
          {sheet && (
            <section
              className="cs-programs-sheet"
              aria-label={u("instructionsTitle")}
            >
              <h2>{u("instructionsTitle")}</h2>
              <p>{u("sheetLead")}</p>
              <div className="cs-programs-sheet-grid">
                {PALETTE.map((o) => (
                  <div key={o.name}>
                    <code>{o.name}</code>
                    <span>{opPlain(locale, o.name)}</span>
                    <small className="mono">{opFormula(o.name, locale)}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {intro ? (
            <CpuIntro gateId={`pg-${PUZZLES[0]!.id}`} state={state} />
          ) : (
            <>
              <div className="cs-programs-head">
                <div className="cs-programs-head-text">
                  <small>
                    {u("title")} · {idx + 1}/{PUZZLES.length}
                    {hasCpu && (
                      <span className="cs-programs-badge">{u("ownCpu")}</span>
                    )}
                  </small>
                  <h1>{title(idx)}</h1>
                  <p>{programText(locale, pz.id, "story") || pz.story}</p>
                </div>
                <p className="cs-programs-idea">
                  <I.sparkle size={15} aria-hidden="true" />
                  <span>
                    <b>{u("idea")}</b>{" "}
                    {programText(locale, pz.id, "idea") || pz.idea}
                  </span>
                </p>
              </div>
              {!open(idx) ? (
                <div className="cs-programs-locked">
                  <span className="cs-programs-locked-icon" aria-hidden="true">
                    <I.lock size={18} />
                  </span>
                  <div>
                    <h2>{u("lockedTitle")}</h2>
                    <p>{u("opensAfter", { list: needs(idx) })}</p>
                    {road?.next && (
                      <button
                        type="button"
                        className="cs-cpu-btn"
                        data-variant="primary"
                        onClick={() => goToNode(road.next!)}
                      >
                        {u("heroNext", { title: tx(road.next.title, locale) })}
                        <I.arrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <MiniBetaLab
                  key={pz.id}
                  puzzle={pz}
                  next={
                    idx < PUZZLES.length - 1 && open(idx + 1)
                      ? {
                          label: u("next", { title: title(idx + 1) }),
                          go: () => pick(idx + 1),
                        }
                      : undefined
                  }
                  onSolved={(_, s) => {
                    if (saveProgramStars(pz.id, s)) {
                      setStars(readStars());
                      notifyProgress();
                    }
                    celebrate();
                  }}
                />
              )}
              {stars[pz.id] && idx < PUZZLES.length - 1 && !open(idx + 1) && (
                <p className="cs-programs-next-locked">
                  {u("nextLocked", { list: needs(idx + 1) })}
                </p>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
