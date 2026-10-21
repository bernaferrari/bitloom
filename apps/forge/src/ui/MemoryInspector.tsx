import { useId, useState, useSyncExternalStore } from "react";
import { mask, propsOf } from "../model/library";
import type { Part } from "../model/types";
import { signalValueText } from "../render/signalValueFormat";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import "./circuitDebug.css";

const PAGE_SIZE = 8;

/** Reads the selected occurrence's actual storage. Inspection never writes circuit or runtime state. */
export function MemoryInspector({ part }: { part: Part }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const locale = useStore(editor, (state) => state.locale);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const [expanded, setExpanded] = useState(false);
  const [start, setStart] = useState(0);
  const [address, setAddress] = useState("");
  const [invalid, setInvalid] = useState(false);
  const id = useId();
  if (part.kind !== "ram" && part.kind !== "rom") return null;
  const pt = locale === "pt";
  const props = propsOf(part);
  const width = Number(props.bits);
  const length = 1 << Number(props.addr);
  const node = engine.nodeByKey.get([...instances, part.id].join("/"));
  const words = part.kind === "rom" ? String(props.data ?? "").trim().split(/[\s,]+/) : null;
  const available = !!node && (part.kind === "rom" || !!node.state.mem);
  const first = Math.min(start, Math.max(0, length - PAGE_SIZE));
  const liveAddress = node ? engine.value(node.ins[0]!, Number(props.addr)) : null;
  const word = (at: number) => {
    if (words) return { v: ((parseInt(words[at] || "0", 16) || 0) & mask(width)) >>> 0, u: 0 };
    return { v: node?.state.mem?.[at] ?? 0, u: node?.state.memu?.[at] ?? 0 };
  };
  const jump = () => {
    const text = address.trim();
    const value = /^0x[\da-f]+$/i.test(text) ? parseInt(text.slice(2), 16) : /^\d+$/.test(text) ? Number(text) : NaN;
    if (!Number.isSafeInteger(value) || value < 0 || value >= length) { setInvalid(true); return; }
    setInvalid(false);
    setStart(Math.floor(value / PAGE_SIZE) * PAGE_SIZE);
  };
  return <details className="insp-section cs-debug-tools" open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
    <summary>{part.kind === "ram" ? pt ? "Memória RAM ao vivo" : "Live RAM contents" : pt ? "Conteúdo da ROM" : "ROM contents"}</summary>
    {expanded && <>
      <p className="hint">{length} × {width} bit{width === 1 ? "" : "s"} · {pt ? "somente leitura nesta visualização" : "read-only inspection"}</p>
      {!available ? <p className="hint" role="status">{pt ? "Esta instância não está disponível na máquina atual." : "This occurrence is unavailable in the current machine."}</p> : <>
        <form onSubmit={(event) => { event.preventDefault(); jump(); }}>
          <label htmlFor={id}>{pt ? "Ir ao endereço" : "Go to address"}</label>
          <div className="cs-debug-memory-controls"><input id={id} className="field" spellCheck={false} autoComplete="off" value={address} onChange={(event) => { setAddress(event.target.value); setInvalid(false); }} placeholder={`0–${length - 1} / 0x…`} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : undefined} /><button type="submit" className="btn">{pt ? "Ir" : "Go"}</button></div>
          {invalid && <p id={`${id}-error`} className="hint" role="status">{pt ? `Use um endereço entre 0 e ${length - 1}, em decimal ou 0x hexadecimal.` : `Enter an address from 0 to ${length - 1}, in decimal or 0x hexadecimal.`}</p>}
        </form>
        <table className="cs-debug-memory-table"><caption>{part.kind === "ram" ? pt ? "Palavras armazenadas nesta instância" : "Stored words in this occurrence" : pt ? "Palavras configuradas na ROM" : "Configured ROM words"}</caption><thead><tr><th scope="col">{pt ? "Endereço" : "Address"}</th><th scope="col">{pt ? "Valor" : "Value"}</th></tr></thead><tbody>
          {Array.from({ length: Math.min(PAGE_SIZE, length - first) }, (_, offset) => {
            const at = first + offset;
            const { v, u } = word(at);
            const current = !!liveAddress && !liveAddress.u && liveAddress.v === at;
            return <tr key={at} aria-current={current ? "true" : undefined}><th scope="row">0x{at.toString(16).toUpperCase().padStart(Math.ceil(Number(props.addr) / 4), "0")}{current ? " ←" : ""}</th><td><code>{signalValueText(v, u, width, "auto")}</code></td></tr>;
          })}
        </tbody></table>
        <p className="hint">{pt ? "← endereço de leitura atual. X indica bits desconhecidos." : "← current read address. X marks unknown bits."}</p>
        <div className="cs-debug-memory-pages"><button type="button" className="btn" disabled={first === 0} onClick={() => setStart(Math.max(0, first - PAGE_SIZE))}>{pt ? "Anterior" : "Previous"}</button><button type="button" className="btn" disabled={first + PAGE_SIZE >= length} onClick={() => setStart(first + PAGE_SIZE)}>{pt ? "Próximo" : "Next"}</button></div>
      </>}
    </>}
  </details>;
}
