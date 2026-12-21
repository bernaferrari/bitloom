import { FirstPrograms,firstDraft } from "./FirstPrograms";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Editor } from "../beta/BetaLab";
import "../beta/beta.css";
import { assemble } from "./asm";
import { OP_BY_NAME } from "./isa";
import { gradeWords, programStars, type ProgramGrade, type ProgramPuzzle } from "./grade";
export type { ProgramGrade, ProgramPuzzle } from "./grade";
import { sfx } from "../ui/sound";
import { getProgress } from "../state/storage";
import type { Project } from "../model/types";
import { runCpu, type CpuRun } from "./harness";
import { CpuTicker } from "./CpuView";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { opPlain, programUi, programWhy } from "./programCopy";
import { PALETTE, opFormula, usedOps, usesMemory } from "./machine";
import { FrontPanel } from "./FrontPanel";
import { useMachine } from "./useMachine";
import type { PuzzleWithRef } from "./puzzles";
import { I } from "../ui/icons";
import { assembleIsa, opExample, opSyntax } from "../isa/assemble";
import { highlightIsa } from "../isa/highlight";
import { isaErrorMessage, isaUi } from "../isa/isaCopy";
import { MINIBETA, loadIsa } from "../isa/persist";
import { isOwnLanguage, type IsaSpec } from "../isa/spec";
import { meetsTarget, readRecord, saveRecord, trialFor } from "./trials";
import { useIsa } from "../isa/useIsa";

/** The Mini-Beta you built in chapter 6 (your saved solution to the finale), if you have one. */
export function myCpu(): { project: Project; gates: number } | null {
  const pr = getProgress().minibeta;
  if (!pr?.circuits[pr.main]) return null;
  return {
    project: {
      id: "my-mini-beta",
      name: "My Mini-Beta",
      main: pr.main,
      circuits: pr.circuits,
      updatedAt: pr.solvedAt,
    },
    gates: pr.best,
  };
}

const MACROS = new Set(["LDI", "MOVE", "BR", "IN", "OUT", "HALT"]);

function highlight(src: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return src
    .split("\n")
    .map((line) => {
      const m = line.match(/(\/\/|\|)/);
      const code = m ? line.slice(0, m.index) : line;
      const comment = m ? `<span class="bc-c">${esc(line.slice(m.index))}</span>` : "";
      const body = esc(code).replace(
        /([A-Za-z_][A-Za-z0-9_]*)(\s*:)?|(0x[0-9a-fA-F]+|\b\d+\b)/g,
        (all, id: string | undefined, colon: string | undefined, num: string | undefined) => {
          if (num) return `<span class="bc-n">${num}</span>`;
          if (!id) return all;
          if (colon) return `<span class="bc-l">${id}</span>${colon}`;
          const up = id.toUpperCase();
          if (OP_BY_NAME.has(up)) return `<span class="bc-i">${id}</span>`;
          if (MACROS.has(up)) return `<span class="bc-m">${id}</span>`;
          if (/^R[0-3]$/i.test(id)) return `<span class="bc-r">${id}</span>`;
          return id;
        },
      );
      return body + comment;
    })
    .join("\n");
}

const KEY = (id: string) => `forge:cpu8:${id}`;
const LANG_KEY = "forge:cpu8:lang";

type Lang = "beta" | "mine";

/** One error, ready to show: where it is and what is wrong. */
interface ShownError {
  line: number;
  where: string;
  message: string;
}

/**
 * The program lab. Code is written either in the Mini-Beta's own assembly or in the language you
 * designed in the instruction set editor (both make Mini-Beta bits). `own` is the puzzle that asks
 * for your own language: it always uses yours, and only passes once the language is really yours.
 */
