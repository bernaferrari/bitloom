import { failureText, runCpu, words } from "../cpu8/harness";
import { chipBoundary } from "../model/library";
import type { PinRef } from "../model/types";
import type { getProgress } from "../state/storage";
import { installedBoard } from "./consoleHardware";
import { Words } from "./cpuSolutions";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import { referenceProject } from "./typicalScores";

type Progress = ReturnType<typeof getProgress>;
interface DemoFrame {
  pc: number;
  instruction: string;
  registers: number[];
  output?: number;
}
interface CpuDemo {
  frames: DemoFrame[];
  installed: string[];
  fault?: string;
}

const program = (seed: number) => `
  LDI(${seed}, R0)
  OUT(R0)
  ADD(R0, R0, R0)
  OUT(R0)
  ADD(R0, R0, R0)
  OUT(R0)
  ADD(R0, R0, R0)
  OUT(R0)
`;

// A straight-line teaching rig. The four real subcircuits execute LDI, ADD
// and OUT. There are no jumps or RAM accesses in this particular program.
function assembleRig(progress: Progress, installed: string[]) {
  const project = buildLevelProject({ ...levelById("minibeta")!, chips: [] });
  const main = project.circuits[project.main]!;
  const n = new Words();
  function socket(id: string) {
    const player = installedBoard(progress, id);
    const source = player ?? referenceProject(levelById(id)!);
    const board = source.circuits[source.main]!;
    // Private subcircuits from different chips can share a local id.
    const scoped = (key: string) => (key === source.main ? id : id + "_" + key);
    for (const [key, circuit] of Object.entries(source.circuits)) {
      project.circuits[scoped(key)] = {
        ...circuit,
        id: scoped(key),
        isChip: true,
        parts: circuit.parts.map((part) =>
          part.kind === "chip" && typeof part.props.circuit === "string"
            ? {
                ...part,
                props: { ...part.props, circuit: scoped(part.props.circuit) },
              }
            : part,
        ),
      };
    }
    if (player) installed.push(id);
    const part = n.add("chip", { circuit: id });
    const { inputs, outputs } = chipBoundary(board);
    return (label: string) => {
      const pin = [...inputs, ...outputs].find((p) => p.label === label);
      if (!pin) throw new Error(`${id} · ${label}`);
      return `${part}.${pin.partId}`;
    };
  }
  const control = socket("decode");
  const alu = socket("alu8");
  const regs = socket("regfile8");
  const pc = socket("pc8");
  const bits = n.split("io_INSTR.o", 16);
  const literal = n.merge(bits.slice(0, 8));
  const rc = n.merge(bits.slice(10, 12));
  n.merge(bits.slice(12), control("OP"));
  n.merge(bits.slice(8, 10), regs("RA"));
  n.wire(
    n.mux([n.merge(bits.slice(0, 2)), rc], control("RA2SEL"), 2),
    regs("RB"),
  );
  n.wire(rc, regs("WA"));
  n.wire(control("WERF"), regs("WE"));
  n.wire("io_CLK.o", regs("CLK"));
  n.wire(regs("A"), alu("A"));
  n.wire(n.mux([regs("B"), literal], control("BSEL"), 8), alu("B"));
  n.wire(control("ALUFN"), alu("FN"));
  n.wire(alu("Y"), regs("WD"));
  n.wire(literal, pc("LIT"));
  n.wire(regs("A"), pc("RA"));
  n.wire(n.k(0, 2), pc("PCSEL"));
  n.wire("io_RST.o", pc("RST"));
  n.wire("io_CLK.o", pc("CLK"));
  n.wire(pc("PC"), "io_PC.i");
  n.wire(regs("B"), "io_OUT.i");
  n.wire(control("MWR"), "io_OUTEN.i");
  n.wire(n.k(0, 1), "io_INRD.i");

  const end = (s: string): PinRef => {
    const dot = s.indexOf(".");
    return { part: s.slice(0, dot), pin: s.slice(dot + 1) };
  };
  for (const { k, kind, props, c, y } of n.parts)
    main.parts.push({ id: k, kind, props: props ?? {}, x: c * 8, y, rot: 0 });
  n.wires.forEach(([a, b], i) =>
    main.wires.push({ id: `w${i}`, from: end(a), to: end(b) }),
  );
  return project;
}

export function cpuDemo(progress: Progress, seed = 1): CpuDemo {
  const installed: string[] = [];
  try {
    const stage = ["minibeta", "memio", "loops", "breath"].find((id) =>
      installedBoard(progress, id),
    );
    const cpu = stage && installedBoard(progress, stage);
    if (stage) installed.push(stage);
    const rig = cpu || assembleRig(progress, installed);
    // The intermediate revisions support ADDC but not register-register ADD.
    const incremental = !!stage && stage !== "minibeta";
    const source = incremental
      ? program(seed).replaceAll("ADD(R0, R0, R0)", `ADDC(R0, ${seed}, R0)`)
      : program(seed);
    const run = runCpu(
      rig,
      words(source),
      [],
      incremental ? "Count" : "Double",
      { maxCycles: 8 },
    );
    if (!run.pass) return { installed, frames: [], fault: failureText(run) };

    // The CPU exposes no register probes. Each write targets R0 and the
    // immediately following OUT reads it back before anything can change it.
    const frames = run.cycles.map((cycle, i) => {
      const r0 = run.got[Math.floor(i / 2)]!;
      return {
        pc: Number(cycle.pc),
        instruction: cycle.text,
        registers: [r0, 0, 0, 0],
        ...(cycle.outen === 1 ? { output: r0 } : {}),
      };
    });
    return { frames, installed };
  } catch (error) {
    return { installed, frames: [], fault: String(error) };
  }
}
