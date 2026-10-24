import { useId, type ReactNode } from "react";
import { starterCircuit } from "../game/examples";
import { levelById } from "../game/levels";
import type { Circuit, Part } from "../model/types";
import { commit, editor, requestFit } from "../state/editor";
import { getProgress } from "../state/storage";
import { uid, useStore } from "../state/store";
import { I } from "./icons";
import { workbenchEntryCopy } from "./workbenchEntryCopy";
import "./workbenchEntry.css";

type Starter = Pick<Circuit, "parts" | "wires"> & {
  /** Chips the starter brings along (your own, from the puzzles), added to the project. */
  circuits?: Record<string, Circuit>;
  /** Parts to select once it is down, so the next gesture (⌘G, Repeat) is one keystroke away. */
  select?: string[];
};

function wired(parts: Omit<Part, "id" | "rot" | "props">[], links: [number, string, number, string][]): Starter {
  const placed: Part[] = parts.map((part) => ({ ...part, id: uid("n_"), rot: 0, props: {} }));
  return {
    parts: placed,
    wires: links.map(([from, fromPin, to, toPin]) => ({ id: uid("w_"), from: { part: placed[from]!.id, pin: fromPin }, to: { part: placed[to]!.id, pin: toPin } })),
  };
}

const lampStarter = () => wired([{ kind: "switch", x: -8, y: -1, label: "A" }, { kind: "led", x: 2, y: -1, label: "Y" }], [[0, "o", 1, "i"]]);
const blinkStarter = () => wired([{ kind: "clock", x: -8, y: -1 }, { kind: "led", x: 2, y: -1, label: "Y" }], [[0, "o", 1, "i"]]);

/* ---------- After the blueprint arc: starters that use the loop you just learned ---------- */

/** The chip you built and upgraded in the blueprint arc, with every chip it needs, or null before the arc. */
export function arcChip(): { id: string; name: string; circuits: Record<string, Circuit> } | null {
  const progress = getProgress();
  const solved = progress.upgrade ?? progress.repeat4 ?? progress.chipit;
  if (!solved) return null;
  const main = solved.circuits[solved.main];
  const uses = new Map<string, number>();
  for (const part of main?.parts ?? []) if (part.kind === "chip") uses.set(String(part.props.circuit), (uses.get(String(part.props.circuit)) ?? 0) + 1);
  const id = [...uses.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const chip = id ? solved.circuits[id] : undefined;
  if (!id || !chip?.isChip) return null;
  const circuits = Object.fromEntries(Object.entries(solved.circuits).filter(([key, circuit]) => key !== solved.main && circuit.isChip));
  return { id, name: chip.name, circuits };
}

/** One copy of your own adder chip, selected: Repeat ×8 makes an 8-bit adder. */
const adderStarter = (chip: NonNullable<ReturnType<typeof arcChip>>) => (): Starter => {
  const part: Part = { id: uid("n_"), kind: "chip", x: -4, y: -4, rot: 0, props: { circuit: chip.id } };
  return { parts: [part], wires: [], circuits: chip.circuits, select: [part.id] };
};
/** A clock counting on a hex digit: memory and a display, already running. */
const counterStarter = (): Starter => {
  const placed: Part[] = [
    { id: uid("n_"), kind: "clock", x: -14, y: 0, rot: 0, props: {} },
    { id: uid("n_"), kind: "counter", x: -4, y: -2, rot: 0, props: { bits: 4 } },
    { id: uid("n_"), kind: "hex", x: 8, y: -4, rot: 0, props: {} },
  ];
  const [clock, counter, hex] = placed as [Part, Part, Part];
  return {
    parts: placed,
    wires: [
      { id: uid("w_"), from: { part: clock.id, pin: "o" }, to: { part: counter.id, pin: "clk" } },
      { id: uid("w_"), from: { part: counter.id, pin: "q" }, to: { part: hex.id, pin: "i" } },
    ],
  };
};
/** A half adder from two gates, the gates already selected: one ⌘G away from your next chip. */
const halfStarter = (): Starter => {
  const starter = wired(
    [
      { kind: "switch", x: -14, y: -4, label: "A" },
      { kind: "switch", x: -14, y: 2, label: "B" },
      { kind: "xor", x: -3, y: -5 },
      { kind: "and", x: -3, y: 1 },
      { kind: "led", x: 8, y: -4, label: "S" },
      { kind: "led", x: 8, y: 2, label: "C" },
    ],
    [[0, "o", 2, "i0"], [1, "o", 2, "i1"], [0, "o", 3, "i0"], [1, "o", 3, "i1"], [2, "o", 4, "i"], [3, "o", 5, "i"]],
  );
  return { ...starter, select: [starter.parts[2]!.id, starter.parts[3]!.id] };
};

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
    commit(
      (sheet, current) => ({
        ...current,
        circuits: { ...starter.circuits, ...current.circuits, [sheet.id]: { ...sheet, parts: [...sheet.parts, ...starter.parts], wires: [...sheet.wires, ...starter.wires] } },
      }),
      starter.select ? { selection: starter.select } : {},
    );
    requestFit();
  };
  const chip = arcChip();
  if (chip) return <LoopWelcome chip={chip} onStart={addStarter} onAllParts={onAllParts} />;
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