export function MiniBetaLab(props: {
  puzzle: PuzzleWithRef & ProgramPuzzle;
  onSolved?: (g: ProgramGrade, stars: number) => void;
  /** Where to go after a pass; becomes the one primary button. */
  next?: { label: string; go: () => void };
  own?: boolean;
  onEditIsa?: () => void;
}) {
  const locale = useStore(editor, (s) => s.locale);
  const spec = useIsa(MINIBETA);
  // the switch appears once you have a language of your own for the Mini-Beta
  const hasMine = !!loadIsa(MINIBETA);
  const [picked, setPicked] = useState<Lang>(() => {
    try {
      return localStorage.getItem(trialFor(props.puzzle.id) ? KEY(props.puzzle.id + ":lang") : LANG_KEY) === "mine" ? "mine" : "beta";
    } catch {
      return "beta";
    }
  });
  const lang: Lang = props.own ? "mine" : hasMine ? picked : "beta";
  const choose = (l: Lang) => {
    setPicked(l);
    try {
      localStorage.setItem(trialFor(props.puzzle.id) ? KEY(props.puzzle.id + ":lang") : LANG_KEY, l);
    } catch {
      /* ignore */
    }
  };
  const switcher =
    !props.own && hasMine ? (
      <div className="cs-cpu-lang" role="group" aria-label={isaUi(locale, "language")}>
        {(["beta", "mine"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} onClick={() => choose(l)}>
            {l === "beta" ? isaUi(locale, "langBeta") : isaUi(locale, "langMine")}
          </button>
        ))}
      </div>
    ) : null;
  return <LabBody key={lang} {...props} lang={lang} spec={spec} switcher={switcher} />;
}

