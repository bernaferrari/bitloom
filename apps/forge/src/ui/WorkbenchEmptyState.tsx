import { openPartPicker } from "../canvas/place";
import { starterCircuit } from "../game/examples";
import { levelById } from "../game/levels";
import { commit, editor, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "./icons";
import { useT } from "./useT";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import "./workbenchEntry.css";

export function WorkbenchEmptyState() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const placing = useStore(editor, (s) => s.placing);
  const locale = useStore(editor, (s) => s.locale);
  const view = useStore(editor, (s) => s.view);
  const starterHint = useId();
  const circuit = project.circuits[active];
  if (!circuit || circuit.parts.length || circuit.notes.length || levelById(project.levelId) || placing) return null;
  const text = (key: Parameters<typeof workbenchEntryCopy>[1]) => workbenchEntryCopy(locale, key);
  const addStarter = () => {
    const current = editor.get();
    const target = current.project.circuits[current.active];
    // A repeated click or queued activation must never seed another sheet or duplicate a starter.
    if (current.screen !== "editor" || current.project.id !== project.id || current.active !== active || current.view !== view || !target || target.parts.length || target.notes.length || levelById(current.project.levelId) || current.placing || current.quickAdd) return;
    const starter = starterCircuit();
    commit((sheet) => ({ ...sheet, parts: [...sheet.parts, ...starter.parts], wires: [...sheet.wires, ...starter.wires] }));
    requestFit();
  };
  return <section className="empty cs-workbench-welcome" aria-label={text("title")}>
    <span className="cs-workbench-welcome-mark" aria-hidden="true"><I.wire size={28} /></span>
    <h3>{text("title")}</h3>
    <p>{text("body")}</p>
    <button className="btn primary cs-workbench-add" type="button" aria-label={t("tool.add")} aria-keyshortcuts="/" onClick={openPartPicker}><I.plus size={17} aria-hidden="true" />{t("tool.add")}<kbd aria-hidden="true">/</kbd></button>
    {view === "2d" && <span className="cs-workbench-canvas-hint">{text("canvasHint")}</span>}
    <div className="cs-workbench-starter">
      <button className="btn ghost cs-workbench-starter-action" type="button" aria-label={text("starter")} aria-describedby={starterHint} onClick={addStarter}>
        <StarterSketch />
        <span><strong>{text("starter")}</strong><small id={starterHint}>{text("starterHint")}</small></span>
        <I.chevron size={16} aria-hidden="true" />
      </button>
    </div>
  </section>;
}
import { useId } from "react";

/** The starter's actual four-part topology, drawn as a quiet, noninteractive preview. */
function StarterSketch() {
  return <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
    <path className="cs-workbench-sketch-wire" d="M32 11H50V20H62M32 43H50V32H62M92 27H113" />
    <rect className="cs-workbench-sketch-part" x={12} y={4} width={20} height={14} rx={7} />
    <rect className="cs-workbench-sketch-part" x={12} y={36} width={20} height={14} rx={7} />
    <circle className="cs-workbench-sketch-switch" cx={18} cy={11} r={4} />
    <circle className="cs-workbench-sketch-switch" cx={18} cy={43} r={4} />
    <path className="cs-workbench-sketch-gate" d="M62 12H77A15 15 0 0 1 77 42H62Z" />
    <circle className="cs-workbench-sketch-part" cx={120} cy={27} r={7} />
    <text x={1} y={15}>A</text><text x={1} y={47}>B</text><text x={117} y={49}>Y</text>
    <text className="cs-workbench-sketch-label" x={66} y={30}>AND</text>
  </svg>;
}
