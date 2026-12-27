import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { instruction, mipsNets } from "./mips";

// Preview the same rising edges that Step visits. Never reset or tick the
// user's running machine in response to a render or a pointer preview.
export function programTrace(project: Project, observe?: (sim: Engine) => void) {
  return traceProgram(project, observe).addresses;
}

export function traceProgram(project: Project, observe?: (sim: Engine) => void) {
  const sim = new Engine();
  sim.compile(project, project.main);
  const nets = mipsNets(sim);
  const addresses: number[] = [];
  for (let cycle = 0; cycle < 128; cycle++) {
    const pc = sim.value(nets.pc, 32);
    if (pc.u) break;
    addresses.push(pc.v >>> 0);
    observe?.(sim);
    const ir = sim.value(nets.ir, 32);
    if (ir.u) break;
    const op = instruction(ir.v);
    // A branch back to itself cannot change any register. Include it once.
    if ((op.op === 4 || op.op === 5) && op.imm === -1) {
      const taken = sim.value(nets.take, 1);
      if (!taken.u && taken.v) return { addresses, finished: true };
    }
    if (cycle) sim.tick();
    sim.tick();
  }
  return { addresses, finished: false };
}
