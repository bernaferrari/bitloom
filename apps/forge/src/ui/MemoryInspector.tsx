import { useId, useState, useSyncExternalStore } from "react";
import { propsOf } from "../model/library";
import type { Part } from "../model/types";

import { editor, engine, setProp } from "../state/editor";
import { useStore } from "../state/store";
import "./circuitDebug.css";

const PAGE_SIZE = 8;

/** Strict hexadecimal words: never truncate a value or silently turn invalid text into zero. */
export function parseHexWords(text: string, bits: number): (number | bigint)[] | null {
  const tokens = text.trim().split(/[\s,]+/);
  if (!text.trim() || tokens.length > 65536) return null;
  const values: (number | bigint)[] = [];
  for (const token of tokens) {
    if (!/^(?:0x)?[0-9a-f]+$/i.test(token)) return null;
    const hex = token.replace(/^0x/i, "").replace(/^0+/, "") || "0";
    if (hex.length > Math.ceil(bits / 4)) return null;
    const value = BigInt("0x" + hex);
    if (value >= 1n << BigInt(bits)) return null;
    values.push(bits <= 32 ? Number(value) : value);
  }
  return values;
}

/** ROM edits belong to the document/undo history; RAM pokes affect only this live occurrence. */
export function MemoryInspector({ part }: { part: Part }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const locale = useStore(editor, (state) => state.locale);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const [expanded, setExpanded] = useState(false),
    [start, setStart] = useState(0),
    [address, setAddress] = useState("");
  const [invalid, setInvalid] = useState(false),
    [writeError, setWriteError] = useState("");
  const [follow, setFollow] = useState(false);
  const id = useId();
  if (part.kind !== "ram" && part.kind !== "rom") return null;
  const pt = locale === "pt",
    props = propsOf(part),
    width = Number(props.bits),
    length = 1 << Number(props.addr);
  const key = [...instances, part.id].join("/"),
    node = engine.nodeByKey.get(key);
  const words =
    part.kind === "rom"
      ? String(props.data ?? "")
          .trim()
          .split(/[\s,]+/)
      : null;
  const available = !!node && (part.kind === "rom" || !!node.state.mem);

  const liveAddress = node ? engine.value(node.ins[0]!, Number(props.addr)) : null;
  const livePage =
    liveAddress && !liveAddress.u ? Math.floor(liveAddress.v / PAGE_SIZE) * PAGE_SIZE : start;
  const first = Math.min(follow ? livePage : start, Math.max(0, length - PAGE_SIZE));
  const max = (1n << BigInt(width)) - 1n;
  const word = (at: number) => {
    if (words) {
      const hex = (words[at] || "0").replace(/^0x/i, "").slice(-16);
      return { v: /^[a-f0-9]+$/i.test(hex) ? BigInt("0x" + hex) & max : 0n, u: 0 };
    }
    const state = node?.state;
    return {
      v: (BigInt(state?.upper?.mem?.[at] ?? 0) << 32n) | BigInt(state?.mem?.[at] ?? 0),
      u: (state?.memu?.[at] ?? 0) | (state?.upper?.memu?.[at] ?? 0),
    };
  };
  const page = (at: number) => {
    setFollow(false);
    setStart(at);
  };
  const jump = () => {
    const text = address.trim();
    const target = /^(?:0x[0-9a-f]+|\d+)$/i.test(text) ? Number(text) : NaN;
    const valid = Number.isInteger(target) && target >= 0 && target < length;
    setInvalid(!valid);
    if (valid) page(Math.floor(target / PAGE_SIZE) * PAGE_SIZE);
  };
  const write = (at: number, text: string) => {
    const current = editor.get();
    if (
      current.project.circuits[current.active]?.parts.find(
        (component) => component.id === part.id,
      ) !== part ||
      current.instanceTrail.join("/") !== instances.join("/")
    )
      return false;
    const values = parseHexWords(text, width);
    if (!values || at + values.length > length || part.locked) {
      setWriteError(
        pt
          ? `Use valores hexadecimais de 0 a ${max.toString(16).toUpperCase()}, sem ultrapassar a memória.`
          : `Use hex values from 0 to ${max.toString(16).toUpperCase()}, within the memory size.`,
      );
      return false;
    }
    if (part.kind === "rom") {
      const next = Array.from(
        { length: Math.max(words?.length ?? 0, at + values.length) },
        (_, index) => word(index).v.toString(16),
      );
      values.forEach((value, index) => {
        next[at + index] = value.toString(16);
      });
      setProp(part.id, "data", next.join(" "));
    } else if (!engine.pokeWords(key, at, values)) {
      setWriteError(pt ? "Esta instância não está disponível." : "This occurrence is unavailable.");
      return false;
    }
    setWriteError("");
    return true;
  };
  return (
    <details
      className="insp-section cs-debug-memory"
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary>
        {part.kind === "ram"
          ? pt
            ? "Memória RAM ao vivo"
            : "Live RAM contents"
          : pt
            ? "Conteúdo da ROM"
            : "ROM contents"}
      </summary>
      {expanded && (
        <>
          <p className="hint">
            {length} × {width} bits ·{" "}
            {part.locked
              ? pt
                ? "somente leitura"
                : "read-only"
              : pt
                ? "Digite hex · cole vários valores para preencher"
                : "Type hex · paste several values to fill"}
          </p>
          {part.kind === "ram" && (
            <p className="hint">
              {pt
                ? "Edita apenas esta instância ao vivo. Reiniciar apaga as mudanças; não faz parte do Desfazer."
                : "Edits only this live occurrence. Reset clears changes; these edits are outside document Undo."}
            </p>
          )}
          {!available ? (
            <p className="hint" role="status">
              {pt
                ? "Esta instância não está disponível na máquina atual."
                : "This occurrence is unavailable in the current machine."}
            </p>
          ) : (
            <>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  jump();
                }}
              >
                <label htmlFor={id}>{pt ? "Ir ao endereço" : "Go to address"}</label>
                <div className="cs-debug-memory-controls">
                  <input
                    id={id}
                    className="field"
                    spellCheck={false}
                    autoComplete="off"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value);
                      setInvalid(false);
                    }}
                    placeholder={`0–${length - 1} / 0x…`}
                    aria-invalid={invalid || undefined}
                    aria-describedby={invalid ? `${id}-error` : undefined}
                  />
                  <button type="submit" className="btn">
                    {pt ? "Ir" : "Go"}
                  </button>
                </div>
                {invalid && (
                  <p id={`${id}-error`} className="hint" role="status">
                    {pt
                      ? `Use um endereço entre 0 e ${length - 1}.`
                      : `Enter an address from 0 to ${length - 1}.`}
                  </p>
                )}
              </form>
              {writeError && (
                <p className="hint" role="alert">
                  {writeError}
                </p>
              )}
              {length > PAGE_SIZE && (
                <label data-follow-address="">
                  <input
                    type="checkbox"
                    checked={follow}
                    onChange={(e) => {
                      setStart(first);
                      setFollow(e.target.checked);
                    }}
                  />
                  {pt ? "Seguir endereço de leitura" : "Follow read address"}
                </label>
              )}
              <table className="cs-debug-memory-table">
                <caption>
                  {part.kind === "ram"
                    ? pt
                      ? "Palavras armazenadas nesta instância"
                      : "Stored words in this occurrence"
                    : pt
                      ? "Palavras configuradas na ROM"
                      : "Configured ROM words"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{pt ? "Endereço" : "Address"}</th>
                    <th scope="col">{pt ? "Valor hexadecimal" : "Hex value"}</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.min(PAGE_SIZE, length - first) }, (_, offset) => {
                    const at = first + offset,
                      { v, u } = word(at),
                      current = !!liveAddress && !liveAddress.u && liveAddress.v === at;
                    return (
                      <tr key={at} aria-current={current ? "true" : undefined}>
                        <th scope="row">
                          0x
                          {at
                            .toString(16)
                            .toUpperCase()
                            .padStart(Math.ceil(Number(props.addr) / 4), "0")}
                          {current ? " ←" : ""}
                        </th>
                        <td>
                          {part.locked ? (
                            <code>
                              {u
                                ? "X"
                                : "0x" +
                                  v
                                    .toString(16)
                                    .toUpperCase()
                                    .padStart(Math.ceil(width / 4), "0")}
                            </code>
                          ) : (
                            <MemoryWord
                              key={`${at}:${v}:${u}`}
                              value={
                                u
                                  ? "X"
                                  : v
                                      .toString(16)
                                      .toUpperCase()
                                      .padStart(Math.ceil(width / 4), "0")
                              }
                              label={`${pt ? "Endereço" : "Address"} ${at}`}
                              write={(text) => write(at, text)}
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="hint">
                {pt
                  ? "← endereço de leitura atual. X indica bits desconhecidos."
                  : "← current read address. X marks unknown bits."}
              </p>
              <div className="cs-debug-memory-pages">
                <button
                  type="button"
                  className="btn"
                  disabled={first === 0}
                  onClick={() => page(Math.max(0, first - PAGE_SIZE))}
                >
                  {pt ? "Anterior" : "Previous"}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={first + PAGE_SIZE >= length}
                  onClick={() => page(first + PAGE_SIZE)}
                >
                  {pt ? "Próximo" : "Next"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </details>
  );
}

function MemoryWord({
  value,
  label,
  write,
}: {
  value: string;
  label: string;
  write: (text: string) => boolean;
}) {
  const [text, setText] = useState(value),
    [invalid, setInvalid] = useState(false);
  const apply = () => {
    if (text !== value) setInvalid(!write(text));
  };
  return (
    <input
      className="field cs-memory-word"
      value={text}
      aria-label={label}
      aria-invalid={invalid || undefined}
      spellCheck={false}
      autoComplete="off"
      onChange={(event) => {
        setText(event.target.value);
        setInvalid(false);
      }}
      onBlur={apply}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          apply();
        }
        if (event.key === "Escape") {
          event.preventDefault();
          setText(value);
          setInvalid(false);
        }
        if (["ArrowUp", "ArrowDown"].includes(event.key)) {
          event.preventDefault();
          const inputs = [
            ...event.currentTarget.closest("tbody")!.querySelectorAll<HTMLInputElement>("input"),
          ];
          const next =
            inputs[inputs.indexOf(event.currentTarget) + (event.key === "ArrowUp" ? -1 : 1)];
          apply();
          next?.focus();
        }
      }}
      onPaste={(event) => {
        const pasted = event.clipboardData.getData("text");
        if (!/[\s,]/.test(pasted.trim())) return;
        event.preventDefault();
        setInvalid(!write(pasted));
      }}
    />
  );
}
