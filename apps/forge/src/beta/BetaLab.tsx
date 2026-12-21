import { useEffect, useMemo, useRef, useState } from "react";
import { assemble } from "./asm";
import { OP_BY_NAME, disassemble, regName } from "./isa";
import { Beta } from "./sim";
import { grade, setupTest, stars, type Grade, type Puzzle } from "./lab";
import { Goal, T, useSolveWhen, useTx, type WidgetProps } from "../course/kit";
import { sfx } from "../ui/sound";
import { I } from "../ui/icons";
import "./beta.css";

const KEY = (id: string) => `forge:beta:${id}`;
const MACRO_NAMES = new Set([
  "BR",
  "BT",
  "BF",
  "CALL",
  "RTN",
  "MOVE",
  "CMOVE",
  "PUSH",
  "POP",
  "ALLOCATE",
  "DEALLOCATE",
  "HALT",
  "NOP",
  "LONG",
  "WORD",
  "STORAGE",
]);

/** Syntax highlighting for UASM-style Beta assembly. */
function highlight(src: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return src
    .split("\n")
    .map((line) => {
      const m = line.match(/(\/\/|\|)/);
      const code = m ? line.slice(0, m.index) : line;
      const comment = m ? `<span class="bc-c">${esc(line.slice(m.index))}</span>` : "";
      const body = esc(code).replace(
        /([A-Za-z_.$][A-Za-z0-9_.$]*)(\s*:)?|(0x[0-9a-fA-F]+|\b\d+\b)/g,
        (all, id: string | undefined, colon: string | undefined, num: string | undefined) => {
          if (num) return `<span class="bc-n">${num}</span>`;
          if (!id) return all;
          if (colon) return `<span class="bc-l">${id}</span>${colon}`;
          const up = id.toUpperCase();
          if (OP_BY_NAME.has(up)) return `<span class="bc-i">${id}</span>`;
          if (MACRO_NAMES.has(up)) return `<span class="bc-m">${id}</span>`;
          if (/^R([0-9]|[12][0-9]|3[01])$/i.test(id) || ["SP", "BP", "LP", "XP"].includes(up))
            return `<span class="bc-r">${id}</span>`;
          return id;
        },
      );
      return body + comment;
    })
    .join("\n");
}

/** Code editor with a line gutter (errors, the line being executed). Shared by the Beta and Mini-Beta labs. */
export function Editor({
  label = "Assembly",
  value,
  onChange,
  errorLines,
  pcLine,
  hl = highlight,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  errorLines: Set<number>;
  pcLine?: number;
  hl?: (src: string) => string;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const lines = value.split("\n").length;
  const sync = () => {
    if (!ta.current) return;
    if (pre.current) {
      pre.current.scrollTop = ta.current.scrollTop;
      pre.current.scrollLeft = ta.current.scrollLeft;
    }
    if (gutter.current) gutter.current.scrollTop = ta.current.scrollTop;
  };
  return (
    <div className="bl-editor">
      <div className="bl-gutter" ref={gutter}>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={`${errorLines.has(i + 1) ? "err" : ""}${pcLine === i + 1 ? " pc" : ""}`}
          >
            {pcLine === i + 1 ? "▶" : i + 1}
          </div>
        ))}
      </div>
      <div className="bl-code">
        <pre ref={pre} aria-hidden dangerouslySetInnerHTML={{ __html: hl(value) + "\n" }} />
        <textarea
          aria-label={label}
          ref={ta}
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
          onScroll={sync}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Tab") {
              e.preventDefault();
              const el = e.currentTarget;
              const s = el.selectionStart;
              onChange(value.slice(0, s) + "  " + value.slice(el.selectionEnd));
              requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2));
            }
          }}
        />
      </div>
    </div>
  );
}