/**
 * After the blueprint arc, a blank board is a place to use the loop: three starters that each end
 * one gesture away from it (Repeat your adder, make a chip, run a clock), and your chips come along.
 */
function LoopWelcome({ chip, onStart, onAllParts }: { chip: NonNullable<ReturnType<typeof arcChip>>; onStart: (build: () => Starter) => void; onAllParts?: () => void }) {
  const locale = useStore(editor, (s) => s.locale);
  const ids = [useId(), useId(), useId()];
  const text = (key: Parameters<typeof workbenchEntryCopy>[1], vars?: Record<string, string>) => workbenchEntryCopy(locale, key, vars);
  const starters: { key: string; label: string; hint: string; art: ReactNode; build: () => Starter }[] = [
    { key: "adder8", label: text("adder8"), hint: text("adder8Hint", { name: chip.name }), art: <RepeatSketch />, build: adderStarter(chip) },
    { key: "half", label: text("halfChip"), hint: text("halfChipHint"), art: <HalfSketch />, build: halfStarter },
    { key: "count", label: text("counter"), hint: text("counterHint"), art: <CounterSketch />, build: counterStarter },
  ];
  return (
    <section className="empty cs-workbench-welcome" aria-label={text("loopTitle")}>
      <LoopArt />
      <h3>{text("loopTitle")}</h3>
      <p>{text("loopBody")}</p>
      <div className="cs-workbench-starter" role="group" aria-label={text("loopTry")}>
        <span className="cs-workbench-or">{text("loopTry")}</span>
        <div className="cs-workbench-starters">
          {starters.map((starter, i) => (
            <button key={starter.key} className="cs-workbench-starter-action" type="button" aria-label={starter.label} aria-describedby={ids[i]} onClick={() => onStart(starter.build)}>
              {starter.art}
              <strong>{starter.label}</strong>
              <small id={ids[i]}>{starter.hint}</small>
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

/** Three copies of one chip, chained: the loop in one picture. */
function LoopArt() {
  return (
    <svg className="cs-workbench-art" viewBox="0 0 200 72" aria-hidden="true" focusable="false">
      <path className="cs-workbench-art-wire" d="M60 22H70V50H80M120 50H130V22H140" />
      <rect className="cs-workbench-loop-chip" x={20} y={8} width={40} height={28} rx={5} />
      <rect className="cs-workbench-loop-chip" x={80} y={36} width={40} height={28} rx={5} />
      <rect className="cs-workbench-loop-chip" x={140} y={8} width={40} height={28} rx={5} />
      <text className="cs-workbench-loop-glyph" x={40} y={26}>FA</text>
      <text className="cs-workbench-loop-glyph" x={100} y={54}>FA</text>
      <text className="cs-workbench-loop-glyph" x={160} y={26}>FA</text>
    </svg>
  );
}

function RepeatSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <path className="cs-workbench-sketch-wire" d="M66 18V22M66 34V38" />
      <rect className="cs-workbench-sketch-part" x={48} y={4} width={36} height={14} rx={3} />
      <rect className="cs-workbench-sketch-part cs-workbench-sketch-ghost" x={48} y={22} width={36} height={12} rx={3} />
      <rect className="cs-workbench-sketch-part cs-workbench-sketch-ghost" x={48} y={38} width={36} height={12} rx={3} />
      <text className="cs-workbench-sketch-label" x={58} y={14}>FA</text>
      <text className="cs-workbench-sketch-label" x={92} y={40}>×8</text>
    </svg>
  );
}

function HalfSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <rect className="cs-workbench-sketch-select" x={40} y={3} width={52} height={48} rx={6} />
      <path className="cs-workbench-sketch-gate" d="M50 8H62A10 10 0 0 1 62 24H50Z" />
      <path className="cs-workbench-sketch-gate" d="M50 30H62A10 10 0 0 1 62 46H50Z" />
      <path className="cs-workbench-sketch-wire" d="M20 16H50M20 38H50M72 16H110M72 38H110" />
      <text className="cs-workbench-sketch-label" x={98} y={30}>⌘G</text>
    </svg>
  );
}

function CounterSketch() {
  return (
    <svg className="cs-workbench-starter-sketch" viewBox="0 0 132 54" aria-hidden="true" focusable="false">
      <path className="cs-workbench-sketch-wire" d="M38 27H52M80 27H94" />
      <rect className="cs-workbench-sketch-part" x={8} y={18} width={30} height={18} rx={3} />
      <path className="cs-workbench-sketch-wave" d="M13 31V23H19V31H25V23H31V31H34" />
      <rect className="cs-workbench-sketch-part" x={52} y={14} width={28} height={26} rx={3} />
      <rect className="cs-workbench-sketch-display" x={94} y={10} width={28} height={34} rx={3} />
      <text className="cs-workbench-sketch-digit" x={102} y={34}>7</text>
    </svg>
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
