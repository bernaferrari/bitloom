import { useId, type ReactNode } from "react";
import { starterCircuit } from "../game/examples";
import { levelById } from "../game/levels";
import type { Circuit, Part } from "../model/types";
import { commit, editor, requestFit } from "../state/editor";
import { uid, useStore } from "../state/store";
import { I } from "./icons";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import "./workbenchEntry.css";

type Starter = Pick<Circuit, "parts" | "wires">;

function wired(parts: Omit<Part, "id" | "rot" | "props">[], links: [number, string, number, string][]): Starter {
  const placed: Part[] = parts.map((part) => ({ ...part, id: uid("n_"), rot: 0, props: {} }));
  return {
    parts: placed,
    wires: links.map(([from, fromPin, to, toPin]) => ({ id: uid("w_"), from: { part: placed[from]!.id, pin: fromPin }, to: { part: placed[to]!.id, pin: toPin } })),
  };
}

const lampStarter = () => wired([{ kind: "switch", x: -8, y: -1, label: "A" }, { kind: "led", x: 2, y: -1, label: "Y" }], [[0, "o", 1, "i"]]);
const blinkStarter = () => wired([{ kind: "clock", x: -8, y: -1 }, { kind: "led", x: 2, y: -1, label: "Y" }], [[0, "o", 1, "i"]]);

/** A blank free-build sheet invites one action: put a switch and a light down, or open a tiny starter. */
export function WorkbenchEmptyState({ onAllParts }: { onAllParts?: () => void } = {}) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const placing = useStore(editor, (s) => s.placing);
  const locale = useStore(editor, (s) => s.locale);
  const view = useStore(editor, (s) => s.view);
  const lampHint = useId();
  const andHint = useId();
  const blinkHint = useId();
  const circuit = project.circuits[active];
  if (!circuit || circuit.parts.length || circuit.notes.length || levelById(project.levelId) || placing) return null;
  const text = (key: Parameters<typeof workbenchEntryCopy>[1]) => workbenchEntryCopy(locale, key);
  const addStarter = (build: () => Starter) => {
    const current = editor.get();
    const target = current.project.circuits[current.active];
    // A repeated click or queued activation must never seed another sheet or duplicate a starter.
    if (current.screen !== "editor" || current.project.id !== project.id || current.active !== active || current.view !== view || !target || target.parts.length || target.notes.length || levelById(current.project.levelId) || current.placing || current.quickAdd) return;
    const starter = build();
    commit((sheet) => ({ ...sheet, parts: [...sheet.parts, ...starter.parts], wires: [...sheet.wires, ...starter.wires] }));
    requestFit();
  };
  const starters: { key: string; label: string; hint: string; hintId: string; art: ReactNode; build: () => Starter }[] = [
    { key: "lamp", label: text("lamp"), hint: text("lampHint"), hintId: lampHint, art: <LampSketch />, build: lampStarter },
    { key: "and", label: text("andShort"), hint: text("andHint"), hintId: andHint, art: <StarterSketch />, build: starterCircuit },
    { key: "blink", label: text("blink"), hint: text("blinkHint"), hintId: blinkHint, art: <BlinkSketch />, build: blinkStarter },
  ];
  return (
    <section className="empty cs-workbench-welcome" aria-label={text("title")}>
      <WelcomeArt />
      <h3>{text("title")}</h3>
      <p>{text("body")}</p>
      <div className="cs-workbench-starter" role="group" aria-label={text("orTry")}>
        <span className="cs-workbench-or">{text("orTry")}</span>
        <div className="cs-workbench-starters">
          {starters.map((starter) => (
            <button
              key={starter.key}
              className="cs-workbench-starter-action"
              type="button"
              aria-label={starter.key === "and" ? text("starter") : starter.label}
              aria-describedby={starter.hintId}
              onClick={() => addStarter(starter.build)}
            >
              {starter.art}
              <strong>{starter.label}</strong>
              <small id={starter.hintId}>{starter.hint}</small>
            </button>
          ))}
        </div>
      </div>
      {onAllParts && (
        <button className="btn ghost cs-workbench-browse" type="button" onClick={onAllParts}>
          <I.grid size={16} aria-hidden="true" />
          {text("browse")}
        </button>
      )}
    </section>
  );
}

/** A lit switch feeding a lit bulb: the whole idea of the tool in one picture. */
function WelcomeArt() {
  return (
    <svg className="cs-workbench-art" viewBox="0 0 200 72" aria-hidden="true" focusable="false">
      <path className="cs-workbench-art-wire" d="M66 36H138" />
      <rect className="cs-workbench-art-switch" x={14} y={22} width={52} height={28} rx={14} />
      <circle className="cs-workbench-art-knob" cx={52} cy={36} r={10} />
      <circle className="cs-workbench-art-glow" cx={160} cy={36} r={26} />
      <circle className="cs-workbench-art-bulb" cx={160} cy={36} r={18} />
      <circle className="cs-workbench-art-pin" cx={66} cy={36} r={3.5} />
      <circle className="cs-workbench-art-pin" cx={138} cy={36} r={3.5} />
    </svg>
  );
}

function LampSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <path className="cs-workbench-sketch-wire" d="M42 27H100" />
      <rect className="cs-workbench-sketch-part" x={14} y={18} width={28} height={18} rx={9} />
      <circle className="cs-workbench-sketch-switch" cx={23} cy={27} r={5} />
      <circle className="cs-workbench-sketch-part" cx={110} cy={27} r={10} />
    </svg>
  );
}

function BlinkSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <path className="cs-workbench-sketch-wire" d="M46 27H100" />
      <rect className="cs-workbench-sketch-part" x={12} y={15} width={34} height={24} rx={4} />
      <path className="cs-workbench-sketch-wave" d="M18 32V22H24V32H30V22H36V32H40" />
      <circle className="cs-workbench-sketch-part" cx={110} cy={27} r={10} />
    </svg>
  );
}

/** The starter's actual four-part topology, drawn as a quiet, noninteractive preview. */
function StarterSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <path className="cs-workbench-sketch-wire" d="M32 11H50V20H62M32 43H50V32H62M92 27H113" />
      <rect className="cs-workbench-sketch-part" x={12} y={4} width={20} height={14} rx={7} />
      <rect className="cs-workbench-sketch-part" x={12} y={36} width={20} height={14} rx={7} />
      <circle className="cs-workbench-sketch-switch" cx={18} cy={11} r={4} />
      <circle className="cs-workbench-sketch-switch" cx={18} cy={43} r={4} />
      <path className="cs-workbench-sketch-gate" d="M62 12H77A15 15 0 0 1 77 42H62Z" />
      <circle className="cs-workbench-sketch-part" cx={120} cy={27} r={7} />
      <text className="cs-workbench-sketch-label" x={66} y={30}>AND</text>
    </svg>
  );
}
