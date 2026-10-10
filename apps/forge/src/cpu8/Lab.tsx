import { useEffect, useMemo, useState } from "react";
import { Editor } from "../beta/BetaLab";
import "../beta/beta.css";
import { assemble } from "./asm";
import { OP_BY_NAME, disassemble } from "./isa";
import { MiniBeta } from "./sim";
import { gradeProgram, programStars, type ProgramGrade, type ProgramPuzzle } from "./grade";
export type { ProgramGrade, ProgramPuzzle } from "./grade";
import { sfx } from "../ui/sound";

const MACROS = new Set(["LDI", "MOVE", "BR", "IN", "OUT", "HALT"]);

function highlight(src: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return src
    .split("\n")
    .map((line) => {
      const m = line.match(/(\/\/|\|)/);
      const code = m ? line.slice(0, m.index) : line;
      const comment = m ? `<span class="bc-c">${esc(line.slice(m.index))}</span>` : "";
      const body = esc(code).replace(/([A-Za-z_][A-Za-z0-9_]*)(\s*:)?|(0x[0-9a-fA-F]+|\b\d+\b)/g, (all, id: string | undefined, colon: string | undefined, num: string | undefined) => {
        if (num) return `<span class="bc-n">${num}</span>`;
        if (!id) return all;
        if (colon) return `<span class="bc-l">${id}</span>${colon}`;
        const up = id.toUpperCase();
        if (OP_BY_NAME.has(up)) return `<span class="bc-i">${id}</span>`;
        if (MACROS.has(up)) return `<span class="bc-m">${id}</span>`;
        if (/^R[0-3]$/i.test(id)) return `<span class="bc-r">${id}</span>`;
        return id;
      });
      return body + comment;
    })
    .join("\n");
}

const KEY = (id: string) => `forge:cpu8:${id}`;

export function MiniBetaLab({ puzzle, onSolved }: { puzzle: ProgramPuzzle; onSolved?: (g: ProgramGrade, stars: number) => void }) {
  const [src, setSrc] = useState(() => localStorage.getItem(KEY(puzzle.id)) ?? puzzle.starter);
  const [testIdx, setTestIdx] = useState(0);
  const [m, setM] = useState<MiniBeta | null>(null);
  const [, bump] = useState(0);
  const [grade, setGrade] = useState<ProgramGrade | null>(null);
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
  }, [src, puzzle.id]);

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
  const stars = grade ? programStars(grade, puzzle) : 0;

  return (
    <div className="bl mb-lab">
      <div className="bl-left">
        <Editor value={src} onChange={setSrc} errorLines={errorLines} pcLine={pcLine} hl={highlight} />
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
        </div>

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
          {m && !m.halted && <div className="mb-next mono">next: {disassemble(prog.words[m.pc] ?? 0)}</div>}
        </div>

        <div className="bl-panel">
          <div className="bl-panel-head">
            <span>Test {testIdx + 1}</span>
            <span className="mb-tests">
              {puzzle.tests.map((_, i) => (
                <button key={i} className={`mb-tdot${i === testIdx ? " on" : ""}${grade ? (grade.results[i]?.pass ? " ok" : " bad") : ""}`} onClick={() => (setTestIdx(i), setM(null))} aria-label={`Test ${i + 1}`} />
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
              <i key={i} className={m && m.outputs[i] !== undefined ? (m.outputs[i] === v ? "ok" : "bad") : ""}>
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
            <div className="bl-verdict">
              {grade.pass ? `Solved ${"★".repeat(stars)}${"☆".repeat(3 - stars)}` : `${grade.results.filter((r) => !r.pass).length} of ${grade.results.length} tests fail`}
            </div>
            <div className="bl-score">
              <b>{grade.size}</b> instructions (par {puzzle.par.size}) · <b>{grade.steps}</b> steps (par {puzzle.par.steps})
            </div>
            {!grade.pass && <div className="mb-why">{grade.results.find((r) => !r.pass)?.why}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