export function BetaLab({ puzzle, onSolve, solved }: WidgetProps & { puzzle: Puzzle }) {
  const t = useTx();
  const [src, setSrc] = useState(() => localStorage.getItem(KEY(puzzle.id)) ?? puzzle.starter);
  useEffect(() => {
    try {
      localStorage.setItem(KEY(puzzle.id), src);
    } catch {
      /* ignore */
    }
  }, [src, puzzle.id]);
  const program = useMemo(() => assemble(src), [src]);
  const errorLines = useMemo(() => new Set(program.errors.map((e) => e.line)), [program]);
  const cpu = useRef(new Beta());
  const [, force] = useState(0);
  const [testIdx, setTestIdx] = useState(0);
  const [stepping, setStepping] = useState(false);
  const [result, setResult] = useState<Grade | null>(null);
  const [changed, setChanged] = useState<number | undefined>();
  const best = Number(localStorage.getItem(KEY(puzzle.id) + ":stars") ?? 0);
  useSolveWhen(!!result?.pass, onSolve, solved);

  const prepare = () => {
    const b = cpu.current;
    b.load(program);
    setupTest(b, puzzle.tests[testIdx] ?? { expect: {} }, puzzle);
    setStepping(true);
    setChanged(undefined);
    force((x) => x + 1);
  };
  const step = () => {
    if (!stepping) prepare();
    const b = cpu.current;
    b.step();
    setChanged(b.last?.wroteReg);
    force((x) => x + 1);
  };
  const runAll = () => {
    if (!stepping) prepare();
    cpu.current.run(200000);
    force((x) => x + 1);
  };
  const test = () => {
    const g = grade(src, puzzle);
    setResult(g);
    setStepping(false);
    if (g.pass) {
      const s = stars(g, puzzle);
      if (s > best) localStorage.setItem(KEY(puzzle.id) + ":stars", String(s));
      sfx("success");
    } else sfx("fail");
  };
  useEffect(() => {
    setResult(null);
    setStepping(false);
  }, [src]);

  const b = cpu.current;
  const pcLine =
    stepping && !b.halted
      ? program.lines.get(b.pc)
      : stepping && b.last
        ? program.lines.get(b.last.pc)
        : undefined;
  const s = result ? stars(result, puzzle) : 0;
  const sp = b.regs[29]!;
  const base = puzzle.stackBase ?? 0x1000;

  return (
    <div className="forge-w">
      <Goal
        text={puzzle.goal}
        done={solved}
        sub={`${t(T("Par", "Meta", "Objectif"))}: ${puzzle.par.size} ${t(T("instructions", "instruções", "instructions"))} · ${puzzle.par.cycles} ${t(T("cycles", "ciclos", "cycles"))}${best ? ` · ${"★".repeat(best)}` : ""}`}
      />
      <div className="bl">
        <div className="bl-left">
          <Editor value={src} onChange={setSrc} errorLines={errorLines} pcLine={pcLine} />
          {program.errors.length > 0 && (
            <div className="bl-errors">
              {program.errors.slice(0, 4).map((e, i) => (
                <div key={i}>
                  <b>
                    {t(T("Line", "Linha", "Ligne"))} {e.line}
                  </b>{" "}
                  {e.message}
                </div>
              ))}
            </div>
          )}
          <div className="w-row">
            <button className="btn primary" onClick={test} disabled={program.errors.length > 0}>
              <I.check size={15} /> {t(T("Run tests", "Rodar testes", "Lancer les tests"))}
            </button>
            <button
              className="btn"
              onClick={step}
              disabled={program.errors.length > 0}
              title={t(T("Step one instruction", "Executar uma instrução", "Exécuter une instruction"))}
            >
              <I.step size={15} /> {t(T("Step", "Passo", "Pas"))}
            </button>
            <button className="btn" onClick={runAll} disabled={program.errors.length > 0}>
              <I.play size={15} /> {t(T("Run", "Rodar", "Lancer"))}
            </button>
            <button
              className="btn ghost"
              onClick={prepare}
              disabled={program.errors.length > 0}
              aria-label={t(T("Restart", "Recomeçar", "Recommencer"))}
              title={t(T("Restart", "Recomeçar", "Recommencer"))}
            >
              <I.reset size={15} />
            </button>
            {puzzle.tests.length > 1 && (
              <select
                className="bl-select"
                value={testIdx}
                onChange={(e) => setTestIdx(Number(e.target.value))}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {puzzle.tests.map((_, i) => (
                  <option key={i} value={i}>
                    {t(T("Test", "Teste", "Test"))} {i + 1}
                  </option>
                ))}
              </select>
            )}
            <button
              className="btn ghost sm"
              onClick={() => {
                if (
                  confirm(
                    t(
                      T(
                        "Restore the starting code?",
                        "Restaurar o código inicial?",
                        "Restaurer le code de départ ?",
                      ),
                    ),
                  )
                )
                  setSrc(puzzle.starter);
              }}
            >
              {t(T("Reset code", "Restaurar", "Réinitialiser"))}
            </button>
          </div>
          {result && (
            <div className={`bl-result ${result.pass ? "pass" : "fail"}`}>
              <div className="bl-verdict">
                {result.pass
                  ? "✓ " +
                    t(T("All tests pass!", "Todos os testes passaram!", "Tous les tests passent !"))
                  : result.forbidden
                    ? `✕ ${t(T("Not allowed here:", "Não permitido aqui:", "Interdit ici :"))} ${result.forbidden}`
                    : "✕ " +
                      t(T("Some tests fail", "Alguns testes falharam", "Certains tests échouent"))}
                {result.pass && (
                  <span className="bl-stars">{"★".repeat(s) + "☆".repeat(3 - s)}</span>
                )}
              </div>
              <div className="bl-score">
                <span>
                  <b>{result.size}</b> {t(T("instructions", "instruções", "instructions"))}{" "}
                  {result.size <= puzzle.par.size ? "✓" : `(par ${puzzle.par.size})`}
                </span>
                <span>
                  <b>{result.cycles}</b>{" "}
                  {t(T("cycles avg", "ciclos em média", "cycles en moyenne"))}{" "}
                  {result.cycles <= puzzle.par.cycles ? "✓" : `(par ${puzzle.par.cycles})`}
                </span>
              </div>
              {result.results.map((r, i) => (
                <div key={i} className={`bl-test ${r.ok ? "ok" : "bad"}`}>
                  <span>
                    {r.ok ? "✓" : "✕"} {t(T("Test", "Teste", "Test"))} {i + 1}
                  </span>
                  {r.error ? (
                    <span className="bad-text">{r.error}</span>
                  ) : (
                    Object.keys(r.want).map((k) => (
                      <span key={k} className="mono">
                        {k} = {r.got[k]} {r.got[k] !== r.want[k] ? <em>≠ {r.want[k]}</em> : ""}
                      </span>
                    ))
                  )}
                </div>
              ))}
            </div>
          )}
          {puzzle.hint && <Hint text={t(puzzle.hint)} />}
        </div>
        <div className="bl-right">
          <div className="bl-panel">
            <div className="bl-panel-head">
              <span>{t(T("Registers", "Registradores", "Registres"))}</span>
              <span className="mono">
                PC 0x{b.pc.toString(16).padStart(4, "0")} · {b.cycles}{" "}
                {t(T("cycles", "ciclos", "cycles"))}
              </span>
            </div>
            <div className="bl-regs">
              {Array.from({ length: 32 }, (_, r) => {
                const v = b.regs[r]!;
                return (
                  <div
                    key={r}
                    className={`bl-reg${changed === r ? " hot" : ""}${v ? "" : " zero"}`}
                  >
                    <span>{regName(r)}</span>
                    <b>{v}</b>
                  </div>
                );
              })}
            </div>
            {stepping && b.last && (
              <div className="bl-now mono">
                {b.halted
                  ? b.error
                    ? `⚠ ${b.error}`
                    : "■ HALT"
                  : `▶ ${disassemble(b.mem[b.pc >> 2] ?? 0, b.pc, program.labels)}`}
              </div>
            )}
          </div>
          {(() => {
            const memTest = puzzle.tests[testIdx]?.mem ?? puzzle.tests.find((x) => x.mem)?.mem;
            if (!memTest) return null;
            const start = memTest.addr;
            const n = Math.max(memTest.values.length + 1, 6);
            return (
              <div className="bl-panel">
                <div className="bl-panel-head">
                  <span>{t(T("Memory", "Memória", "Mémoire"))}</span>
                  <span className="mono">0x{start.toString(16)}…</span>
                </div>
                <div className="bl-mem">
                  {Array.from({ length: n }, (_, i) => {
                    const addr = start + 4 * i;
                    const hot = stepping && (b.last?.readMem === addr || b.last?.wroteMem === addr);
                    const ptr = Object.entries({ R1: b.regs[1], R2: b.regs[2], R3: b.regs[3] })
                      .filter(([, v]) => v === addr)
                      .map(([k]) => k);
                    return (
                      <div key={addr} className={`bl-cell${hot ? " hot" : ""}`}>
                        <span className="mono">0x{addr.toString(16)}</span>
                        <b>{stepping ? b.mem[addr >> 2]! | 0 : (memTest.values[i] ?? 0)}</b>
                        {ptr.length > 0 && <em>← {ptr.join(", ")}</em>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
          {puzzle.stack && (
            <div className="bl-panel">
              <div className="bl-panel-head">
                <span>{t(T("Stack", "Pilha", "Pile"))}</span>
                <span className="mono">SP 0x{sp.toString(16)}</span>
              </div>
              <div className="bl-stack">
                {(() => {
                  // Walk the BP chain to label each slot's role in its activation record.
                  const role = new Map<number, string>();
                  const frameOf = new Map<number, number>();
                  let bp = b.regs[27]!;
                  let f = 0;
                  const seen = new Set<number>();
                  while (bp > base && bp <= sp && !seen.has(bp) && f < 64) {
                    seen.add(bp);
                    role.set(bp - 4, t(T("caller's BP", "BP de quem chamou", "BP de l’appelant")));
                    role.set(
                      bp - 8,
                      t(T("return address", "endereço de retorno", "adresse de retour")),
                    );
                    role.set(bp - 12, t(T("argument", "argumento", "argument")));
                    for (let a = bp - 12; a < bp; a += 4) frameOf.set(a, f);
                    const top = f === 0 ? sp : [...seen][f - 1]! - 12;
                    for (let a = bp; a < top; a += 4) {
                      frameOf.set(a, f);
                      if (!role.has(a))
                        role.set(a, t(T("saved / local", "salvo / local", "sauvé / local")));
                    }
                    bp = b.mem[(bp - 4) >> 2]! | 0;
                    f++;
                  }
                  return Array.from(
                    { length: Math.max(0, Math.min(40, (sp - base) / 4)) },
                    (_, i) => {
                      const addr = sp - 4 - i * 4;
                      const fr = frameOf.get(addr);
                      return (
                        <div
                          key={addr}
                          className={`bl-slot${addr === sp - 4 ? " forge-top" : ""}${addr + 4 === b.regs[27] ? " bp" : ""}${fr !== undefined ? ` f${fr % 4}` : ""}`}
                        >
                          <span className="mono">0x{addr.toString(16)}</span>
                          <b>{b.mem[addr >> 2]! | 0}</b>
                          <em className="role">{role.get(addr) ?? ""}</em>
                          {addr === sp - 4 && <em>← SP</em>}
                          {addr + 4 === b.regs[27] && <em className="bp">← BP</em>}
                        </div>
                      );
                    },
                  );
                })()}
                {sp <= base && (
                  <div className="w-note">
                    {t(T("Empty — PUSH something!", "Vazia — faça PUSH!", "Vide — fais un PUSH !"))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Hint({ text }: { text: string }) {
  const t = useTx();
  const [open, setOpen] = useState(false);
  return open ? (
    <div className="hint-box">{text}</div>
  ) : (
    <button className="peek" onClick={() => setOpen(true)}>
      {t(T("Need a hint?", "Precisa de uma dica?", "Besoin d’un indice ?"))}
    </button>
  );
}
