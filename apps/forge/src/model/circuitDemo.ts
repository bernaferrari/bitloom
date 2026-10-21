import type { Engine } from "../sim/engine";
import type { ViewMode } from "./types";

export const DEMO_MAX_TICKS = 512;
export const DEMO_MAX_STEPS = 128;
export const DEMO_MAX_INPUTS = 128;
export type DemoStep = { type: "input"; key: string; value: number } | { type: "ticks"; count: number };
export interface CircuitDemo {
  version: 1;
  view: ViewMode;
  initial: Record<string, number>;
  steps: DemoStep[];
}
const inputKinds = new Set(["switch", "button", "number"]);
const uint = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
const keyOk = (key: unknown): key is string => typeof key === "string" && !!key && key.length <= 256 && key !== "__proto__" && key !== "constructor" && key !== "prototype";

/** Validate untrusted link metadata before it can schedule simulator work. */
export function readCircuitDemo(value: unknown): CircuitDemo | null {
  if (!value || typeof value !== "object") return null;
  const demo = value as Partial<CircuitDemo>;
  if (demo.version !== 1 || !["2d", "iso", "3d", "pcb"].includes(demo.view ?? "") || !demo.initial || typeof demo.initial !== "object" || Array.isArray(demo.initial)) return null;
  const initial = Object.entries(demo.initial);
  if (initial.length > DEMO_MAX_INPUTS || initial.some(([key, value]) => !keyOk(key) || !uint(value))) return null;
  if (!Array.isArray(demo.steps) || !demo.steps.length || demo.steps.length > DEMO_MAX_STEPS) return null;
  let ticks = 0;
  for (const step of demo.steps) {
    if (!step || typeof step !== "object") return null;
    if (step.type === "ticks") {
      if (!Number.isInteger(step.count) || step.count < 1 || (ticks += step.count) > DEMO_MAX_TICKS) return null;
    } else if (step.type === "input") {
      if (!keyOk(step.key) || !Object.hasOwn(demo.initial, step.key) || !uint(step.value)) return null;
    } else return null;
  }
  return { version: 1, view: demo.view!, initial: Object.fromEntries(initial), steps: demo.steps.map((step) => step.type === "input"
    ? { type: "input", key: step.key, value: step.value }
    : { type: "ticks", count: step.count }) };
}

/** Canonical keys survive inspecting a chip; driven chip boundaries are absent from this node list. */
export function demoInputs(engine: Engine): Record<string, number> {
  return Object.fromEntries(engine.nodes.filter((node) => inputKinds.has(node.part.kind)).map((node) => [node.key, Number(node.state.value ?? 0) >>> 0]));
}

export function demoFitsEngine(engine: Engine, demo: CircuitDemo): boolean {
  const inputs = demoInputs(engine);
  const fits = (key: string, value: number) => {
    const node = engine.nodeByKey.get(key);
    if (!node || !inputKinds.has(node.part.kind)) return false;
    const width = node.def.geom(node.props).pins.find((pin) => pin.dir === "out")?.width ?? 1;
    return width >= 32 || value < 2 ** width;
  };
  return Object.keys(inputs).length === Object.keys(demo.initial).length
    && Object.entries(demo.initial).every(([key, value]) => Object.hasOwn(inputs, key) && fits(key, value)
      // A momentary button is released by reset. Held presses belong in the recorded sequence.
      && (engine.nodeByKey.get(key)?.part.kind !== "button" || value === 0))
    && demo.steps.every((step) => step.type !== "input" || fits(step.key, step.value));
}

/** Apply positions before reset so startup establishes signals without fabricated clock edges. */
export function resetDemo(engine: Engine, initial: Record<string, number>) {
  engine.setSlowmo(false);
  for (const [key, value] of Object.entries(initial)) engine.setNodeInput(key, value);
  engine.reset();
}

export function applyDemoStep(engine: Engine, step: DemoStep) {
  if (step.type === "input") engine.setNodeInput(step.key, step.value);
  else for (let index = 0; index < step.count; index++) engine.tick();
}

/** Consecutive clock edges compress without changing their order relative to user inputs. */
export function appendDemoTicks(steps: DemoStep[], count: number): DemoStep[] {
  if (!count) return steps;
  const last = steps.at(-1);
  return last?.type === "ticks" ? [...steps.slice(0, -1), { type: "ticks", count: last.count + count }] : [...steps, { type: "ticks", count }];
}
