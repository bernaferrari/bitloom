import type { Text } from "../i18n";
import { partBounds } from "../model/geometry";
import type { Circuit, Part, Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { uid } from "../state/store";
import { firstPixelCopy } from "./firstPixelCopy";

/** A small, editable signal-to-framebuffer journey, separate from scored campaign levels. */
export const FIRST_PIXEL_MAIN = "first_pixel";

export const FIRST_PIXEL_IDS = {
  signal: "fp_signal",
  light: "fp_light",
  x: "fp_x",
  y: "fp_y",
  write: "fp_write",
  screen: "fp_screen",
} as const;

export type FirstPixelStage = "light" | "extend" | "branch" | "store" | "complete";

export interface FirstPixelStep {
  id: "light" | "branch" | "store";
  title: Text;
  instruction: Text;
  learned: Text;
}

export const FIRST_PIXEL_COPY = {
  name: firstPixelCopy("name"),
  blurb: firstPixelCopy("blurb"),
  complete: firstPixelCopy("complete"),
  explore: firstPixelCopy("explore"),
} satisfies Record<string, Text>;

export const FIRST_PIXEL_STEPS: readonly FirstPixelStep[] = [
  { id: "light", title: firstPixelCopy("lightTitle"), instruction: firstPixelCopy("lightInstruction"), learned: firstPixelCopy("lightLearned") },
  { id: "branch", title: firstPixelCopy("branchTitle"), instruction: firstPixelCopy("branchInstruction"), learned: firstPixelCopy("branchLearned") },
  { id: "store", title: firstPixelCopy("storeTitle"), instruction: firstPixelCopy("storeInstruction"), learned: firstPixelCopy("storeLearned") },
];

/** Stable circuit identity survives save/reopen, renaming, and edits to the starter parts. */
export function isFirstPixelProject(project: Project): boolean {
  return project.main === FIRST_PIXEL_MAIN;
}

const lessonPart = (id: string, kind: string, x: number, y: number, label: string, props: Part["props"] = {}): Part => ({ id, kind, x, y, label, props, rot: 0 });
const displayIds: readonly string[] = [FIRST_PIXEL_IDS.x, FIRST_PIXEL_IDS.y, FIRST_PIXEL_IDS.write, FIRST_PIXEL_IDS.screen];

/** Presence also recognizes old, fully equipped saves and partially edited display apparatus. */
export function hasFirstPixelDisplay(circuit: Circuit): boolean {
  return circuit.parts.some((part) => displayIds.includes(part.id));
}

/** Introduce a ready-to-write display without replacing or rearranging the learner's first circuit. */
export function addFirstPixelDisplay(circuit: Circuit, project?: Project): Circuit {
  // Never silently repair or overwrite an apparatus that the learner has edited.
  if (hasFirstPixelDisplay(circuit)) return circuit;
  const p = FIRST_PIXEL_IDS;
  const apparatus = [
    lessonPart(p.x, "number", -9, -1, "X", { bits: 2 }),
    lessonPart(p.y, "number", -9, 2, "Y", { bits: 2 }),
    lessonPart(p.write, "button", -9, 11, "WRITE"),
    lessonPart(p.screen, "screen", 5, -2, "PIXELS", { res: 2, color: "mono" }),
  ];
  const geometryProject = project ?? { id: "lesson-layout", name: circuit.name, main: circuit.id, circuits: { [circuit.id]: circuit }, updatedAt: 0 };
  const existingBounds = circuit.parts.map((part) => partBounds(part, geometryProject));
  const addedBounds = apparatus.map((part) => partBounds(part, geometryProject));
  const overlaps = existingBounds.some((a) => addedBounds.some((b) => a.x < b.x + b.w + 2 && a.x + a.w + 2 > b.x && a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y));
  // An edited beginning may occupy the planned display area. Move only the new apparatus below it.
  const dy = overlaps ? Math.max(...existingBounds.map((bounds) => bounds.y + bounds.h)) + 4 - Math.min(...addedBounds.map((bounds) => bounds.y)) : 0;
  return {
    ...circuit,
    parts: [...circuit.parts, ...apparatus.map((part) => dy ? { ...part, y: part.y + dy } : part)],
    wires: [...circuit.wires,
      { id: "fp_w_x", from: { part: p.x, pin: "o" }, to: { part: p.screen, pin: "x" } },
      { id: "fp_w_y", from: { part: p.y, pin: "o" }, to: { part: p.screen, pin: "y" } },
      { id: "fp_w_write", from: { part: p.write, pin: "o" }, to: { part: p.screen, pin: "clk" } },
    ],
  };
}

export function buildFirstPixelProject(): Project {
  const p = FIRST_PIXEL_IDS;
  const circuit: Circuit = {
    id: FIRST_PIXEL_MAIN,
    name: "First pixel",
    parts: [
      lessonPart(p.signal, "switch", -22, -9, "SIGNAL"),
      lessonPart(p.light, "led", -9, -9, "LIGHT"),
    ],
    wires: [],
    notes: [],
  };
  return {
    id: uid("p_"),
    name: FIRST_PIXEL_COPY.name.en,
    main: circuit.id,
    circuits: { [circuit.id]: circuit },
    sandbox: true,
    updatedAt: Date.now(),
  };
}

/** Records a real light-on observation; keeps later steps stable when the learner flips back to 0. */
export interface FirstPixelWatch {
  lightSeen: boolean;
}

export const newFirstPixelWatch = (): FirstPixelWatch => ({ lightSeen: false });

export type FirstPixelRepair =
  | { kind: "missing"; name: string }
  | { kind: "address"; part: string; pin: "X" | "Y"; bits: number }
  | { kind: "write" | "enable" | "color"; part: string };

export interface FirstPixelObservation {
  stage: FirstPixelStage;
  completed: number;
  total: number;
  lightConnected: boolean;
  lightLit: boolean;
  colorConnected: boolean;
  writeConnected: boolean;
  color: number | null;
  cursor: { x: number; y: number } | null;
  /** A copy of the engine's actual framebuffer, row by row. */
  pixels: number[];
  painted: number;
  size: number;
  /** One concrete reason the current circuit cannot complete the next write. */
  repair: FirstPixelRepair | null;
}

/** Observes the actual engine and wiring. It never paints pixels or evaluates a second simulation. */
export function observeFirstPixel(engine: Engine, circuit: Circuit, watch: FirstPixelWatch): FirstPixelObservation {
  const p = FIRST_PIXEL_IDS;
  const exists = (id: string, kind: string) => circuit.parts.some((part) => part.id === id && part.kind === kind);
  const value = (id: string, pin: string, bits: number): number | null => {
    const net = engine.netAt(id, pin, "in");
    if (net < 0) return null;
    const { v, u } = engine.value(net, bits);
    return u ? null : v;
  };
  const signalNet = exists(p.signal, "switch") ? engine.netAt(p.signal, "o", "out") : -1;
  const lightConnected = exists(p.light, "led") && signalNet >= 0 && engine.netAt(p.light, "i", "in") === signalNet;
  const lightLit = lightConnected && value(p.light, "i", 1) === 1;
  const screen = exists(p.screen, "screen") ? engine.nodeByKey.get(p.screen) : undefined;
  const colorConnected = !!screen && signalNet >= 0 && engine.netAt(p.screen, "c", "in") === signalNet;
  const writeNet = exists(p.write, "button") ? engine.netAt(p.write, "o", "out") : -1;
  const writeConnected = !!screen && writeNet >= 0 && engine.netAt(p.screen, "clk", "in") === writeNet;
  const color = screen ? value(p.screen, "c", screen.props.color === "mono" ? 1 : 3) : null;
  const bits = Number(screen?.props.res ?? 2);
  const x = screen ? value(p.screen, "x", bits) : null;
  const y = screen ? value(p.screen, "y", bits) : null;
  const pixels = Array.from(screen?.state.fb ?? []);
  const painted = pixels.filter((pixel) => pixel !== 0).length;

  watch.lightSeen ||= lightLit;
  const displayIntroduced = hasFirstPixelDisplay(circuit);
  const starters = [
    [p.signal, "switch", "SIGNAL"], [p.light, "led", "LIGHT"],
    [p.x, "number", "X"], [p.y, "number", "Y"],
    [p.write, "button", "WRITE"], [p.screen, "screen", "PIXELS"],
  ] as const;
  const missing = starters.find(([id, kind]) => (displayIntroduced || !displayIds.includes(id)) && !exists(id, kind));
  let repair: FirstPixelRepair | null = missing ? { kind: "missing", name: missing[2] } : null;
  if (!repair && screen) {
    if (screen.props.color !== "mono") repair = { kind: "color", part: p.screen };
    // Report address problems when they become relevant, after the signal has reached the screen.
    else if (watch.lightSeen && lightConnected && colorConnected) {
      const invalidAddress = (["x", "y"] as const).find((pin) => {
        const net = engine.netAt(p.screen, pin, "in");
        return net < 0 || engine.netWidth[net] !== bits || value(p.screen, pin, bits) === null;
      });
      if (invalidAddress) repair = { kind: "address", part: p.screen, pin: invalidAddress === "x" ? "X" : "Y", bits };
      else if (!writeConnected) repair = { kind: "write", part: p.screen };
      else {
        const enableNet = engine.netAt(p.screen, "we", "in");
        // WE has a real pull-up; an unconnected enable pin is ready to write.
        const enable = enableNet < 0 ? 1 : value(p.screen, "we", 1);
        if (enable !== 1) repair = { kind: "enable", part: p.screen };
      }
    }
  }
  // WE may legitimately return to 0 after a successful write (for example, when driven by WRITE).
  // Observe the stored pixel as success rather than requiring enable to remain continuously high.
  const blocked = repair && repair.kind !== "enable";
  const stage: FirstPixelStage = !watch.lightSeen || !lightConnected ? "light" : !displayIntroduced ? "extend" : !colorConnected ? "branch" : blocked || painted === 0 ? "store" : "complete";
  return {
    stage,
    completed: stage === "light" ? 0 : stage === "extend" || stage === "branch" ? 1 : stage === "store" ? 2 : 3,
    total: FIRST_PIXEL_STEPS.length,
    lightConnected,
    lightLit,
    colorConnected,
    writeConnected,
    color,
    cursor: x === null || y === null ? null : { x, y },
    pixels,
    painted,
    size: 1 << bits,
    repair,
  };
}
