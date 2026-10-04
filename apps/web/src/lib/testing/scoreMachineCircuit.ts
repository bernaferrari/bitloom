/** Test-only real gate circuits for engine and browser journey proofs. */
import { createComponentId, createWireId } from "@signal-foundry/core";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { counter4TextbookPlan } from "../firstHour";

export type ScoreMachineCircuitFault = "none" | "free-running" | "gated-clock" | "reset-ignored" | "pause-clears" | "reset-needs-enable" | "fake";

export function scoreMachineCircuit(stage: "counter" | "display" | "controls", fault: ScoreMachineCircuitFault = "none") {
  const component = (typeId: string, x: number, y: number, label?: string): YComponent => ({ id: createComponentId(), typeId, x, y, label: label ?? "", rotation: 0 });
  const io = [component("C-INPUT", 80, 300, "CLK"), ...[106, 206, 306, 426].map((y, bit) => component("C-LED", 560, y, `Q${bit}`))];
  const plan = counter4TextbookPlan(io)!;
  const components = [...io, ...plan.places.map((c) => component(c.typeId, c.x, c.y, c.label))];
  if (stage !== "counter") components.push(component("C-HEXDIG", 800, 200, "Count"));
  const wires: YWire[] = [];
  const connect = (start: { x: number; y: number }, end: { x: number; y: number }) => wires.push({ id: createWireId(), points: [start.x, start.y, end.x, end.y] });
  const en = { x: 728, y: 864 }; const reset = { x: 728, y: 1014 };
  if (stage === "controls") components.push(component("C-INPUT", 700, 850, "EN"), component("C-INPUT", 700, 1000, "RESET"), component("C-NOT", 900, 1100));
  const resetActive = fault === "reset-needs-enable" ? { x: 898, y: 1320 } : reset;
  if (fault === "reset-needs-enable") {
    components.push(component("C-AND", 850, 1300));
    connect(reset, { x: 850, y: 1312 }); connect(en, { x: 850, y: 1328 });
  }
  if (stage === "controls") connect(resetActive, { x: 900, y: 1114 });
  const clock = fault === "gated-clock" ? { x: 1048, y: 1420 } : { x: 108, y: 314 };
  if (fault === "gated-clock") {
    components.push(component("C-AND", 1000, 1400));
    connect({ x: 108, y: 314 }, { x: 1000, y: 1412 }); connect(en, { x: 1000, y: 1428 });
  }
  for (const points of plan.wires) {
    const [start, end] = points;
    if (stage === "controls" && end!.x === 400 && [112, 212, 312, 432].includes(end!.y) && fault !== "free-running" && fault !== "gated-clock") {
      const bit = [112, 212, 312, 432].indexOf(end!.y);
      const y = 600 + bit * 150;
      components.push(component("C-MUX2", 1000, y), component("C-AND", 1100, y));
      connect(fault === "pause-clears" ? reset : { x: 456, y: [120, 220, 320, 440][bit]! }, { x: 1000, y: y + 10 });
      connect(start!, { x: 1000, y: y + 22 }); connect(en, { x: 1000, y: y + 34 });
      connect({ x: 1052, y: y + 22 }, { x: 1100, y: y + 12 });
      connect(fault === "reset-ignored" ? en : { x: 940, y: 1114 }, { x: 1100, y: y + 28 });
      connect(fault === "reset-ignored" ? { x: 1052, y: y + 22 } : { x: 1148, y: y + 20 }, end!);
    } else if (end!.x === 400 && [128, 228, 328, 448].includes(end!.y)) connect(clock, end!);
    else if (!(fault === "fake" && end!.x === 560)) connect(start!, end!);
  }
  io.slice(1).forEach((output, bit) => {
    if (fault === "fake") connect(en, { x: output.x, y: output.y + 14 });
    if (stage !== "counter") connect({ x: output.x, y: output.y + 14 }, { x: 800, y: 238 - 10 * bit });
  });
  return { components, wires };
}
