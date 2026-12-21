import { assemble } from "../cpu8/asm";
import { failureText, runCpu } from "../cpu8/harness";
import { MiniBeta, type Step } from "../cpu8/sim";
import type { Project } from "../model/types";
import { crewRoutes } from "./crewRoutes";
import { controls } from "./consoleProgram";
import { columns, moveRun, startRun, type Run } from "./pixelRun";

export interface CrewBoard {
  map: string;
  inputs: number[];
  limit: number;
}

export interface CrewMission {
  id: string;
  starter: string;
  target: number;
  boards: CrewBoard[];
}

// The route carves a path through a scaffold. Charges mark the ends of slides.
// For gate courses, the high bit of each three-bit instruction flips the gate.
function lane(inputs: number[], route: number[], scaffold: number, gated = false): CrewBoard {
  const walls = [
    [1, 6, 10, 14, 16, 20, 24, 28, 29, 34, 38, 42],
    [2, 7, 10, 12, 14, 16, 19, 25, 29, 30, 32, 36, 40],
    [0, 3, 5, 11, 13, 15, 19, 25, 28, 32, 33, 34, 39, 41],
  ][scaffold]!;
  const map = Array.from<string>({ length: 45 }).fill(".");
  let pos = 22,
    bit = 1,
    limit = 0;
  map[pos] = "@";
  for (const packet of route) {
    if (packet & 4) {
      bit ^= 1;
      limit++;
    }
    const delta = [-columns, 1, columns, -1][packet & 3]!;
    const from = pos;
    while (
      pos + delta >= 0 &&
      pos + delta < map.length &&
      (Math.abs(delta) !== 1 || Math.floor(pos / columns) === Math.floor((pos + delta) / columns))
    ) {
      pos += delta;
      map[pos] = " ";
    }
    if (gated) map[from + delta] = String(bit);
    map[pos] = "*";
    limit++;
  }
  for (const wall of walls) if (map[wall] === ".") map[wall] = "#";
  return { inputs, map: map.join("").replaceAll(" ", "."), limit };
}

const campaign: CrewMission[] = [
  {
    id: "first",
    target: 2,
    starter: "LDI(2, R0)\nOUT(R0)",
    boards: [lane([], [1], 0), lane([], [1], 1), lane([], [1], 2)],
  },
  {
    id: "read",
    target: 2,
    starter: "LDI(1, R0)\nOUT(R0)",
    boards: [lane([1], [1], 0), lane([0], [0], 1), lane([3], [3], 2)],
  },
  {
    id: "mirror",
    target: 4,
    starter: "IN(R0)\nLDI(0, R1)\nXOR(R0, R1, R0)\nOUT(R0)",
    boards: [lane([2], [0], 2), lane([1], [3], 0), lane([3], [1], 1)],
  },
  {
    id: "turn",
    target: 4,
    starter: "IN(R0)\nADDC(R0, 1, R0)\nOUT(R0)",
    boards: [lane([0], [1], 1), lane([1], [2], 0), lane([3], [0], 2)],
  },
  {
    id: "loop",
    target: 5,
    starter: "LDI(2, R1)\nloop: IN(R0)\n  OUT(R0)\n  ADDC(R1, -1, R1)\n  BNE(R1, loop)",
    boards: [
      lane([1, 2, 3, 0], [1, 2, 3, 0], 0),
      lane([0, 3, 2, 1], [0, 3, 2, 1], 1),
      lane([3, 2, 1, 0], [3, 2, 1, 0], 2),
    ],
  },
  {
    id: "switch",
    target: 6,
    starter: "IN(R1)\nLDI(4, R0)\nOUT(R0)\nmove: IN(R0)\n  OUT(R0)",
    boards: [lane([0, 1], [5], 1, true), lane([1, 0], [0], 2, true), lane([0, 3], [7], 0, true)],
  },
  {
    id: "spin",
    target: 7,
    starter: "IN(R1)\nIN(R0)\nloop: OUT(R0)\n  ADDC(R1, -1, R1)\n  BNE(R1, loop)",
    boards: [lane([2, 3], [3, 0], 2), lane([3, 1], [1, 2, 3], 1), lane([5, 0], [0, 1, 2, 3, 0], 0)],
  },
  {
    id: "stop",
    target: 6,
    starter: "loop: IN(R0)\n  OUT(R0)\n  BR(loop)\ndone: HALT()",
    boards: [
      lane([1, 0, 255], [1, 0], 0),
      lane([2, 3, 0, 255], [2, 3, 0], 1),
      lane([0, 3, 2, 1, 0, 255], [0, 3, 2, 1, 0], 2),
    ],
  },
  {
    id: "night",
    target: 10,
    starter:
      "loop: IN(R0)\n  ADDC(R0, 1, R1)\n  BEQ(R1, done)\n  OUT(R0)\n  BR(loop)\ndone: HALT()",
    boards: [
      lane([5, 0, 255], [5, 0], 1, true),
      lane([2, 7, 0, 255], [2, 7, 0], 2, true),
      lane([4, 3, 6, 1, 255], [4, 3, 6, 1], 0, true),
    ],
  },
];

