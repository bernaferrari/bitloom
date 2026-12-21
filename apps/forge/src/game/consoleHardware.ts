import type { Project } from "../model/types";
import { levelById } from "./levels";
import { runLevel, type CaseResult } from "./runner";
import { repairProject, repairRows } from "./repairAdder";
import type { Locale } from "../i18n";
import type { getProgress } from "../state/storage";

type Progress = ReturnType<typeof getProgress>;
export function installedBoard(progress: Progress, id: string): Project | undefined {
  const entry = progress[id];
  if (!entry?.circuits[entry.main]) return;
  return {
    id: "installed_" + id,
    main: entry.main,
    name: levelById(id)?.title.en ?? id,
    circuits: entry.circuits,
    updatedAt: entry.solvedAt,
  };
}

export type Frame = Omit<CaseResult, "inputs"> & {
  inputs: CaseResult["got"];
  instruction?: string;
};
export function captureFrames(project: Project | undefined, id: string): Frame[] {
  const level = levelById(id);
  if (!level || !project) return [];
  try {
    const result = runLevel(level, project);
    if (result.cpu)
      return result.cpu.flatMap((run) =>
        run.cycles.map((c) => ({
          inputs: { PC: c.pc, OP: c.word },
          got: { PC: c.nextPc },
          expected: { PC: c.want.nextPc },
          instruction: c.text,
          pass: c.ok,
        })),
      );
    return result.cases;
  } catch {
    return [];
  }
}

// Evaluate each installed chip once. Its captured input/output pairs drive the handheld.
export function consoleHardware(progress: Progress, fixed: boolean, locale: Locale) {
  const component = (id: string) => captureFrames(installedBoard(progress, id), id);
  const [wire, inverter, half] = ["wire", "not", "half"].map(component) as [
    Frame[],
    Frame[],
    Frame[],
  ];
  const usable = (rows: Frame[], size: number) => rows.length === size && rows.every((r) => r.pass);
  const customSum = usable(half, 4);
  const calculator: Frame[] = customSum
    ? half
    : repairRows(repairProject(fixed ? "xor" : "or", locale)).map((r) => ({
        inputs: { A: r.a, B: r.b },
        got: { S: r.sum, C: r.carry },
        expected: { S: r.expected % 2, C: r.expected >> 1 },
        pass: r.pass,
      }));
  const single = (frames: Frame[], bit: number) =>
    frames.find((row) => row.inputs.A === bit)?.got.Y;
  return {
    calculator,
    customSum,
    power: (on: boolean) => (usable(wire, 2) ? single(wire, Number(on)) === 1 : on),
    invert: usable(inverter, 2)
      ? (bit: 0 | 1): 0 | 1 => (single(inverter, bit) === 1 ? 1 : 0)
      : undefined,
  };
}
