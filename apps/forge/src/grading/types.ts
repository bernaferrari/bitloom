/*
 * Autograding: a teacher's tests run against a student's board with Forge's own simulator, timing
 * and area models, in the browser (classroom preview) and on the command line (Gradescope) alike.
 *
 * A spec is plain data. Values stay as written (`1`, `"0x1F"`, `"1x0x"`, `"x"`) until grading,
 * because a pin's width comes from the student's circuit when the spec doesn't say it.
 */

/** A value as the teacher wrote it: a JSON number, or Logisim-style text (binary unless prefixed). */
export type RawValue = number | string;

export type Visibility = "visible" | "hidden" | "after_due_date" | "after_published";

/** A pin the tests refer to. `width` is what the tests expect; absent = take the circuit's. */
export interface PinDecl {
  name: string;
  width?: number;
  /** Absent = whatever the circuit says (a flat row or a Logisim vector names both directions). */
  dir?: "in" | "out";
}

/**
 * One row of a truth table, pin → value. Inputs are set, then outputs are checked; which pin is which
 * comes from the test's pin list, or from the circuit. `line` points back into the source.
 */
export interface Row {
  sequence?: number;
  setId?: number;
  values: Record<string, RawValue>;
  line?: number;
}

/** Sequential step: set inputs, then tick the clock `tick` full cycles, then check outputs. */
export interface Step {
  set?: Record<string, RawValue>;
  tick?: number;
  expect?: Record<string, RawValue>;
  /** Shown to the student next to a failure ("after reset"). */
  note?: string;
  line?: number;
}

export interface Limits {
  /** Clock cycles one test may run in total. */
  maxTicks: number;
  /** Wall-clock budget for one test, checked between steps. */
  maxMs: number;
  /** Failed rows reported per test (the score still counts all of them). */
  maxFailuresShown: number;
}

export interface GradeTest {
  name: string;
  points: number;
  /** Score in proportion to passing rows/steps instead of all-or-nothing. */
  partial?: boolean;
  visibility?: Visibility;
  pins: PinDecl[];
  rows?: Row[];
  steps?: Step[];
  limits?: Partial<Limits>;
}

export interface Bonus {
  /** At most this many gates (Forge's gate count, the one the puzzles score). */
  maxGates?: { limit: number; points: number };
  /** Clock period (slowest path, plus flip-flop setup when there is memory) at most this many ps. */
  maxPs?: { limit: number; points: number };
  /** Bonus only counts when every test passes. Default true. */
  requireAllPass?: boolean;
}

export interface GradeSpec {
  title?: string;
  /** Circuit under test, by name or id. Default: the project's main circuit. */
  circuit?: string;
  /** Input pin used as the clock for `tick`. Default: Clock parts, else an input named clk/CLK/clock. */
  clock?: string;
  tests: GradeTest[];
  bonus?: Bonus;
  limits?: Partial<Limits>;
  /** Put gates, ps and µm² on Gradescope's leaderboard. */
  leaderboard?: boolean;
}

export interface TestResult {
  /** First unequal checked signal in declaration order. Checks are one-based. */
  firstMismatch?: {
    check: number;
    label: string;
    wrong: number;
    unknown: number;
    highWrong: number;
    highUnknown: number;
  };
  name: string;
  passed: boolean;
  /** Points earned. */
  points: number;
  maxPoints: number;
  /** The first failing check (or the last check, when it passed): pin → value as text. */
  expected: Record<string, string>;
  got: Record<string, string>;
  /** One line for the student: what failed and how to look into it. */
  message: string;
  /** Every reported failure, one line each (capped by `maxFailuresShown`). */
  details: string[];
  visibility?: Visibility;
  bonus?: boolean;
  checks: { passed: number; total: number };
}

export interface Metrics {
  gates: number;
  /** Clock period in ps, the same number the puzzles score. */
  ps: number;
  um2: number;
}

export interface GradeResult {
  simulatorVersion?: string;
  /** Content ID of the parsed rubric when archived by the CLI. */
  testVersion?: string;
  title?: string;
  score: number;
  maxScore: number;
  tests: TestResult[];
  metrics: Metrics;
  /** Problems with the submission as a whole (missing pins, wrong widths, missing circuit). */
  problems: string[];
}

/** The teacher's spec is wrong: report it to the teacher, never as a student's failure. */
export class SpecError extends Error {
  constructor(message: string, readonly line?: number) {
    super(line ? `line ${line}: ${message}` : message);
    this.name = "SpecError";
  }
}