// The mastery courses have no scaffolding in the editor. Each is an
// independently replayable set of 18 routes with its own two records.
export const campaignLength = campaign.length;
const mastery = [
  { id: "unpack", target: 8 },
  { id: "rewind", target: 10 },
  { id: "vault", target: 14 },
];
export const crewMissions: CrewMission[] = [
  ...campaign,
  ...mastery.map(({ id, target }) => ({
    id,
    target,
    starter: "",
    boards: [0, 1, 2].map((i) => fieldBoard(id, i)),
  })),
];

const maxCycles = 128;
export type Fault = "starved" | "invalid" | "limit" | "cycles" | "cpu";
export interface CrewFrame {
  run: Run;
  registers: number[];
  read: number;
  outputs: number[];
  line?: number;
  step?: Step;
  nextPc?: number;
  fault?: Fault;
  detail?: string;
}
export interface CrewResult {
  lanes: CrewFrame[][];
  cycles: number;
  size: number;
  passed: boolean;
  error?: { line: number; message: string };
}

export function ready(board: CrewBoard): CrewFrame {
  return { run: startRun(0, [board.map]), registers: [0, 0, 0], read: 0, outputs: [] };
}
function simulate(board: CrewBoard, words: number[], lines: number[], cpu?: Project) {
  const machine = new MiniBeta(words, board.inputs);
  const frames = [ready(board)];
  // The harness verifies PC, reads and every emitted value against Mini-Beta.
  // Expose the reference registers while driving the robot from the chip's OUT.
  const hardware = cpu
    ? runCpu(cpu, words, board.inputs, "Signal Crew", { maxCycles, keep: maxCycles })
    : undefined;
  if (hardware && !hardware.pass) {
    const at = hardware.cycles[hardware.failure?.at ?? -1];
    frames.push({
      ...frames[0]!,
      fault: "cpu",
      detail: failureText(hardware),
      line: at && lines[at.want.pc],
    });
    return frames;
  }
  while (!machine.halted && machine.pc < words.length && machine.steps < maxCycles) {
    const step = machine.step();
    const hardwareStep = hardware?.cycles[machine.steps - 1];
    const out = hardwareStep
      ? hardwareStep.outen === 1 && hardwareStep.out !== "X"
        ? hardwareStep.out
        : undefined
      : step.out;
    const frame: CrewFrame = {
      ...frames.at(-1)!,
      registers: Array.from(machine.regs.slice(0, 3)),
      read: board.inputs.length - machine.inputs.length,
      line: lines[step.pc],
      step,
      nextPc: machine.pc,
    };
    if (machine.starved) frame.fault = "starved";
    else if (out !== undefined) {
      frame.outputs = [...frame.outputs, out];
      if (out > 4) frame.fault = "invalid";
      else if (frame.outputs.length > board.limit) frame.fault = "limit";
      else if (frame.run.bolts.length)
        frame.run = moveRun(frame.run, controls[out]!, undefined, [board.map]);
    }
    if (!frame.fault && machine.steps === maxCycles && !machine.halted && machine.pc < words.length)
      frame.fault = "cycles";
    frames.push(frame);
    if (frame.fault) break;
  }
  return frames;
}
export function runCrew(mission: CrewMission, source: string, cpu?: Project): CrewResult {
  const { words, lines, errors } = assemble(source);
  const lanes = mission.boards.map((board) => {
    if (errors.length || !words.length) return [ready(board)];
    try {
      return simulate(board, words, lines, cpu);
    } catch (error) {
      if (!cpu) throw error;
      const start = ready(board);
      return [start, { ...start, fault: "cpu" as const, detail: String(error) }];
    }
  });
  const cycles = Math.max(...lanes.map((l) => l.length - 1));
  const passed = lanes.every((lane) => !lane.at(-1)!.fault && !lane.at(-1)!.run.bolts.length);
  return { lanes, cycles, size: words.length, passed, error: errors[0] };
}

