import { useState, useSyncExternalStore } from "react";
import type { Part } from "../model/types";
import { MIPS_FIELDS, parseFields } from "../model/datapath";
import { expandFields } from "../model/expandFields";
import { activeCircuit, commit, engine, requestFit } from "../state/editor";
import { propsOf } from "../model/library";
import { wordText } from "../render/wordSignal";

export function WideInput({ part, bits }: { part: Part; bits: number }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const net = engine.netAt(part.id, "o", "out");
  const value = wordText({ v: engine.v[net] ?? 0, u: 0, high: engine.high[net] }, bits);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState(false);
  function apply() {
    if (draft === null) return;
    try {
      const text = draft.trim().replaceAll("_", "");
      if (!text || text.length > 80) throw Error();
      const n = BigInt(text);
      if (n < -(1n << BigInt(bits - 1)) || n >= 1n << BigInt(bits)) throw Error();
      engine.setWord(part.id, n);
      setDraft(null);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <section className="insp-section">
      <label>
        Input word
        <input
          className="field"
          value={draft ?? value}
          aria-invalid={error}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={apply}
          onKeyDown={(e) => {
            if (e.key === "Enter") apply();
            if (e.key === "Escape") {
              setDraft(null);
              setError(false);
            }
          }}
        />
      </label>
      <p className="hint">
        {error
          ? "Enter a value that fits " + bits + " bits."
          : "Decimal, 0x hex, 0b binary or 0o octal"}
      </p>
    </section>
  );
}

export function FieldEditor({ part }: { part: Part }) {
  const props = propsOf(part);
  const [draft, setDraft] = useState(String(props.fields));
  const [bits, setBits] = useState(Number(props.bits));
  const rows = bits >= 1 && bits <= 64 && Number.isInteger(bits) ? parseFields(draft, bits) : null;
  const missing = activeCircuit().wires.filter(
    (w) => w.from.part === part.id && !rows?.some((f) => f.name === w.from.pin),
  );
  const changed = bits !== props.bits || draft !== props.fields;
  function apply() {
    if (!rows || missing.length) return;
    commit((c) => ({
      ...c,
      parts: c.parts.map((p) =>
        p.id === part.id
          ? { ...p, props: { ...props, fields: draft, bits, mips: draft === MIPS_FIELDS } }
          : p,
      ),
    }));
  }
  return (
    <section className="insp-section" data-field-editor="">
      <h4>Bus fields</h4>
      <div className="actions">
        <button
          className="btn"
          onClick={() => {
            setBits(32);
            setDraft(MIPS_FIELDS);
          }}
        >
          MIPS
        </button>
        <button
          className="btn"
          onClick={() => {
            setBits(24);
            setDraft("R=23:16 G=15:8 B=7:0");
          }}
        >
          RGB
        </button>
        <button
          className="btn"
          onClick={() => {
            setBits(32);
            setDraft("A=31:24 B=23:16 C=15:8 D=7:0");
          }}
        >
          Bytes
        </button>
      </div>
      <label>
        Input bits{" "}
        <input
          className="field"
          type="number"
          min="1"
          max="64"
          value={bits || ""}
          onChange={(e) => setBits(+e.target.value)}
        />
      </label>
      <label>
        Ranges
        <textarea
          className="field"
          rows={4}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      <p className="hint">
        {!rows
          ? "Use unique names like A=7:4 B=3:0. Bit 0 is the low bit."
          : missing.length
            ? "Keep connected output " + missing[0]!.from.pin + " or disconnect it first."
            : "Ranges may overlap. Single bits use a name like SIGN=31."}
      </p>
      {changed ? (
        <button className="btn primary" disabled={!rows || !!missing.length} onClick={apply}>
          Apply fields
        </button>
      ) : (
        rows && (
          <button
            className="btn"
            onClick={() => {
              commit((c) => expandFields(c, part), { selection: [part.id] });
              requestFit();
            }}
          >
            Expand into wires
          </button>
        )
      )}
    </section>
  );
}
