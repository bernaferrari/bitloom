import { useEffect, useMemo, useState } from "react";
import { Editor } from "../beta/BetaLab";
import "../beta/beta.css";
import { assemble } from "./asm";
import { OP_BY_NAME, disassemble } from "./isa";
import { MiniBeta } from "./sim";
import { gradeProgram, programStars, type ProgramGrade, type ProgramPuzzle } from "./grade";
export type { ProgramGrade, ProgramPuzzle } from "./grade";
import { sfx } from "../ui/sound";
import { getProgress } from "../state/storage";
import type { Project } from "../model/types";
import { runCpu, type CpuRun } from "./harness";
import { CpuTicker } from "./CpuView";
import { useT } from "../ui/useT";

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
}: {
  puzzle: ProgramPuzzle;
  onSolved?: (g: ProgramGrade, stars: number) => void;
}) {
  const t = useT();
  const [src, setSrc] = useState(() => localStorage.getItem(KEY(puzzle.id)) ?? puzzle.starter);
  const [testIdx, setTestIdx] = useState(0);
  const [m, setM] = useState<MiniBeta | null>(null);
  const [, bump] = useState(0);
  const [grade, setGrade] = useState<ProgramGrade | null>(null);
  /** "Run on your CPU": every test, run on the circuit you built. */
  const [onCpu, setOnCpu] = useState<{ runs: CpuRun[]; playing: boolean } | null>(null);
  const cpu = useMemo(() => myCpu(), []);
  const prog = useMemo(() => assemble(src), [src]);
  const errorLines = new Set(prog.errors.map((e) => e.line));
  const test = puzzle.tests[testIdx]!;

  useEffect(() => {
    try {
      localStorage.setItem(KEY(puzzle.id), src);
    } catch {
      /* ignore */
    }
    setM(null);
    setGrade(null);
    setOnCpu(null);
  }, [src, puzzle.id]);
  const runOnCpu = () => {
    if (!cpu || prog.errors.length) return sfx("fail");
    const runs = puzzle.tests.map((t, i) =>
      runCpu(cpu.project, prog.words, t.inputs, `Test ${i + 1}`),
    );
    setOnCpu({ runs, playing: true });
    sfx("tick");
  };

  const machine = () => {
    if (m) return m;
    const fresh = new MiniBeta(prog.words, test.inputs);
    setM(fresh);
    return fresh;
  };
  const step = () => {
    if (prog.errors.length) return sfx("fail");
    const mm = machine();
    mm.step();
    bump((n) => n + 1);
    sfx("tick");
  };
  const check = () => {
    const g = gradeProgram(src, puzzle);
    setGrade(g);
    const st = programStars(g, puzzle);
    sfx(g.pass ? "success" : "fail");
    if (g.pass) onSolved?.(g, st);
  };
  const pcLine = m && !m.halted ? prog.lines[m.pc] : undefined;

  return (
    <div className="bl ">
      <div className="bl-left">
        <Editor
          value={src}
          onChange={setSrc}
          errorLines={errorLines}
          pcLine={pcLine}
          hl={highlight}
        />
        {prog.errors.length > 0 && (
          <div className="bl-errors">
            {prog.errors.slice(0, 4).map((e, i) => (
              <div key={i}>
                <b>line {e.line}</b> {e.message}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bl-right">
        <div className="mb-buttons">
          <button className="btn sm" onClick={step} disabled={!!m?.halted}>
            Step
          </button>
          <button
            className="btn sm"
            onClick={() => {
              if (prog.errors.length) return sfx("fail");
              machine().run();
              bump((n) => n + 1);
            }}
          >
            Run
          </button>
          <button className="btn sm ghost" onClick={() => setM(null)}>
            Reset
          </button>
          <button className="btn sm primary" onClick={check}>
            Check all tests
          </button>
          {cpu ? (
            <button
              className="btn sm cpu-mine"
              onClick={runOnCpu}
              disabled={prog.errors.length > 0}
              title="Run this program on the Mini-Beta you built in Your own CPU"
            >
              ▶ Run on your CPU
            </button>
          ) : (
            <button
              className="btn sm ghost cpu-mine locked"
              disabled
              title="Build the Mini-Beta in the Your own CPU chapter, then run your programs on it"
            >
              🔒 Run on your CPU
            </button>
          )}
        </div>

        {onCpu && cpu && (
          <OnYourCpu
            runs={onCpu.runs}
            test={testIdx}
            gates={cpu.gates}
            expect={puzzle.tests.map((t) => t.expect)}
            playing={onCpu.playing}
            onPlayed={() => setOnCpu({ ...onCpu, playing: false })}
            onPick={(i) => (setTestIdx(i), setM(null), setOnCpu({ ...onCpu, playing: true }))}
          />
        )}

        <div className="bl-panel">
          <div className="bl-panel-head">
            <span>Machine</span>
            <span className="mono">
              PC {m?.pc ?? 0} · {m ? (m.halted ? "halted" : `${m.steps} steps`) : "ready"}
            </span>
          </div>
          <div className="bl-regs mb-regs">
            {[0, 1, 2, 3].map((r) => (
              <div key={r} className={`bl-reg${r === 3 ? " zero" : ""}`}>
                <span>R{r}</span>
                <b>{r === 3 ? 0 : (m?.regs[r] ?? 0)}</b>
              </div>
            ))}
          </div>
          {m && !m.halted && (
            <div className="mb-next mono">next: {disassemble(prog.words[m.pc] ?? 0)}</div>
          )}
        </div>

        <div className="bl-panel">
          <div className="bl-panel-head">
            <span>Test {testIdx + 1}</span>
            <span className="mb-tests">
              {puzzle.tests.map((_, i) => (
                <button
                  key={i}
                  className={`mb-tdot${i === testIdx ? " on" : ""}${grade ? (grade.results[i]?.pass ? " ok" : " bad") : ""}`}
                  onClick={() => (setTestIdx(i), setM(null))}
                  aria-label={`Test ${i + 1}`}
                />
              ))}
            </span>
          </div>
          <div className="mb-tape">
            <span>in</span>
            {test.inputs.map((v, i) => (
              <i key={i} className={m && i < test.inputs.length - m.inputs.length ? "used" : ""}>
                {v}
              </i>
            ))}
          </div>
          <div className="mb-tape">
            <span>want</span>
            {test.expect.map((v, i) => (
              <i
                key={i}
                className={
                  m && m.outputs[i] !== undefined ? (m.outputs[i] === v ? "ok" : "bad") : ""
                }
              >
                {v}
              </i>
            ))}
          </div>
          <div className="mb-tape">
            <span>got</span>
            {(m?.outputs ?? []).map((v, i) => (
              <i key={i}>{v}</i>
            ))}
          </div>
        </div>

        {grade && (
          <div className={`bl-result ${grade.pass ? "pass" : "fail"}`}>
            <div className="bl-verdict" role="status">
              {grade.pass
                ? t("program.correct")
                : t("program.checksNeedWork", {
                    n: grade.results.filter((r) => !r.pass).length,
                    total: grade.results.length,
                  })}
            </div>
            <details className="cs-program-details">
              <summary>{t("program.details")}</summary>
              <div className="bl-score">
                {t("program.measurements", { instructions: grade.size, steps: grade.steps })}
              </div>
            </details>
            {!grade.pass && <div className="mb-why">{grade.results.find((r) => !r.pass)?.why}</div>}
          </div>
        )}
      </div>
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
  const run = runs[test] ?? runs[0]!;
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
  return (
    <div className="bl-panel cpu-lab">
      <div className="bl-panel-head">
        <span>On the CPU you built</span>
        <span className="mono">{gates} gates · from NAND up</span>
      </div>
      {playing ? (
        <CpuTicker
          key={test}
          run={run}
          ms={Math.min(2400, 300 + run.cycles.length * 45)}
          onDone={onPlayed}
          label={`Test ${test + 1} on your Mini-Beta`}
        />
      ) : (
        <p className="cpu-lab-lead">Your program, on the computer you built from NAND gates.</p>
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
              <b>Test {i + 1}</b>
              <span className="mono">
                wrote {r.got.join(" ") || "nothing"}
                {right ? " ✓" : ` (want ${(expect[i] ?? []).join(" ") || "nothing"})`}
              </span>
            </button>
          );
        })}
      </div>
      {!playing && run.failure && (
        <p className="cpu-fail">
          Your CPU and the reference disagree. {run.failure.message}
          {run.failure.cause ? ` ${run.failure.cause}` : ""}
        </p>
      )}
      {!playing && run.pass && !same(run.got, expect[test] ?? []) && (
        <p className="cpu-lab-note">
          Your CPU ran it exactly like the reference Mini-Beta, so it's the program that needs
          fixing, not the hardware.
        </p>
      )}
    </div>
  );
}
