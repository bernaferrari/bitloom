import { useEffect, useMemo, useRef, useState } from "react";
import { Editor } from "../beta/BetaLab";
import "../beta/beta.css";
import { assemble } from "./asm";
import { OP_BY_NAME } from "./isa";
import { gradeProgram, programStars, type ProgramGrade, type ProgramPuzzle } from "./grade";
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
import { Stars } from "../ui/game/Stars";
import type { PuzzleWithRef } from "./puzzles";
import { I } from "../ui/icons";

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

export function MiniBetaLab({
  puzzle,
  onSolved,
  next,
}: {
  puzzle: PuzzleWithRef & ProgramPuzzle;
  onSolved?: (g: ProgramGrade, stars: number) => void;
  /** Where to go after a pass; becomes the one primary button. */
  next?: { label: string; go: () => void };
}) {
  const locale = useStore(editor, (s) => s.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) =>
    programUi(locale, key, vars);
  const [src, setSrc] = useState(() => localStorage.getItem(KEY(puzzle.id)) ?? u("starter"));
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
  const prog = useMemo(() => assemble(src), [src]);
  const errorLines = new Set(prog.errors.map((e) => e.line));
  const test = puzzle.tests[testIdx]!;
  const run = useMachine(prog.words, prog.lines, src, test.inputs, locale, `${puzzle.id}|${src}|${testIdx}`);
  const featured = useMemo(() => usedOps(puzzle.reference), [puzzle.reference]);
  const shownOps = allOps ? PALETTE.map((p) => p.name) : featured;
  const stars = grade ? programStars(grade, puzzle) : 0;

  useEffect(() => {
    try {
      localStorage.setItem(KEY(puzzle.id), src);
    } catch {
      /* ignore */
    }
    setGrade(null);
    setOnCpu(null);
  }, [src, puzzle.id]);

  const runOnCpu = () => {
    if (!cpu || prog.errors.length) return sfx("fail");
    const runs = puzzle.tests.map((t, i) =>
      runCpu(cpu.project, prog.words, t.inputs, u("test", { n: i + 1 })),
    );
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

  const step = () => {
    if (prog.errors.length) return sfx("fail");
    run.step();
    sfx("tick");
  };
  const play = () => {
    if (prog.errors.length) return sfx("fail");
    run.play();
  };
  const check = () => {
    const g = gradeProgram(src, puzzle);
    setGrade(g);
    const st = programStars(g, puzzle);
    sfx(g.pass ? "success" : "fail");
    if (g.pass) onSolved?.(g, st);
    else {
      // show the first failing test on the machine, so the mismatch is right there
      const bad = g.results.findIndex((r) => !r.pass);
      if (bad >= 0) {
        setTestIdx(bad);
        setReplay((n) => n + 1);
      }
    }
  };
  /** Add an instruction on its own line at the cursor. */
  const insert = (template: string) => {
    const ta = codeRef.current?.querySelector("textarea");
    // until you've clicked into the code, new lines go at the end, after the comments
    const at = ta && typed.current ? ta.selectionStart : src.length;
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
  const passed = !!grade?.pass;

  return (
    <div className="cs-cpu-lab">
      <section className="cs-cpu-code" ref={codeRef}>
        <div className="cs-cpu-code-head">
          <b>{u("code")}</b>
          <span className="mono">
            {u("costSize")} {prog.words.length}
          </span>
        </div>
        <div className="bl cs-cpu-editor" onFocus={() => (typed.current = true)}>
          <Editor value={src} onChange={setSrc} errorLines={errorLines} pcLine={pcLine} hl={highlight} />
        </div>
        {prog.errors.length > 0 && (
          <div className="cs-cpu-errors" role="alert">
            {prog.errors.slice(0, 4).map((e, i) => (
              <div key={i}>
                <b>{u("line", { n: e.line })}</b> {e.message}
              </div>
            ))}
          </div>
        )}
        <div className="cs-cpu-palette">
          <div className="cs-cpu-palette-head">
            <b>{allOps ? u("paletteAll") : u("palette")}</b>
            <span>{u("paletteHint")}</span>
            <button type="button" className="cs-cpu-link" onClick={() => setAllOps(!allOps)} aria-expanded={allOps}>
              {allOps ? u("paletteFewer") : u("paletteAll")}
            </button>
          </div>
          <div className="cs-cpu-ops">
            {PALETTE.filter((p) => shownOps.includes(p.name)).map((p) => (
              <button
                key={p.name}
                type="button"
                className="cs-cpu-op"
                onClick={() => insert(p.template)}
                title={`${p.template}  ·  ${opFormula(p.name, locale)}`}
              >
                <code>{p.name}</code>
                <span>{opPlain(locale, p.name)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cs-cpu-side">
        <div className="cs-cpu-controls">
          <div className="cs-cpu-transport" role="group" aria-label={u("machine")}>
            <button type="button" className="cs-cpu-btn" onClick={step}>
              <I.step size={16} /> {u("step")}
            </button>
            <button type="button" className="cs-cpu-btn" onClick={play} aria-pressed={run.playing}>
              {run.playing ? <I.pause size={16} /> : <I.play size={16} />} {run.playing ? u("pause") : u("run")}
            </button>
            <button type="button" className="cs-cpu-btn" data-variant="ghost" onClick={run.reset} disabled={!run.m}>
              <I.reset size={16} /> {u("reset")}
            </button>
          </div>
          <button
            type="button"
            className="cs-cpu-btn"
            data-variant={passed && next ? undefined : "primary"}
            onClick={check}
          >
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
          <div className="cs-cpu-result" data-pass={grade.pass || undefined} role="status" ref={resultRef}>
            <div className="cs-cpu-result-head">
              <b>
                {grade.pass
                  ? u("works")
                  : grade.results.length
                    ? u("failsTests", { n: grade.results.filter((r) => !r.pass).length, total: grade.results.length })
                    : prog.errors[0]
                      ? `${u("line", { n: prog.errors[0].line })} · ${prog.errors[0].message}`
                      : ""}
              </b>
              {grade.pass && <Stars n={stars} className="cs-cpu-stars" size={20} label={`${stars}/3`} />}
            </div>
            {grade.pass ? (
              <>
                <div className="cs-cpu-costs">
                  <div data-par={grade.size <= puzzle.par.size || undefined}>
                    <small>{u("costSize")}</small>
                    <b>{grade.size}</b>
                    <span>{u("costPar", { n: puzzle.par.size })}</span>
                  </div>
                  <div data-par={grade.steps <= puzzle.par.steps || undefined}>
                    <small>{u("costSteps")}</small>
                    <b>{grade.steps}</b>
                    <span>{u("costPar", { n: puzzle.par.steps })}</span>
                  </div>
                </div>
                {stars < 3 && <p className="cs-cpu-result-note">{u("starsRule", { n: puzzle.par.size })}</p>}
                {next && (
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
          <button
            type="button"
            className="cs-cpu-btn"
            onClick={runOnCpu}
            disabled={prog.errors.length > 0}
            title={u("runMineHint")}
          >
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
            onPlayed={() => setOnCpu({ ...onCpu, playing: false })}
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