// Rotate the route and vary packet lengths and gate states. These public cases
// catch scripts that happen to fit the three starting boards. Players can
// inspect, replay and debug any trio before submitting a solution.
function fieldBoard(id: string, i: number) {
  const variant = i % 3;
  const dir = i % 4;
  const arc = (n: number, flags = 0) =>
    Array.from(
      { length: n },
      (_, step) => ((dir + step * (i % 8 >= 4 ? 3 : 1)) & 3) | (((flags >> step) & 1) << 2),
    );
  switch (id) {
    case "read":
      return lane([dir], [dir], variant);
    case "mirror": {
      const value = [0, 1, 3][i]!;
      return lane([value], [value ^ 2], variant);
    }
    case "turn":
      return lane([dir], [(dir + 1) & 3], variant);
    case "loop": {
      const start = [0, 1, 2, 3, 2, 0][i]!;
      const route = Array.from(
        { length: 4 },
        (_, j) => (start + j * (i === 1 || i > 3 ? 3 : 1)) & 3,
      );
      return lane(route, route, variant);
    }
    case "switch": {
      const bit = i % 2;
      const heading = [0, 1, 2, 3, 3, 2][i]!;
      return lane([bit, heading], [heading | ((1 - bit) << 2)], variant, true);
    }
    case "spin": {
      const [n, start] = [
        [2, 0],
        [2, 1],
        [2, 2],
        [3, 0],
        [3, 2],
        [3, 3],
        [4, 0],
        [4, 1],
        [4, 2],
        [4, 3],
        [5, 1],
        [5, 2],
      ][i]!;
      return lane(
        [n!, start!],
        Array.from({ length: n! }, (_, j) => (start! + j) & 3),
        variant,
      );
    }
    case "stop": {
      const route = arc((i % 5) + 1);
      return lane([...route, 255], route, variant);
    }
    case "night": {
      const route = arc(2 + ((i * 3) % 4), Math.floor(i / 4) + 1);
      return lane([...route, 255], route, variant, true);
    }
    case "unpack":
    case "rewind":
    case "vault": {
      const [packets, layout] = crewRoutes[id][i]!;
      const route = Array.from(packets, Number);
      const map = layout.replaceAll(" ", "");
      const limit = route.length + route.filter((v) => v & 4).length;
      if (id === "unpack") {
        const byte = route.reduce((n, v, k) => n | (v << (k * 2)), 0);
        return { map, limit, inputs: [byte] };
      }
      const inputs =
        id === "rewind" ? [route.length, ...route.reverse()] : [...route.reverse(), 255];
      return { map, limit, inputs };
    }
    default:
      throw new Error("Unexpected Signal Crew mission");
  }
}
export const crewSuites = crewMissions.map((mission, index) => {
  const fromScratch = index >= campaignLength;
  const rounds = fromScratch ? 5 : [0, 1, 1, 1, 2, 2, 4, 5, 5][index]!;
  const extra = Array.from({ length: rounds }, (_, round) => ({
    ...mission,
    boards: [0, 1, 2].map((n) => fieldBoard(mission.id, 3 * (round + Number(fromScratch)) + n)),
  }));
  return [mission, ...extra];
});

export function testCrew(index: number, source: string, cpu?: Project) {
  const runs = crewSuites[index]!.map((m) => runCrew(m, source, cpu));
  const cleared = runs
    .flatMap((r) => r.lanes)
    .filter((l) => !l.at(-1)!.fault && !l.at(-1)!.run.bolts.length).length;
  const firstMiss = runs.findIndex((r) => !r.passed);
  return {
    runs,
    cleared,
    firstMiss,
    passed: firstMiss < 0,
    size: runs[0]!.size,
    cycles: Math.max(...runs.map((r) => r.cycles)),
  };
}
