import type { Lanes } from "../model/vectorLanes";
import type { Project } from "../model/types";
import { uid } from "../state/store";
import { attachGraphics, computerExamples } from "./pixelComputer";
import { defaultKernel, waveform } from "./pixelProgram";
import { buildRV } from "./rvHardware";
import { programRV, isRV, nativeRV } from "./rvProgram";

// Use the same instruction cache and decoder as the standalone CPU. The
// memory port goes to the GPU's shared-memory arbiter instead of private RAM.
export function rvUpload(rows: number[], native = true) {
  const program = rows.flatMap((mask, y) => {
    const code = ["# Row " + y];
    if (mask <= 2047) code.push("addi x8, x0, " + mask);
    else if (native) {
      code.push("lui x8, " + ((mask + 2048) >>> 12), "addi x8, x8, " + ((mask << 20) >> 20));
    } else {
      code.push("addi x8, x0, " + (mask >>> 5));
      for (let i = 0; i < 5; i++) code.push("add x8, x8, x8");
      code.push("addi x8, x8, " + (mask & 31));
    }
    return [...code, "sw x8, " + 4 * y + "(x0)"];
  });
  return [
    ...program,
    "# Start the display",
    "addi x8, x0, 1",
    "sw x8, 64(x0)",
    "lw x9, 0(x0)",
    "lw x10, 4(x0)",
    "halt",
  ].join("\n");
}
export function buildRVGraphics(width: Lanes = 16, cpu?: Project) {
  if (cpu && (cpu.main !== "main" || !isRV(cpu))) throw Error("Open the RISC-V CPU first.");
  const source = rvUpload(waveform, !cpu || nativeRV(cpu));
  const p = cpu ? programRV(structuredClone(cpu), source) : buildRV(source);
  if (cpu) {
    p.id = uid("p_");
    p.updatedAt = Date.now();
  } else computerExamples.add(p);
  attachGraphics(p, defaultKernel, width);
  p.name = "RISC-V + vector GPU";
  p.circuits.main!.name = "RISC-V CPU";
  p.circuits.computer!.name = p.name;
  return p;
}
