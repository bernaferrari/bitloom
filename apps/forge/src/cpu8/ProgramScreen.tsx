import { Fragment, useEffect, useRef, useState } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { AppHeader } from "../ui/AppNav";
import { LocalePicker } from "../ui/LocalePicker";
import { goToNode, notifyProgress, useResearch } from "../ui/Objectives";
import { nodeById, type ResearchNode } from "../game/research";
import { tx } from "../i18n";
import { I } from "../ui/icons";
import { MiniBetaLab, myCpu } from "./Lab";
import { PUZZLES } from "./puzzles";
import { CpuIntro } from "./CpuIntro";
import { PALETTE, opFormula, roadTo } from "./machine";
import { TRIALS, trialFor } from "./trials";
import { rememberProgram, resumeProgram, programStates, readProgramStars as readStars, saveProgramStars } from "./progress";
import { LANGUAGE_PUZZLE } from "./language";
import { IsaEditor } from "../isa/IsaEditor";
import { isaUi } from "../isa/isaCopy";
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
  // programs open one by one, in order, as the research map reaches them; your own language comes last
  const { state } = useResearch();
  const machine=useStore(editor,s=>s.machineMode==="programs");
  const projectLabel = { en: "Final project", pt: "Projeto final", fr: "Projet final", hi: "अंतिम प्रोजेक्ट", "zh-CN": "最终项目", "zh-TW": "期末專題" }[locale];
  const solved = PUZZLES.filter((p) => stars[p.id]).length;
  const unlocked = solved === PUZZLES.length;
  const ALL = [...PUZZLES, LANGUAGE_PUZZLE, ...(unlocked ? TRIALS : [])];
  const firstTrial = PUZZLES.length + 1;
  const medals = TRIALS.filter((p) => stars[p.id]).length;
  const states = programStates(
    ALL.slice(0, firstTrial).map((p) => p.id),
    stars,
    (id) => machine || state.get(`pg-${id}`) !== "locked",
  );
  if (unlocked) for (const t of TRIALS) states.push(stars[t.id] ? "done" : "open");
  const open = (i: number) => i >= 0 && i < states.length && states[i] !== "locked";
  const requested = useStore(editor, (s) => s.programId);
  const asked = ALL.findIndex((p) => p.id === requested);
  const [resume] = useState(() => resumeProgram(ALL.map((p) => p.id), states));
  const idx = asked >= 0 ? asked : resume;
  const [sheet, setSheet] = useState(false);
  const isa = requested === "isa";
  const pz = ALL[idx]!;
  const own = pz.id === LANGUAGE_PUZZLE.id;
  const trial = trialFor(pz.id);
  const title = (i: number) => {
    const item = ALL[i]!;
    const base = trialFor(item.id)?.base;
    const name = programText(locale, base ?? item.id, "title") || item.title;
    return base ? u("sprint") + " · " + name : name;
  };
  const active = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const playable = open(idx) && !isa;
  useEffect(() => {
    if (playable) rememberProgram(pz.id);
    active.current?.scrollIntoView({ block: "nearest", inline: "center" });
    if (main.current) main.current.scrollTop = 0;
  }, [playable, pz.id, isa]);
  /** What to finish before a locked puzzle opens: the program before it, then the map. */
  const missing = (i: number): ResearchNode[] =>
    (nodeById(`pg-${ALL[i]!.id}`)?.deps ?? [])
      .filter((d) => state.get(d) !== "done")
      .map((d) => nodeById(d))
      .filter((n): n is ResearchNode => !!n);
  const needs = (i: number) =>
    missing(i)
      .map((n) => tx(n.title, locale))
      .join(", ");
  /** Why a program is closed, as one sentence: the program before it first, then the map. */
  const why = (i: number) => (i > 0 && states[i - 1] !== "done" ? `${u("solveFirst", { title: title(i - 1) })}.` : u("opensAfter", { list: needs(i) }));
  const hasCpu = !!myCpu();
  /** Nothing open yet: the screen explains itself and points at the one next step. */
  const intro = !open(0) && !isa;
  const road = open(idx) ? null : roadTo(`pg-${pz.id}`, state);
  const pick = (i: number) => {
    setSheet(false);
    editor.set({ programId: ALL[i]!.id });
  };
  const openIsa = () => {
    setSheet(false);
    editor.set({ programId: "isa" });
  };
  /** The previous program is unsolved: going there is the one next step. */
  // Trials are independent. After a replay, offer the next unfinished one
  // and circle back to the language project if it is still open.
  const remaining = TRIALS.findIndex((t) => t.id !== pz.id && !stars[t.id]);
  const nextIndex = trial
    ? remaining >= 0 ? firstTrial + remaining : states[PUZZLES.length] === "open" ? PUZZLES.length : -1
    : own ? remaining >= 0 ? firstTrial + remaining : -1 : idx + 1;
  const prevUnsolved = idx > 0 && states[idx - 1] !== "done" ? idx - 1 : -1;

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
            <span className="cs-programs-list-title">
              <b>{u("puzzles")}</b>
              <small className="mono" title={u("solvedOf", { done: solved, total: PUZZLES.length })}>
                {solved}/{PUZZLES.length}
              </small>
            </span>
            <progress className="cs-kit-meter" max={PUZZLES.length} value={solved} aria-hidden="true" />
          </div>
          {ALL.map((p, i) => {
            const st = states[i]!;
            return (
              <Fragment key={p.id}>
                {i === PUZZLES.length && <div className="cs-programs-list-sep" role="presentation" />}
                {i === firstTrial && (
                  <div data-trial-heading="">
                    {u("sprints")} <b>{medals}/{TRIALS.length}</b>
                  </div>
                )}
                <button
                  ref={i === idx && !isa ? active : undefined}
                  className="cs-programs-item"
                  data-state={st}
                  aria-current={i === idx && !intro && !isa ? "true" : undefined}
                  onClick={() => pick(i)}
                  title={st === "locked" ? why(i) : undefined}
                >
                  <span className="cs-programs-n" aria-hidden="true">
                    {st === "done" ? <I.check size={12} /> : st === "locked" ? <I.lock size={11} /> : p === LANGUAGE_PUZZLE ? <I.code size={12} /> : i >= firstTrial ? <I.play size={12} /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="cs-programs-name">{title(i)}{p === LANGUAGE_PUZZLE && <small>{projectLabel}</small>}</span>
                </button>
              </Fragment>
            );
          })}
          <div className="cs-programs-list-sep" role="presentation" />
          <button ref={isa ? active : undefined} className="cs-programs-item cs-programs-tool" aria-current={isa ? "true" : undefined} onClick={openIsa}>
            <span className="cs-programs-n" aria-hidden="true">
              <I.code size={12} />
            </span>
            <span className="cs-programs-name">
              {isaUi(locale, "navTitle")}
              <small>{isaUi(locale, "navSub")}</small>
            </span>
          </button>
        </nav>
        <main ref={main} className="cs-programs-main cs-kit-paper">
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
          {isa ? (
            <IsaEditor />
          ) : intro ? (
            <CpuIntro gateId={`pg-${PUZZLES[0]!.id}`} state={state} />
          ) : (
            <>
              <div className="cs-programs-head">
                <div className="cs-programs-head-text">
                  <small className="cs-programs-eyebrow">
                    <span>{own ? projectLabel : trial ? u("sprints") : u("puzzles")}</span>
                    {trial && <span>{medals}/{TRIALS.length}</span>}
                    {!own && !trial && <span className="mono">
                      {String(idx + 1).padStart(2, "0")}/{String(PUZZLES.length).padStart(2, "0")}
                    </span>}
                    {hasCpu && (
                      <span className="cs-programs-badge">{u("ownCpu")}</span>
                    )}
                  </small>
                  <h1>{title(idx)}</h1>
                  <p>{programText(locale, trial?.base ?? pz.id, "story") || pz.story}</p>
                </div>
                <p className="cs-programs-idea">
                  <b>{u("idea")}</b>
                  <span>{trial ? u(trial.hint) : programText(locale, pz.id, "idea") || pz.idea}</span>
                </p>
              </div>
              {unlocked && !trial && (own || idx === PUZZLES.length - 1) && medals < TRIALS.length && (
                <button type="button" className="cs-cpu-btn" data-try-trials="" onClick={() => pick(firstTrial + TRIALS.findIndex((p) => !stars[p.id]))}>
                  <I.play size={14} /> {u("tryTrials")} · {medals}/{TRIALS.length}
                </button>
              )}
              {!open(idx) ? (
                <div className="cs-programs-locked">
                  <span className="cs-programs-locked-icon" aria-hidden="true">
                    <I.lock size={14} />
                  </span>
                  <div>
                    <h2>{u("lockedTitle")}</h2>
                    <p>{why(idx)}</p>
                    {prevUnsolved >= 0 ? (
                      <button type="button" className="cs-cpu-btn" data-variant="primary" onClick={() => pick(prevUnsolved)}>
                        {u("goThere", { title: title(prevUnsolved) })}
                        <I.arrowRight size={16} />
                      </button>
                    ) : road?.next && (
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
                  own={own}
                  onEditIsa={openIsa}
                  next={
                    open(nextIndex)
                      ? {
                          label: u("next", { title: title(nextIndex) }),
                          go: () => pick(nextIndex),
                        }
                      : undefined
                  }
                  onSolved={(_, s) => {
                    // a Run passes every time; only a better result is saved
                    if (saveProgramStars(pz.id, s)) {
                      setStars(readStars());
                      notifyProgress();
                    }
                  }}
                />
              )}
              {stars[pz.id] && idx < ALL.length - 1 && !open(idx + 1) && (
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
