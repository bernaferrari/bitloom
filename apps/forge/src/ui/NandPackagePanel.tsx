import { useState } from "react";
import { createBoardExchangeZipBytes, deriveBoardGeometry, exportKiCadBoard } from "@signal-foundry/project-model";
import { canRealizeNand, NAND_PACKAGE, realizationIsCurrent, realizeNand, validNandRealization } from "../model/nandPackage";
import { commit, editor, setView } from "../state/editor";
import { useStore } from "../state/store";
import { packageText } from "./packageCopy";
import "./packagePanel.css";

/** One explicit package pilot. The rest of the logical machine is never presented as a PCB. */
export function NandPackagePanel({ partId }: { partId?: string }) {
  const project = useStore(editor, (state) => state.project);
  const active = useStore(editor, (state) => state.active);
  const instances = useStore(editor, (state) => state.instanceTrail);
  const locale = useStore(editor, (state) => state.locale);
  const [error, setError] = useState(false);
  const [layer, setLayer] = useState<"top" | "bottom">("top");
  const realization = validNandRealization(project.nandRealization) ? project.nandRealization : undefined;
  const applicable = !!partId && canRealizeNand(project, active, partId, instances);
  const relevant = !!realization && (!partId || (realization.source.part === partId && realization.source.circuit === active && !instances.length));
  const current = realization && realizationIsCurrent(project, realization);
  const text = (key: Parameters<typeof packageText>[1]) => packageText(locale, key);
  if (!applicable && !relevant) return null;
  const build = () => {
    const state = editor.get();
    const result = realizeNand(state.project, state.active, partId ?? realization?.source.part ?? "");
    setError(!result);
    if (result) commit((_circuit, latest) => ({ ...latest, nandRealization: result }));
  };
  const download = () => {
    const latest = editor.get().project;
    const source = latest.nandRealization;
    if (!source || !realizationIsCurrent(latest, source)) { setError(true); return; }
    const result = exportKiCadBoard(source.board);
    if (!result.ok) { setError(true); return; }
    try {
      const blob = new Blob([createBoardExchangeZipBytes([...result.files, { fileName: "logical-package-mapping.json", content: JSON.stringify({
        device: NAND_PACKAGE, source: source.source, supply: source.supply,
        bindings: source.board.devices.find((device) => device.id === "u1")!.pinBindings,
        limitations: ["Single root NAND occurrence, unit A. Test headers expose A/B/Y, not the surrounding logical circuit.",
          "Unused inputs tied to ground; unused outputs unconnected. Prototype pads and radial 100 nF capacitor need physical review.",
          ...result.diagnostics.map((diagnostic) => diagnostic.message)],
      }, null, 2) }], new TextEncoder())], { type: "application/zip" });
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
      anchor.href = url; anchor.download = "SN74HC00N-NAND-prototype.zip"; anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); setError(false);
    } catch { setError(true); }
  };
  const board = relevant ? realization!.board : null;
  const geometry = board ? deriveBoardGeometry(board) : null;
  return <details className="cs-package-panel">
    <summary>{text("title")}</summary>
    <p>{text("scope")}</p>
    {!board ? <button type="button" className="btn" onClick={build}>{text("map")}</button> : <>
      <strong>SN74HC00N · PDIP-14</strong>
      {!current && <p className="cs-package-warning" role="status">{text("stale")}</p>}
      <div className="cs-package-layers" role="group" aria-label={text("layer")}>
        {(["top", "bottom"] as const).map((choice) => <button key={choice} type="button" className="btn ghost" aria-pressed={layer === choice} onClick={() => setLayer(choice)}>{text(choice)}</button>)}
      </div>
      <svg className="cs-package-map" viewBox="0 0 48 40" role="img" aria-label={text("diagram")}>
        <rect width="48" height="40" rx="2" className="cs-package-substrate" />
        {board.tracks.filter((track) => track.copperLayerId === layer).map((track) => <polyline key={track.id} points={track.pointsMm.map((point) => `${point.x},${point.y}`).join(" ")} className={layer === "top" ? "cs-package-top" : "cs-package-bottom"} strokeWidth={track.widthMm} />)}
        <rect x="21.8" y="12.35" width="6.4" height="19.3" rx="0.7" className="cs-package-body" />
        <path d="M24 12.35 Q25 14.1 26 12.35" className="cs-package-notch" />
        <text x="25" y="23" className="cs-package-chip-name" transform="rotate(-90 25 23)">74HC00</text>
        {geometry!.pads.map((pad) => <g key={pad.id}><circle cx={pad.positionMm.x} cy={pad.positionMm.y} r="0.8" className="cs-package-pad" /><circle cx={pad.positionMm.x} cy={pad.positionMm.y} r="0.4" className="cs-package-hole" /></g>)}
        {["A", "B", "Y", "GND", "+3V3"].map((label, index) => {
          const device = board.devices.find((candidate) => candidate.id === `j${index + 1}`)!;
          return <text key={label} x={device.positionMm.x - 2} y={device.positionMm.y + .5} className="cs-package-port-name">{label}</text>;
        })}
      </svg>
      <ul className="cs-package-bindings">{["A · i0 → 1", "B · i1 → 2", "Y · o → 3", "+3.3 V → 14", "GND → 7"].map((mapping) => <li key={mapping}>{mapping}</li>)}</ul>
      <div className="cs-package-actions">
        <button type="button" className="btn" onClick={() => { editor.set({ selection: [] }); setView("pcb"); }}>{text("view")}</button>
        <button type="button" className="btn" disabled={!current} onClick={download}>{text("download")}</button>
        {!current && applicable && <button type="button" className="btn ghost" onClick={build}>{text("remap")}</button>}
      </div>
      <details><summary>{text("notes")}</summary><p>{text("limits")}</p><a href={NAND_PACKAGE.datasheet} target="_blank" rel="noreferrer">{text("datasheet")}</a></details>
    </>}
    {error && <p className="cs-package-warning" role="alert">{text("error")}</p>}
  </details>;
}