function LabBody({
  puzzle,
  onSolved,
  next,
  own,
  onEditIsa,
  lang,
  spec,
  switcher,
}: {
  puzzle: PuzzleWithRef & ProgramPuzzle;
  onSolved?: (g: ProgramGrade, stars: number) => void;
  next?: { label: string; go: () => void };
  own?: boolean;
  onEditIsa?: () => void;
  lang: Lang;
  spec: IsaSpec;
  switcher: ReactNode;
}) {
  const locale = useStore(editor, (s) => s.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) =>
    programUi(locale, key, vars);
  const mine = lang === "mine";
  const store = KEY(mine ? `${puzzle.id}:isa` : puzzle.id);
  const trial = trialFor(puzzle.id);
  const [best, setBest] = useState(() => trial ? readRecord(store) : null);
  const [src, setSrc] = useState(() => {
    let saved:string|null=null;
    try{saved=localStorage.getItem(store);}catch{ /* manual editing remains available */ }
    if (trial && !mine) return saved ?? trial.starter;
    return mine?saved??isaUi(locale,"starter"):firstDraft(puzzle.id,locale,saved);
  });
  const [testIdx, setTestIdx] = useState(0);
  const [grade, setGrade] = useState<ProgramGrade | null>(null);
  const [allOps, setAllOps] = useState(false);
  /** Bumped after a failed check: play the failing test to its end so the wrong output shows. */
  const [replay, setReplay] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  /** "Run on your CPU": every test, run on the circuit you built. */
  const [onCpu, setOnCpu] = useState<{ runs: CpuRun[]; playing: boolean } | null>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const typed = useRef(false);
  const cpu = useMemo(() => myCpu(), []);
  const prog = useMemo(() => {
    if (!mine) {
      const p = assemble(src);
      return { words: p.words, lines: p.lines, errors: p.errors.map((e): ShownError => ({ line: e.line, where: u("line", { n: e.line }), message: e.message })) };
    }
    const p = assembleIsa(spec, src);
    return {
      words: p.words,
      lines: p.lines,
      errors: p.errors.map((e): ShownError => ({ line: e.line, where: isaUi(locale, "where", { line: e.line, col: e.col }), message: isaErrorMessage(locale, e) })),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, mine, spec, locale]);
  const hl = useMemo(() => (mine ? highlightIsa(spec) : highlight), [mine, spec]);
  const errorLines = new Set(prog.errors.map((e) => e.line));
  const test = puzzle.tests[testIdx]!;
  const run = useMachine(prog.words, prog.lines, src, test.inputs, locale, `${puzzle.id}|${lang}|${src}|${testIdx}`);
  const featured = useMemo(() => usedOps(puzzle.reference), [puzzle.reference]);
  const shownOps = allOps ? PALETTE.map((p) => p.name) : featured;
  /** Instructions you can add: the Mini-Beta's, or your language's (one per name). */
  const palette = useMemo(() => {
    if (!mine) return PALETTE.filter((p) => shownOps.includes(p.name)).map((p) => ({ name: p.name, template: p.template, plain: opPlain(locale, p.name), formula: opFormula(p.name, locale) }));
    const seen = new Set<string>();
    return spec.ops
      .filter((o) => (seen.has(o.name.toUpperCase()) ? false : (seen.add(o.name.toUpperCase()), true)))
      .map((o) => ({ name: o.name, template: opExample(spec, o), plain: o.note ?? "", formula: opSyntax(o) }));
  }, [mine, spec, shownOps, locale]);
  /** The own-language puzzle only counts once the language really is yours. */
  const notYours = !!own && !isOwnLanguage(spec);
  const overBudget = !!trial && !!grade?.pass && !meetsTarget(grade, puzzle);
  const passed = !!grade?.pass && !notYours && !overBudget;
  const stars = grade && passed ? programStars(grade, puzzle) : 0;

  useEffect(() => {
    try {
      localStorage.setItem(store, src);
    } catch {
      /* ignore */
    }
    setGrade(null);
    setOnCpu(null);
  }, [src, store, spec]);

  const check = (auto = false) => {
    const g: ProgramGrade = prog.errors.length ? { pass: false, size: prog.words.length, steps: 0, results: [] } : gradeWords(prog.words, puzzle);
    setGrade(g);
    if (trial && g.pass) setBest(saveRecord(store, src, g, best, trial.par));
    const ok = g.pass && !notYours && (!trial || meetsTarget(g, puzzle));
    sfx(ok ? "success" : "fail");
    if (ok) onSolved?.(g, programStars(g, puzzle));
    else if (!auto && !g.pass) {
      // show the first failing test on the machine, so the mismatch is right there
      const bad = g.results.findIndex((r) => !r.pass);
      if (bad >= 0) {
        setTestIdx(bad);
        setReplay((n) => n + 1);
      }
    }
  };

  const runOnCpu = () => {
    if (!cpu || prog.errors.length) return sfx("fail");
    const runs = puzzle.tests.map((t, i) => runCpu(cpu.project, prog.words, t.inputs, u("test", { n: i + 1 })));
    setOnCpu({ runs, playing: true });
    sfx("tick");
  };
  useEffect(() => {
    if (replay) run.finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);
  useEffect(() => {
    // the verdict can land below the fold: bring it into view
    void resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [grade]);
  /** A Run that reaches the end grades every test: a passing run is a solved program. */
  const ended = !!run.m && !run.playing && run.m.finished;
  useEffect(() => {
    if (ended && !grade && !prog.errors.length) check(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended]);

  const step = () => {
    if (prog.errors.length) return sfx("fail");
    run.step();
    sfx("tick");
  };
  const play = () => {
    if (prog.errors.length) return sfx("fail");
    run.play();
  };
  /** Add an instruction on its own line at the cursor. */
  const insert = (template: string) => {
    const ta = codeRef.current?.querySelector("textarea");
    // Insert before the terminating HALT unless the player selected a position.
    const tail = mine?-1:src.search(/^[ \t]*HALT\s*\(/im);
    const at = ta && typed.current ? ta.selectionStart : tail>=0?tail:src.length;
    const before = src.slice(0, at);
    const after = src.slice(at);
    const lead = before === "" || before.endsWith("\n") ? "" : "\n";
    setSrc(`${before}${lead}${template}\n${after.startsWith("\n") ? after.slice(1) : after}`);
    const caret = at + lead.length + template.length + 1;
    requestAnimationFrame(() => {
      ta?.focus();
      ta?.setSelectionRange(caret, caret);
    });
  };
  const pcLine = run.m && !run.m.halted ? prog.lines[run.m.pc] : undefined;

  return (
    <div className="cs-cpu-lab">
      {trial && (
        <section data-trial-meter="" aria-label={u("sprints")}>
          <strong>{u("faster")}</strong>
          <div data-trial-cost="">
            <span>{u("costSize")}</span>
            <s>{trial.initial.size}</s>
            <b>{u("target")} ≤ {trial.par.size}</b>
          </div>
          <div data-trial-cost="">
            <span>{u("costSteps")}</span>
            <s>{trial.initial.steps}</s>
            <b>{u("target")} ≤ {trial.par.steps}</b>
          </div>
          {best && (
            <details>
              <summary>{u("record")} · {u("costSteps")} {best.steps} · {u("costSize")} {best.size}</summary>
              <pre>{best.src}</pre>
            </details>
          )}
        </section>
      )}
      <section className="cs-cpu-code" ref={codeRef}>
        <div className="cs-cpu-code-head">
          <b>{u("code")}</b>
          {switcher}
          <span className="mono">
            {u("costSize")} {prog.words.length}
          </span>
        </div>
        {mine && (
          <div className="cs-cpu-own">
            <span>{isOwnLanguage(spec) ? isaUi(locale, "ownStrip", { name: spec.name }) : isaUi(locale, "ownStripStock")}</span>
            {onEditIsa && (
              <button type="button" className="cs-cpu-link" onClick={onEditIsa}>
                {isaUi(locale, "editIsa")}
              </button>
            )}
          </div>
        )}
        <div className="bl cs-cpu-editor" onFocus={() => (typed.current = true)}>
          <Editor label={u("code")} value={src} onChange={setSrc} errorLines={errorLines} pcLine={pcLine} hl={hl} />
        </div>
        {!mine&&<FirstPrograms id={puzzle.id} locale={locale} source={src} change={setSrc} empty={!prog.words.length&&!prog.errors.length}/>}
        {prog.errors.length > 0 && (
          <div className="cs-cpu-errors" role="alert">
            {prog.errors.slice(0, 4).map((e, i) => (
              <div key={i}>
                <b>{e.where}</b> {e.message}
              </div>
            ))}
          </div>
        )}
        <div className="cs-cpu-palette">
          <div className="cs-cpu-palette-head">
            <b>{mine ? spec.name : allOps ? u("paletteAll") : u("palette")}</b>
            <span>{u("paletteHint")}</span>
            {!mine && (
              <button type="button" className="cs-cpu-link" onClick={() => setAllOps(!allOps)} aria-expanded={allOps}>
                {allOps ? u("paletteFewer") : u("paletteAll")}
              </button>
            )}
          </div>
          <div className="cs-cpu-ops">
            {palette.map((p) => (
              <button key={p.name} type="button" className="cs-cpu-op" onClick={() => insert(p.template)} title={`${p.template}  ·  ${p.formula}`}>
                <code>{p.name}</code>
                <span>{p.plain}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cs-cpu-side">
        <div className="cs-cpu-controls">
          <div className="cs-cpu-transport" role="group" aria-label={u("machine")}>
            <button type="button" className="cs-cpu-btn" disabled={!prog.words.length} onClick={step}>
              <I.step size={16} /> {u("step")}
            </button>
            <button type="button" className="cs-cpu-btn" data-variant={passed ? undefined : "primary"} onClick={play} disabled={!prog.words.length} aria-pressed={run.playing} title={u("autoChecked")}>
              {run.playing ? <I.pause size={16} /> : <I.play size={16} />} {run.playing ? u("pause") : u("run")}
            </button>
            <button type="button" className="cs-cpu-btn" data-variant="ghost" onClick={run.reset} disabled={!run.m}>
              <I.reset size={16} /> {u("reset")}
            </button>
          </div>
          <button type="button" className="cs-cpu-btn" disabled={!prog.words.length} onClick={() => check()}>
            <I.check size={16} /> {u("check")}
          </button>
        </div>

        <FrontPanel
          m={run.m}
          last={run.last}
          inputs={test.inputs}
          expect={test.expect}
          memory={usesMemory(src) || usesMemory(puzzle.reference)}
          idle={u("idle")}
          tests={
            <div className="cs-cpu-tests" role="tablist" aria-label={u("puzzles")}>
              {puzzle.tests.map((t, i) => {
                const r = grade?.results[i];
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    className="cs-cpu-test"
                    aria-selected={i === testIdx}
                    data-result={r ? (r.pass ? "pass" : "fail") : undefined}
                    onClick={() => setTestIdx(i)}
                  >
                    <b>{u("test", { n: i + 1 })}</b>
                    <span className="mono">
                      {t.inputs.join(" ")} → {t.expect.join(" ") || "∅"}
                    </span>
                  </button>
                );
              })}
            </div>
          }
        />

        {grade && (
          <div className="cs-cpu-result" data-pass={passed || undefined} data-almost={(grade.pass && notYours) || overBudget || undefined} role="status" ref={resultRef}>
            <div className="cs-cpu-result-head">
              <b>
                {grade.pass && notYours
                  ? isaUi(locale, "needOwnTitle")
                  : grade.pass
                    ? trial ? u(overBudget ? "overBudget" : "trialWon") : u("works")
                    : grade.results.length
                      ? u("failsTests", { n: grade.results.filter((r) => !r.pass).length, total: grade.results.length })
                      : prog.errors[0]
                        ? `${prog.errors[0].where} · ${prog.errors[0].message}`
                        : ""}
              </b>
            </div>
            {grade.pass && notYours ? (
              <>
                <p className="cs-cpu-result-note">{isaUi(locale, "needOwn")}</p>
                {onEditIsa && (
                  <button type="button" className="cs-cpu-btn" data-variant="primary" onClick={onEditIsa}>
                    {isaUi(locale, "editIsa")} <I.arrowRight size={16} />
                  </button>
                )}
              </>
            ) : grade.pass ? (
              <>
                <div className="cs-cpu-costs">
                  <div data-par={grade.size <= puzzle.par.size || undefined}>
                    <small>{u("costSize")}</small>
                    <b>{grade.size}</b>
                    <span>{trial ? u("target") + " ≤ " + puzzle.par.size : u("costPar", { n: puzzle.par.size })}</span>
                  </div>
                  <div data-par={grade.steps <= puzzle.par.steps || undefined}>
                    <small>{u("costSteps")}</small>
                    <b>{grade.steps}</b>
                    <span>{trial ? u("target") + " ≤ " + puzzle.par.steps : u("costPar", { n: puzzle.par.steps })}</span>
                  </div>
                </div>
                {own && <p className="cs-cpu-result-note">{isaUi(locale, "ownPassed", { name: spec.name })}</p>}
                {!trial && stars < 3 && <p className="cs-cpu-result-note">{u("starsRule", { n: puzzle.par.size })}</p>}
                {next && passed && (
                  <button type="button" className="cs-cpu-btn" data-variant="primary" onClick={next.go}>
                    {next.label} <I.arrowRight size={16} />
                  </button>
                )}
              </>
            ) : (
              grade.results.length > 0 && (
                <p className="cs-cpu-result-note">
                  {programWhy(locale, grade.results[testIdx]?.why ?? grade.results.find((r) => !r.pass)?.why)}
                </p>
              )
            )}
          </div>
        )}

        {cpu && (
          <button type="button" className="cs-cpu-btn" onClick={runOnCpu} disabled={!prog.words.length || prog.errors.length > 0} title={u("runMineHint")}>
            <I.chip size={16} /> {u("runMine")}
          </button>
        )}
        {onCpu && cpu && (
          <OnYourCpu
            runs={onCpu.runs}
            test={testIdx}
            gates={cpu.gates}
            expect={puzzle.tests.map((t) => t.expect)}
            playing={onCpu.playing}
            onPlayed={() => {
              setOnCpu({ ...onCpu, playing: false });
              // your own CPU getting every test right is a solve too
              const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
              if (!grade && onCpu.runs.every((r, i) => r.pass && same(r.got, puzzle.tests[i]!.expect))) check(true);
            }}
            onPick={(i) => (setTestIdx(i), setOnCpu({ ...onCpu, playing: true }))}
          />
        )}
      </section>
    </div>
  );
}


/** Your program, on the computer you built from NAND gates: the run plays back, then every test's verdict. */
function OnYourCpu({
  runs,
  test,
  gates,
  expect,
  playing,
  onPlayed,
  onPick,
}: {
  runs: CpuRun[];
  test: number;
  gates: number;
  expect: number[][];
  playing: boolean;
  onPlayed: () => void;
  onPick: (i: number) => void;
}) {
  const locale = useStore(editor, (s) => s.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) =>
    programUi(locale, key, vars);
  const run = runs[test] ?? runs[0]!;
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
  return (
    <div className="bl-panel cpu-lab">
      <div className="bl-panel-head">
        <span>{u("onCpu")}</span>
        <span className="mono">{u("gatesFromNand", { n: gates })}</span>
      </div>
      {playing ? (
        <CpuTicker
          key={test}
          run={run}
          ms={Math.min(2400, 300 + run.cycles.length * 45)}
          onDone={onPlayed}
          label={u("onYourMiniBeta", { n: test + 1 })}
        />
      ) : (
        <p className="cpu-lab-lead">{u("onCpuLead")}</p>
      )}
      <div className="cpu-lab-tests">
        {runs.map((r, i) => {
          const right = same(r.got, expect[i] ?? []);
          return (
            <button
              key={i}
              className={`cpu-lab-test${i === test ? " on" : ""}${r.pass && right ? " ok" : " bad"}`}
              onClick={() => onPick(i)}
            >
              <b>{u("test", { n: i + 1 })}</b>
              <span className="mono">
                {u("wrote", { list: r.got.join(" ") || u("nothing") })}
                {right ? " ✓" : ` (${u("wantList", { list: (expect[i] ?? []).join(" ") || u("nothing") })})`}
              </span>
            </button>
          );
        })}
      </div>
      {!playing && run.failure && (
        <p className="cpu-fail">
          {u("disagree")} {run.failure.message}
          {run.failure.cause ? ` ${run.failure.cause}` : ""}
        </p>
      )}
      {!playing && run.pass && !same(run.got, expect[test] ?? []) && (
        <p className="cpu-lab-note">
          {u("programNeedsFix")}
        </p>
      )}
    </div>
  );
}
