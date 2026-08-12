import type { YComponent, YWire } from "@signal-foundry/collab";
import {
  checkMissionOnRows,
  missionById,
  type MissionCheck,
  type MissionRow,
} from "./missions";

export type LearningAssessment = Readonly<{
  id: string;
  missionId: string;
  objective: string;
  version: 1;
  rows: readonly MissionRow[];
}>;

// These rows are deliberately separate from the practice table order. They
// are assessment data, not UI copy, and are versioned with the grader.
export const CORE_LEARNING_ASSESSMENTS: readonly LearningAssessment[] = [
  {
    id: "logic-inverter-v1",
    missionId: "sf.blink",
    objective: "Build and verify an inverter from input to observed output.",
    version: 1,
    rows: [
      { in: { A: "1" }, out: { Y: "0" } },
      { in: { A: "0" }, out: { Y: "1" } },
    ],
  },
  {
    id: "logic-and-v1",
    missionId: "sf.and",
    objective: "Build conjunction and predict every binary input combination.",
    version: 1,
    rows: [
      { in: { A: "1", B: "1" }, out: { Y: "1" } },
      { in: { A: "1", B: "0" }, out: { Y: "0" } },
      { in: { A: "0", B: "1" }, out: { Y: "0" } },
      { in: { A: "0", B: "0" }, out: { Y: "0" } },
    ],
  },
  {
    id: "logic-half-adder-v1",
    missionId: "sf.half-add",
    objective: "Compose XOR and AND into sum and carry outputs.",
    version: 1,
    rows: [
      { in: { A: "1", B: "1" }, out: { Sum: "0", Carry: "1" } },
      { in: { A: "1", B: "0" }, out: { Sum: "1", Carry: "0" } },
      { in: { A: "0", B: "1" }, out: { Sum: "1", Carry: "0" } },
      { in: { A: "0", B: "0" }, out: { Sum: "0", Carry: "0" } },
    ],
  },
  {
    id: "logic-mux-v1",
    missionId: "sf.mux21",
    objective: "Route either data lane according to the select input.",
    version: 1,
    rows: [
      { in: { A: "0", B: "1", S: "1" }, out: { Y: "1" } },
      { in: { A: "1", B: "0", S: "1" }, out: { Y: "0" } },
      { in: { A: "1", B: "0", S: "0" }, out: { Y: "1" } },
      { in: { A: "0", B: "1", S: "0" }, out: { Y: "0" } },
    ],
  },
  {
    id: "logic-full-adder-v1",
    missionId: "sf.full-add",
    objective: "Compose two half-adders and carry logic into Sum and Cout.",
    version: 1,
    rows: [
      { in: { A: "1", B: "0", Cin: "1" }, out: { Sum: "0", Cout: "1" } },
      { in: { A: "0", B: "1", Cin: "1" }, out: { Sum: "0", Cout: "1" } },
      { in: { A: "1", B: "1", Cin: "0" }, out: { Sum: "0", Cout: "1" } },
      { in: { A: "1", B: "1", Cin: "1" }, out: { Sum: "1", Cout: "1" } },
    ],
  },
  {
    id: "logic-equality-v1",
    missionId: "sf.cmp-eq",
    objective: "Detect equality rather than merely detecting a difference.",
    version: 1,
    rows: [
      { in: { A: "1", B: "1" }, out: { Y: "1" } },
      { in: { A: "1", B: "0" }, out: { Y: "0" } },
      { in: { A: "0", B: "1" }, out: { Y: "0" } },
      { in: { A: "0", B: "0" }, out: { Y: "1" } },
    ],
  },
  {
    id: "state-register-v1",
    missionId: "sf.reg-hold",
    objective: "Capture on a rising edge and hold when the clock is low.",
    version: 1,
    rows: [
      { in: { D: "1", CLK: "0" }, out: { Q: "0" } },
      { in: { D: "1", CLK: "1" }, out: { Q: "1" } },
      { in: { D: "0", CLK: "0" }, out: { Q: "1" } },
    ],
  },
  {
    id: "state-toggle-v1",
    missionId: "sf.fsm-toggle",
    objective: "Use feedback and state to hold or toggle on a clock edge.",
    version: 1,
    rows: [
      { in: { T: "0", CLK: "0" }, out: { Q: "0" } },
      { in: { T: "1", CLK: "1" }, out: { Q: "1" } },
      { in: { T: "0", CLK: "0" }, out: { Q: "1" } },
      { in: { T: "1", CLK: "1" }, out: { Q: "0" } },
    ],
  },
  {
    id: "state-shift-v1",
    missionId: "sf.shift-reg",
    objective: "Move a bit through two registers on successive edges.",
    version: 1,
    rows: [
      { in: { D: "1", CLK: "0" }, out: { Q0: "0", Q1: "0" } },
      { in: { D: "1", CLK: "1" }, out: { Q0: "1", Q1: "0" } },
      { in: { D: "0", CLK: "0" }, out: { Q0: "1", Q1: "0" } },
      { in: { D: "0", CLK: "1" }, out: { Q0: "0", Q1: "1" } },
    ],
  },
  {
    id: "state-counter-v1",
    missionId: "sf.counter2",
    objective: "Advance a two-bit counter only on rising clock edges.",
    version: 1,
    rows: [
      { in: { CLK: "0" }, out: { Q0: "0", Q1: "0" } },
      { in: { CLK: "1" }, out: { Q0: "1", Q1: "0" } },
      { in: { CLK: "0" }, out: { Q0: "1", Q1: "0" } },
      { in: { CLK: "1" }, out: { Q0: "0", Q1: "1" } },
    ],
  },
  {
    id: "memory-write-enable-v1",
    missionId: "sf.mem-bit",
    objective: "Write a bit only when write-enable is asserted.",
    version: 1,
    rows: [
      { in: { D: "1", WE: "1", CLK: "0" }, out: { Q: "0" } },
      { in: { D: "1", WE: "1", CLK: "1" }, out: { Q: "1" } },
      { in: { D: "0", WE: "0", CLK: "0" }, out: { Q: "1" } },
      { in: { D: "0", WE: "0", CLK: "1" }, out: { Q: "1" } },
    ],
  },
  {
    id: "datapath-alu-bit-v1",
    missionId: "sf.alu-bit",
    objective: "Select an XOR sum or a pass-through data lane in one bit.",
    version: 1,
    rows: [
      { in: { A: "1", B: "0", OP: "0" }, out: { Y: "1" } },
      { in: { A: "1", B: "1", OP: "0" }, out: { Y: "0" } },
      { in: { A: "0", B: "1", OP: "1" }, out: { Y: "1" } },
      { in: { A: "1", B: "0", OP: "1" }, out: { Y: "0" } },
    ],
  },
] as const;

export function assessmentById(id: string): LearningAssessment | null {
  return CORE_LEARNING_ASSESSMENTS.find((assessment) => assessment.id === id) ?? null;
}

/** Grade circuit evidence only; labels and UI text never enter this path. */
export function gradeHeldOutCircuit(
  assessmentId: string,
  components: YComponent[],
  wires: YWire[],
): MissionCheck {
  const assessment = assessmentById(assessmentId);
  if (!assessment) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: 0,
      message: "Unknown learning assessment",
    };
  }
  const mission = missionById(assessment.missionId);
  if (!mission) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: assessment.rows.length,
      message: "Assessment mission is unavailable",
    };
  }
  return checkMissionOnRows(mission, components, wires, [...assessment.rows]);
}
