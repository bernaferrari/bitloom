import { arrayExamples, type CoreCount } from "./labMarkers";
import { chipGeom } from "../model/library";
import type { Circuit, Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { buildPipelineCpu, pipelineExamples } from "./pipelineCpu";

export { coreCounts } from "./labMarkers";
export type { CoreCount } from "./labMarkers";
export { arrayExamples } from "./labMarkers";
export const taps = [
  { id: "EX", stage: "alu", pin: "Y", label: "Execute" },
  { id: "MEM", stage: "memory", pin: "VALUE", label: "Memory" },
  { id: "WB", stage: "commit", pin: "WV", label: "Write back" },
] as const;

export function isCoreArray(p: Project) {
  return (
    p.main === "lockstep" &&
    p.circuits.main?.glyph === "MIPS" &&
    taps.every((tap) =>
      p.circuits.main!.parts.some(
        (p) => p.id === tap.id && p.kind === "probe" && p.props.bits === 32,
      ),
    ) &&
    p.circuits[p.main]!.parts.filter(
      (part) => part.kind === "chip" && part.props.circuit === "main",
    ).length >= 2
  );
}

// One editable design, separate state at every placement. The probes are
// ordinary output ports so all reported values come from the simulated wires.
export function buildCoreArray(count: CoreCount | 64 | 128) {
  const p = buildPipelineCpu();
  pipelineExamples.delete(p);
  if (count !== 64 && count !== 128) arrayExamples.set(p, count);
  const core = p.circuits[p.main]!;
  core.name = "MIPS";
  core.glyph = "MIPS";
  core.color = "#315cc6";
  core.isChip = true;
  for (const { id, stage, pin } of taps) {
    const part = core.parts.find((q) => q.id === stage)!;
    const geometry = chipGeom(p.circuits[stage]!, p);
    // Keep the display and its label clear of the interstage buses.
    core.parts.push({
      id,
      kind: "probe",
      label: id,
      props: { bits: 32, format: "dec" },
      x: part.x + geometry.w + 6,
      y: part.y - 11,
      rot: 0,
    });
    core.wires.push({ id: "tap" + id, from: { part: stage, pin }, to: { part: id, pin: "i" } });
  }
  core.pinOrder = { inputs: [], outputs: taps.map((t) => t.id) };
  const columns = count === 128 ? 16 : count >= 32 ? 8 : count >= 8 ? 4 : 2;
  const board: Circuit = {
    id: "lockstep",
    name: "Core array",
    wires: [],
    notes: [],
    parts: Array.from({ length: count }, (_, i) => ({
      id: "cpu" + (i + 1),
      kind: "chip",
      label: "Core " + (i + 1),
      props: { circuit: core.id },
      x: (i % columns) * 20,
      y: Math.floor(i / columns) * 18,
      rot: 0,
    })),
  };
  p.circuits[board.id] = board;
  p.main = board.id;
  p.name = count + " MIPS cores";
  return p;
}

export function coreWord(sim: Engine, net: number) {
  const signal = sim.value(net, 32);
  return signal.u ? "?" : String(signal.v | 0);
}

export const faultCycle = 52;
const risingEdge = (cycle: number) => 2 * cycle - 1;
// Flip one bit just before the first load. No document changes or mock traces.
export function runCoreExperiment(sim: Engine, count: CoreCount | 64 | 128) {
  sim.reset();
  while (sim.ticks < risingEdge(faultCycle)) sim.tick();
  const key = "cpu" + count + "/memory/mem/ram";
  const word = sim.nodeByKey.get(key)?.state.mem?.[0];
  if (word === undefined || !sim.pokeMemory(key, 0, (word ^ 1) >>> 0)) return false;
  while (sim.ticks < risingEdge(faultCycle + 2)) sim.tick();
  return true;
}
