import { useEffect, useMemo, useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { Editor } from "../beta/BetaLab";
import "../beta/beta.css";
import { myCpu } from "../cpu8/Lab";
import { MiniBeta } from "../cpu8/sim";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "../ui/icons";
import { sfx } from "../ui/sound";
import type { Locale } from "../i18n";
import { assembleIsa, bitString, hexString, opExample, type IsaProgram, type Segment } from "./assemble";
import { runOnCircuit, type BenchRun } from "./bench";
import { highlightIsa } from "./highlight";
import { benchText, isaError, isaErrorMessage, isaUi, kindText, presetBlurb, presetName, specIssueText, type IsaUiKey } from "./isaCopy";
import { MINIBETA, saveIsa } from "./persist";
import {
  PRESETS,
  PRESET_IDS,
  WIDTHS,
  bitsOf,
  checkSpec,
  cloneSpec,
  fieldByName,
  getBits,
  operandText,
  parseNumber,
  parseOperandText,
  putBits,
  stride,
  type FieldKind,
  type IsaField,
  type IsaOp,
  type IsaSpec,
  type PresetId,
  type SpecIssue,
} from "./spec";
import { currentCpu, projectTargets, setCurrentCpu, type CpuTarget } from "./store";
import { useIsa } from "./useIsa";
import "./isa.css";

/**
 * The instruction set editor: the bits of one instruction and what each field holds, the
 * instructions and their opcodes, the register names, a line you can type to watch its bits, and
 * a program bench that runs your language on a CPU. Every edit is saved for that CPU at once.
 */

const KINDS: FieldKind[] = ["opcode", "reg", "imm", "rel"];
/** Eight field tints, by field index. Categories, never signals: no green, red or amber. */
const hue = (i: number) => String(i % 8);

/** A text box that keeps what you type while you type it, and commits every keystroke. */
function Draft({ value, onCommit, ...rest }: { value: string; onCommit: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      {...rest}
      value={text ?? value}
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      onChange={(e) => {
        setText(e.target.value);
        onCommit(e.target.value);
      }}
      onBlur={() => setText(null)}
    />
  );
}

/** Fields stacked into lanes so overlapping ones (Overture's imm and src) sit on separate rows. */
function lanes(fields: IsaField[]): { f: IsaField; i: number }[][] {
  const out: { f: IsaField; i: number }[][] = [];
  fields.forEach((f, i) => {
    const lane = out.find((l) => l.every(({ f: g }) => g.hi < f.lo || f.hi < g.lo));
    if (lane) lane.push({ f, i });
    else out.push([{ f, i }]);
  });
  return out;
}

const col = (width: number, hi: number, lo: number) => `${width - hi} / span ${hi - lo + 1}`;
const fitsWidth = (f: IsaField, width: number) => f.lo >= 0 && f.hi < width && f.lo <= f.hi;

function BitIndex({ width }: { width: number }) {
  return (
    <div className="cs-isa-ruler-row cs-isa-ruler-index" aria-hidden="true">
      {Array.from({ length: width }, (_, k) => {
        const bit = width - 1 - k;
        const show = width <= 16 || bit % 4 === 0 || bit === width - 1;
        return <span key={bit}>{show ? bit : ""}</span>;
      })}
    </div>
  );
}

/** The field layout as a bit ruler: bit numbers on top, one band per field. */
function FieldRuler({ spec }: { spec: IsaSpec }) {
  const rows = lanes(spec.fields.filter((f) => fitsWidth(f, spec.width)));
  return (
    <div className="cs-isa-ruler" style={({ "--forge-layout-bits": spec.width } as CSSProperties)} role="img" aria-label={spec.fields.map((f) => `${f.name} ${f.hi}–${f.lo}`).join(", ")}>
      <BitIndex width={spec.width} />
      {rows.map((lane, li) => (
        <div key={li} className="cs-isa-ruler-row">
          {lane.map(({ f, i }) => (
            <span key={i} className="cs-isa-band" data-hue={hue(spec.fields.indexOf(f))} style={({ "--forge-layout-col": col(spec.width, f.hi, f.lo) } as CSSProperties)} title={`${f.name} · ${f.hi}–${f.lo}`}>
              <b>{f.name}</b>
            </span>
          ))}
        </div>
      ))}
      {!rows.length && <div className="cs-isa-ruler-row cs-isa-ruler-empty" />}
    </div>
  );
}

/** One encoded word: each bit tinted by its field, names above, what you typed below. */
function WordBits({ spec, word, segs }: { spec: IsaSpec; word: number; segs: Segment[] }) {
  const bits = bitString(word, spec.width);
  const owner = (bit: number) => segs.find((s) => bit <= s.hi && bit >= s.lo);
  return (
    <div className="cs-isa-ruler cs-isa-word" style={({ "--forge-layout-bits": spec.width } as CSSProperties)}>
      <div className="cs-isa-ruler-row cs-isa-word-names" aria-hidden="true">
        {segs.map((s) => (
          <span key={s.field} data-hue={hue(s.index)} style={({ "--forge-layout-col": col(spec.width, s.hi, s.lo) } as CSSProperties)}>
            {s.field}
          </span>
        ))}
      </div>
      <div className="cs-isa-ruler-row cs-isa-word-bits">
        {[...bits].map((b, k) => {
          const bit = spec.width - 1 - k;
          const s = owner(bit);
          return (
            <span key={bit} data-hue={s ? hue(s.index) : undefined} data-one={b === "1" || undefined} data-edge={s && bit === s.lo && bit !== 0 ? true : undefined}>
              {b}
            </span>
          );
        })}
      </div>
      <div className="cs-isa-ruler-row cs-isa-word-from" aria-hidden="true">
        {segs.map((s) => (
          <span key={s.field} style={({ "--forge-layout-col": col(spec.width, s.hi, s.lo) } as CSSProperties)}>
            {s.from ?? s.value}
          </span>
        ))}
      </div>
    </div>
  );
}

/** One letter per operand field, distinct within an instruction: ra, rb, rc → a, b, c. */
function letters(spec: IsaSpec, op: IsaOp): Map<string, string> {
  const out = new Map<string, string>();
  const taken = new Set<string>();
  for (const n of op.operands) {
    const name = (fieldByName(spec, n)?.name ?? n).toLowerCase();
    const order = name.length <= 2 ? [...name].reverse() : [...name];
    const ch = order.find((c) => /[a-z0-9]/.test(c) && !taken.has(c)) ?? name[0] ?? "?";
    taken.add(ch);
    out.set(n.toLowerCase(), ch);
  }
  return out;
}

/** An instruction's bits as a pattern: fixed bits as 0/1, operand fields as one letter each. */
function Pattern({ spec, op }: { spec: IsaSpec; op: IsaOp }) {
  const letter = letters(spec, op);
  const cells: { ch: string; hue?: string; fixed: boolean }[] = [];
  for (let bit = spec.width - 1; bit >= 0; bit--) {
    let cell: (typeof cells)[number] = { ch: "·", fixed: false };
    for (const [n, v] of Object.entries(op.fixed)) {
      const f = fieldByName(spec, n);
      if (f && bit <= f.hi && bit >= f.lo) cell = { ch: v === "pc" ? "p" : String(getBits(putBits(0, f, v), { hi: bit, lo: bit })), hue: hue(spec.fields.indexOf(f)), fixed: true };
    }
    for (const n of op.operands) {
      const f = fieldByName(spec, n);
      if (f && bit <= f.hi && bit >= f.lo) cell = { ch: letter.get(n.toLowerCase()) ?? "?", hue: hue(spec.fields.indexOf(f)), fixed: false };
    }
    cells.push(cell);
  }
  return (
    <code className="cs-isa-pattern" aria-label={cells.map((c) => c.ch).join("")}>
      {cells.map((c, k) => (
        <span key={k} data-hue={c.hue} data-fixed={c.fixed || undefined}>
          {c.ch}
        </span>
      ))}
    </code>
  );
}

const fmt = (v: number | "pc" | undefined, bits: number) => (v === undefined ? "" : v === "pc" ? "." : bits > 4 && v >= 0 ? `0x${v.toString(16).toUpperCase()}` : String(v));

function freeValue(spec: IsaSpec, field: IsaField): number {
  const used = new Set(spec.ops.map((o) => o.fixed[field.name]).filter((v): v is number => typeof v === "number"));
  for (let v = 0; v < 2 ** bitsOf(field); v++) if (!used.has(v)) return v;
  return 0;
}

/** Bench state per CPU: the program and its test, kept between visits. */
interface BenchState {
  src: string;
  inputs: string;
  expect: string;
}
const BENCH_KEY = (cpu: string) => `forge:isa-bench:${cpu}`;
const SAMPLES: Record<PresetId, BenchState> = {
  minibeta: { src: "; Count down from the input\n      IN R0\nloop: OUT R0\n      ADDC R0, -1, R0\n      BNE R0, loop\n      HALT\n", inputs: "3", expect: "3 2 1" },
  overture: { src: "; Read a number, write it twice\nMOV IO, R1\nMOV R1, IO\nMOV R1, IO\n", inputs: "7", expect: "7 7" },
  leg: { src: "; Count down from the input\n      MOV IO, R0\nloop: MOV R0, IO\n      SUBI R0, 1, R0\n      JNEI R0, 0, loop\n", inputs: "3", expect: "3 2 1" },
  blank: { src: "; Add instructions, then write a program here\n", inputs: "", expect: "" },
};
function readBench(cpu: string, spec: IsaSpec): BenchState {
  try {
    const raw = JSON.parse(localStorage.getItem(BENCH_KEY(cpu)) ?? "null") as BenchState | null;
    if (raw && typeof raw.src === "string") return raw;
  } catch {
    /* fall through */
  }
  return SAMPLES[spec.base ?? "blank"];
}
const numbers = (t: string) =>
  t
    .split(/[\s,]+/)
    .map((x) => parseNumber(x))
    .filter((n): n is number => n !== null)
    .map((n) => n & 255);

export function IsaEditor() {
  const locale = useStore(editor, (s) => s.locale);
  const u = (k: IsaUiKey, v?: Record<string, string | number>) => isaUi(locale, k, v);
  const targets = useMemo(() => projectTargets(), []);
  const [cpu, setCpu] = useState(() => {
    const c = currentCpu();
    return c === MINIBETA || targets.some((t) => t.id === c) ? c : MINIBETA;
  });
  const target = targets.find((t) => t.id === cpu);
  const spec = useIsa(cpu, target?.instrBits);
  const issues = useMemo(() => checkSpec(spec), [spec]);
  const [undo, setUndo] = useState<{ spec: IsaSpec; name: string } | null>(null);

  const save = (next: IsaSpec) => saveIsa(cpu, next);
  const edit = (fn: (s: IsaSpec) => void) => {
    const next = cloneSpec(spec);
    fn(next);
    save(next);
  };
  const pickCpu = (id: string) => {
    setCpu(id);
    setCurrentCpu(id);
    setUndo(null);
  };
  /** Bumped when a preset replaces the set: the bench starts over with that preset's sample. */
  const [fresh, setFresh] = useState(0);
  const startFrom = (id: PresetId) => {
    setUndo({ spec, name: presetName(locale, id) });
    try {
      localStorage.setItem(BENCH_KEY(cpu), JSON.stringify(SAMPLES[id]));
    } catch {
      /* ignore */
    }
    setFresh((n) => n + 1);
    save(PRESETS[id]());
    sfx("tick");
  };

  const issuesFor = (where: SpecIssue["where"], index: number) => issues.filter((i) => i.where === where && i.index === index);
  const opcodeFields = spec.fields.filter((f) => f.kind === "opcode");

  return (
    <div className="cs-isa">
      <header className="cs-isa-head">
        <div className="cs-isa-head-text">
          <small className="cs-programs-eyebrow">{u("eyebrow")}</small>
          <Draft className="cs-isa-name" value={spec.name} aria-label={u("nameLabel")} maxLength={60} onCommit={(v) => edit((s) => void (s.name = v))} />
          <p>{u("lead")}</p>
        </div>
        <div className="cs-isa-head-tools">
          <label className="cs-isa-pick">
            <span>{u("forCpu")}</span>
            <select value={cpu} onChange={(e) => pickCpu(e.target.value)}>
              <option value={MINIBETA}>{u("cpuMiniBeta")}</option>
              {targets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="cs-isa-pick">
            <span>{u("startFrom")}</span>
            <select value="" onChange={(e) => e.target.value && startFrom(e.target.value as PresetId)}>
              <option value="">{u("startPick")}</option>
              {PRESET_IDS.map((id) => (
                <option key={id} value={id}>
                  {presetName(locale, id)} — {presetBlurb(locale, id)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      {undo && (
        <div className="cs-isa-notice" role="status">
          <span>{u("switched", { name: undo.name })}</span>
          <button
            type="button"
            className="cs-cpu-link"
            onClick={() => {
              save(undo.spec);
              setUndo(null);
            }}
          >
            {u("undo")}
          </button>
        </div>
      )}

      <div className="cs-isa-grid">
        <div className="cs-isa-spec">
          <section className="cs-isa-card" aria-labelledby="isa-bits">
            <div className="cs-isa-card-head">
              <h2 id="isa-bits">{u("bits")}</h2>
              <div className="cs-isa-seg" role="group" aria-label={u("width")}>
                {WIDTHS.map((w) => (
                  <button key={w} type="button" aria-pressed={spec.width === w} onClick={() => edit((s) => void (s.width = w))}>
                    {u("widthN", { n: w })}
                  </button>
                ))}
              </div>
            </div>
            <p className="cs-isa-lead">{u("bitsLead")}</p>
            <FieldRuler spec={spec} />
            <div className="cs-isa-fields" role="table" aria-label={u("bits")}>
              <div className="cs-isa-fields-row cs-isa-th" role="row">
                <span role="columnheader">{u("fieldName")}</span>
                <span role="columnheader">{u("fieldKind")}</span>
                <span role="columnheader">{u("fieldBits")}</span>
                <span role="columnheader" />
              </div>
              {spec.fields.map((f, i) => {
                const bad = issuesFor("field", i);
                return (
                  <div key={i} className="cs-isa-fields-row" role="row" data-invalid={bad.length ? true : undefined}>
                    <span className="cs-isa-cell-name" role="cell">
                      <i className="cs-isa-swatch" data-hue={hue(i)} aria-hidden="true" />
                      <Draft
                        value={f.name}
                        aria-label={u("fieldName")}
                        maxLength={16}
                        onCommit={(v) =>
                          edit((s) => {
                            const old = s.fields[i]!.name;
                            s.fields[i]!.name = v;
                            // instructions follow the rename
                            for (const o of s.ops) {
                              o.operands = o.operands.map((n) => (n.toLowerCase() === old.toLowerCase() ? v : n));
                              if (old in o.fixed) {
                                o.fixed[v] = o.fixed[old]!;
                                delete o.fixed[old];
                              }
                            }
                          })
                        }
                      />
                    </span>
                    <span role="cell">
                      <select value={f.kind} aria-label={u("fieldKind")} onChange={(e) => edit((s) => void (s.fields[i]!.kind = e.target.value as FieldKind))}>
                        {KINDS.map((k) => (
                          <option key={k} value={k}>
                            {kindText(locale, k)}
                          </option>
                        ))}
                      </select>
                    </span>
                    <span className="cs-isa-cell-bits" role="cell">
                      <Draft className="mono" inputMode="numeric" value={String(f.hi)} aria-label={`${f.name} ${u("fieldFrom")}`} onCommit={(v) => { const n = parseNumber(v); if (n !== null && n >= 0 && n < 32) edit((s) => void (s.fields[i]!.hi = n)); }} />
                      <span aria-hidden="true">–</span>
                      <Draft className="mono" inputMode="numeric" value={String(f.lo)} aria-label={`${f.name} ${u("fieldTo")}`} onCommit={(v) => { const n = parseNumber(v); if (n !== null && n >= 0 && n < 32) edit((s) => void (s.fields[i]!.lo = n)); }} />
                      <small>{u("widthN", { n: Math.max(0, bitsOf(f)) })}</small>
                    </span>
                    <span role="cell">
                      <button
                        type="button"
                        className="cs-isa-x"
                        aria-label={u("remove", { name: f.name })}
                        onClick={() =>
                          edit((s) => {
                            const gone = s.fields[i]!.name;
                            s.fields.splice(i, 1);
                            for (const o of s.ops) {
                              o.operands = o.operands.filter((n) => n !== gone);
                              delete o.fixed[gone];
                            }
                          })
                        }
                      >
                        <I.x size={14} />
                      </button>
                    </span>
                    {bad.length > 0 && <p className="cs-isa-issue">{bad.map((b) => specIssueText(locale, b)).join(" ")}</p>}
                  </div>
                );
              })}
            </div>
            <div className="cs-isa-card-foot">
              <button
                type="button"
                className="cs-cpu-btn"
                data-variant="ghost"
                onClick={() =>
                  edit((s) => {
                    const used = new Set<number>();
                    for (const f of s.fields) for (let b = f.lo; b <= f.hi; b++) used.add(b);
                    let lo = 0;
                    while (used.has(lo) && lo < s.width - 1) lo++;
                    let hi = lo;
                    while (hi + 1 < s.width && !used.has(hi + 1) && hi - lo < 7) hi++;
                    let n = s.fields.length + 1;
                    while (s.fields.some((f) => f.name === `f${n}`)) n++;
                    s.fields.push({ name: `f${n}`, hi, lo, kind: "imm" });
                  })
                }
              >
                <I.plus size={16} /> {u("addField")}
              </button>
              {spec.width > 8 && (
                <label className="cs-isa-check" title={u("byteAddrHint", { n: spec.width / 8 })}>
                  <input type="checkbox" checked={!!spec.byteAddressed} onChange={(e) => edit((s) => void (e.target.checked ? (s.byteAddressed = true) : delete s.byteAddressed))} />
                  <span>{u("byteAddr")}</span>
                </label>
              )}
            </div>
          </section>

          <section className="cs-isa-card" aria-labelledby="isa-ops">
            <div className="cs-isa-card-head">
              <h2 id="isa-ops">{u("instructions")}</h2>
              <small>{spec.ops.length}</small>
            </div>
            <p className="cs-isa-lead">{u("instructionsLead")}</p>
            <div className="cs-isa-ops" role="table" aria-label={u("instructions")} data-wide={spec.width > 16 || undefined} style={({ "--forge-layout-opcodes": Math.max(1, opcodeFields.length) } as CSSProperties)}>
              <div className="cs-isa-ops-row cs-isa-th" role="row">
                <span role="columnheader">{u("opName")}</span>
                <span role="columnheader" title={u("operandsHint")}>
                  {u("operands")}
                </span>
                <span role="columnheader" className="cs-isa-opcodes">
                  {opcodeFields.length ? opcodeFields.map((f) => <span key={f.name}>{f.name}</span>) : <span>opcode</span>}
                </span>
                <span role="columnheader">{u("pattern")}</span>
                <span role="columnheader" />
              </div>
              {spec.ops.map((o, i) => {
                const bad = issuesFor("op", i);
                return (
                  <div key={i} className="cs-isa-ops-row" role="row" data-invalid={bad.length ? true : undefined}>
                    <span role="cell">
                      <Draft className="cs-isa-mnemonic mono" value={o.name} aria-label={u("opName")} maxLength={12} onCommit={(v) => edit((s) => void (s.ops[i]!.name = v.toUpperCase()))} />
                    </span>
                    <span role="cell">
                      <Draft className="mono" value={operandText(spec, o)} aria-label={`${o.name} ${u("operands")}`} title={u("operandsHint")} placeholder="—" onCommit={(v) => edit((s) => void (s.ops[i] = parseOperandText(s, s.ops[i]!, v)))} />
                    </span>
                    <span role="cell" className="cs-isa-opcodes">
                      {opcodeFields.map((f) => (
                        <Draft
                          key={f.name}
                          className="mono"
                          value={fmt(o.fixed[f.name], bitsOf(f))}
                          placeholder="—"
                          aria-label={`${o.name} ${f.name}`}
                          onCommit={(v) =>
                            edit((s) => {
                              const n = parseNumber(v);
                              if (v.trim() === "") delete s.ops[i]!.fixed[f.name];
                              else if (n !== null) s.ops[i]!.fixed[f.name] = n;
                            })
                          }
                        />
                      ))}
                    </span>
                    <span role="cell" className="cs-isa-pattern-cell">
                      <Pattern spec={spec} op={o} />
                    </span>
                    <span role="cell">
                      <button type="button" className="cs-isa-x" aria-label={u("remove", { name: o.name })} onClick={() => edit((s) => void s.ops.splice(i, 1))}>
                        <I.x size={14} />
                      </button>
                    </span>
                    <span role="cell" className="cs-isa-note">
                      <Draft value={o.note ?? ""} placeholder={u("newOpNote")} aria-label={`${o.name} ${u("does")}`} maxLength={100} onCommit={(v) => edit((s) => void (v ? (s.ops[i]!.note = v) : delete s.ops[i]!.note))} />
                    </span>
                    {bad.length > 0 && <p className="cs-isa-issue">{bad.map((b) => specIssueText(locale, b)).join(" ")}</p>}
                  </div>
                );
              })}
              {!spec.ops.length && <p className="cs-isa-empty">{u("noOps")}</p>}
            </div>
            <div className="cs-isa-card-foot">
              <button
                type="button"
                className="cs-cpu-btn"
                data-variant={spec.ops.length ? "ghost" : "primary"}
                onClick={() =>
                  edit((s) => {
                    const f = s.fields.find((x) => x.kind === "opcode");
                    let n = 1;
                    while (s.ops.some((o) => o.name === `OP${n}`)) n++;
                    s.ops.push({ name: `OP${n}`, operands: [], fixed: f ? { [f.name]: freeValue(s, f) } : {} });
                  })
                }
              >
                <I.plus size={16} /> {u("addOp")}
              </button>
              <small className="cs-isa-hint">{u("operandsHint")}</small>
            </div>
          </section>

          <section className="cs-isa-card" aria-labelledby="isa-regs">
            <div className="cs-isa-card-head">
              <h2 id="isa-regs">{u("registers")}</h2>
              <small>{spec.registers.length}</small>
            </div>
            <Draft
              className="cs-isa-regs mono"
              value={spec.registers.join(" ")}
              aria-label={u("registers")}
              onCommit={(v) => edit((s) => void (s.registers = v.split(/[\s,]+/).filter(Boolean).slice(0, 64)))}
            />
            <p className="cs-isa-hint">{u("registersHint")}</p>
            {issuesFor("regs", 0).map((b, k) => (
              <p key={k} className="cs-isa-issue">
                {specIssueText(locale, b)}
              </p>
            ))}
          </section>
        </div>

        <aside className="cs-isa-side">
          <TryLine spec={spec} locale={locale} />
          <Bench key={`${cpu}:${fresh}`} cpu={cpu} target={target} spec={spec} locale={locale} boards={targets.length > 0} />
        </aside>
      </div>
    </div>
  );
}

/** Type one instruction, see its bits: the moment the format stops being abstract. */
function TryLine({ spec, locale }: { spec: IsaSpec; locale: Locale }) {
  const u = (k: IsaUiKey, v?: Record<string, string | number>) => isaUi(locale, k, v);
  const sample = spec.ops[0] ? opExample(spec, spec.ops[0]).replace("loop", "0") : "";
  const [line, setLine] = useState<string | null>(null);
  const text = line ?? sample;
  const prog: IsaProgram = useMemo(() => assembleIsa(spec, text), [spec, text]);
  const err = prog.errors[0];
  const word = prog.words[0];
  return (
    <section className="cs-isa-card cs-isa-try" aria-labelledby="isa-try">
      <div className="cs-isa-card-head">
        <h2 id="isa-try">{u("tryTitle")}</h2>
        {word !== undefined && !err && (
          <small className="mono">
            {hexString(word, spec.width)} · {word}
          </small>
        )}
      </div>
      <input className="cs-isa-try-input mono" value={text} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label={u("tryLabel")} placeholder={u("tryHint")} onChange={(e) => setLine(e.target.value)} />
      {err ? (
        <div className="cs-isa-try-error" role="alert">
          <code className="mono" aria-hidden="true">
            {text.split("\n")[err.line - 1]}
            {"\n"}
            {" ".repeat(Math.max(0, err.col - 1))}^
          </code>
          <p>
            <b>{u("where", { line: err.line, col: err.col })}:</b> {isaErrorMessage(locale, err)}
          </p>
        </div>
      ) : word !== undefined ? (
        <>
          <WordBits spec={spec} word={word} segs={prog.segments[0] ?? []} />
          {prog.ops[0]?.note && <p className="cs-isa-hint">{prog.ops[0].note}</p>}
        </>
      ) : (
        <p className="cs-isa-hint">{u("tryHint")}</p>
      )}
    </section>
  );
}

/** Write a program in your language and run it on a CPU: it passes when the outputs match. */
function Bench({ cpu, target, spec, locale, boards }: { cpu: string; target?: CpuTarget; spec: IsaSpec; locale: Locale; /** Any of your boards can run programs (else: say which pins it needs). */ boards: boolean }) {
  const u = (k: IsaUiKey, v?: Record<string, string | number>) => isaUi(locale, k, v);
  const [state, setState] = useState<BenchState>(() => readBench(cpu, spec));
  const [result, setResult] = useState<BenchRun | null>(null);
  useEffect(() => {
    try {
      localStorage.setItem(BENCH_KEY(cpu), JSON.stringify(state));
    } catch {
      /* ignore */
    }
    setResult(null);
  }, [state, cpu, spec]);
  const prog = useMemo(() => assembleIsa(spec, state.src), [spec, state.src]);
  const hl = useMemo(() => highlightIsa(spec), [spec]);
  const built = useMemo(() => (cpu === MINIBETA ? myCpu() : null), [cpu]);
  const where = cpu === MINIBETA ? (built ? u("yourMiniBeta") : u("simulator")) : (target?.name ?? "");
  const unit = stride(spec);
  /** The instruction width the CPU actually reads. */
  const have = cpu === MINIBETA ? 16 : target?.instrBits;

  const go = () => {
    if (prog.errors.length) return sfx("fail");
    const inputs = numbers(state.inputs);
    const expect = numbers(state.expect);
    let r: BenchRun;
    const board = cpu === MINIBETA ? built?.project : target?.project();
    if (board) r = runOnCircuit(board, spec, prog.words, inputs, expect);
    else {
      // no Mini-Beta built yet: the reference simulator runs the same bits
      const m = new MiniBeta(prog.words, inputs).run();
      const same = m.outputs.length === expect.length && m.outputs.every((v, i) => v === expect[i]);
      const k = m.outputs.findIndex((v, i) => v !== expect[i]);
      r = {
        inputs,
        expect,
        got: m.outputs,
        cycles: [],
        pass: same,
        ...(same
          ? {}
          : k >= 0 && k < expect.length
            ? { failure: { code: "wrongOut" as const, vars: { n: m.steps, text: "", pc: m.pc, k: k + 1, want: expect[k]!, v: m.outputs[k]! } } }
            : m.outputs.length > expect.length
              ? { failure: { code: "extraOut" as const, vars: { n: m.steps, text: "", v: m.outputs[expect.length]! } } }
              : { failure: { code: "fewOut" as const, vars: { got: m.outputs.length, want: expect.length } } }),
      };
    }
    setResult(r);
    sfx(r.pass ? "success" : "fail");
  };

  return (
    <section className="cs-isa-card cs-isa-bench" aria-labelledby="isa-bench">
      <div className="cs-isa-card-head">
        <h2 id="isa-bench">{u("program")}</h2>
        <small className="mono">{prog.words.length}</small>
      </div>
      <p className="cs-isa-lead">{u("programLead")}</p>
      <div className="bl cs-isa-editor">
        <Editor value={state.src} onChange={(src) => setState({ ...state, src })} errorLines={new Set(prog.errors.map((e) => e.line))} hl={hl} />
      </div>
      {prog.errors.length > 0 && (
        <div className="cs-cpu-errors" role="alert">
          {prog.errors.slice(0, 3).map((e, i) => (
            <div key={i}>{isaError(locale, e)}</div>
          ))}
        </div>
      )}
      {prog.words.length > 0 && !prog.errors.length && (
        <details className="cs-isa-listing">
          <summary>
            {u("listing")} · {prog.words.length}
          </summary>
          <ol>
            {prog.words.slice(0, 64).map((w, i) => (
              <li key={i}>
                <span className="mono">{String(i * unit).padStart(3, " ")}</span>
                <code>
                  {bitString(w, spec.width)
                    .split("")
                    .map((b, k) => {
                      const bit = spec.width - 1 - k;
                      const s = prog.segments[i]?.find((x) => bit <= x.hi && bit >= x.lo);
                      return (
                        <span key={k} data-hue={s ? hue(s.index) : undefined}>
                          {b}
                        </span>
                      );
                    })}
                </code>
                <span className="cs-isa-listing-src">{state.src.split("\n")[prog.lines[i]! - 1]?.replace(/(;|\/\/|\|).*$/, "").trim()}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="cs-isa-io">
        <label>
          <span>{u("inputs")}</span>
          <input className="mono" value={state.inputs} spellCheck={false} onChange={(e) => setState({ ...state, inputs: e.target.value })} placeholder="3" />
        </label>
        <label>
          <span>{u("expect")}</span>
          <input className="mono" value={state.expect} spellCheck={false} onChange={(e) => setState({ ...state, expect: e.target.value })} placeholder="3 2 1" />
        </label>
      </div>
      {have && have !== spec.width && <p className="cs-isa-warn">{u("widthMismatch", { cpu: where.replace(/^\w/, (c) => c.toUpperCase()), have, want: spec.width })}</p>}
      <button type="button" className="cs-cpu-btn" data-variant="primary" onClick={go} disabled={prog.errors.length > 0 || !prog.words.length || (!!have && have !== spec.width)}>
        <I.play size={16} /> {u("runOn", { cpu: where })}
      </button>
      {!boards && <p className="cs-isa-hint">{u("needPins")}</p>}
      {result && (
        <div className="cs-isa-result" data-pass={result.pass || undefined} role="status">
          <b>
            {result.pass ? <I.check size={16} /> : <I.x size={16} />} {result.pass ? u("passed", { list: result.got.join(" ") || u("nothing") }) : u("wrote", { list: result.got.join(" ") || u("nothing") })}
          </b>
          {result.failure && <p>{benchText(locale, result.failure)}</p>}
          {result.cycles.length > 0 && <small>{u("cycles", { n: result.cycles.length })}</small>}
        </div>
      )}
    </section>
  );
}
