/** These schedules are used by both the offline recorder and the private scorer. */
export const tracks = ["editor", "lesson", "teacher"] as const;
export type Track = (typeof tracks)[number];
export type Visit = "today" | "week";
export const teacherTasks = ["publish", "recover", "diagnose", "export"] as const;
type Task = "transfer" | (typeof teacherTasks)[number];
type Tool = "Bitloom" | "Logisim" | "Comparison workflow" | "Comparison lesson";
export interface Step {
  tool: Tool;
  variant: "A" | "B";
  task: Task;
}
export interface Row extends Step {
  seconds: number;
  outcome: "finished" | "stopped" | "timeout";
  verdict: "pass" | "fail" | "uncertain";
  interventions: number;
  wrongTurns: number;
  explanation: string;
}
export interface Session {
  protocol: "field-1";
  track: Track;
  id: number;
  visit: Visit;
  days: number;
  practice: number;
  rows: Row[];
}

export const practiceSeconds = 180;
export const limit = 600;

export function schedule(track: Track, id: number, visit: Visit): Step[] {
  // Independently rotate tool and form over each four-person block. A second
  // visit crosses the form, never the instructional condition.
  const first = (id - 1) % 2 === 0;
  const formA = (id - 1) % 4 < 2;
  const other =
    track === "editor"
      ? "Logisim"
      : track === "teacher"
        ? "Comparison workflow"
        : "Comparison lesson";
  const tasks: readonly Task[] = track === "teacher" ? teacherTasks : ["transfer"];
  return (track === "lesson" ? [false] : [false, true]).flatMap((second) =>
    tasks.map((task) => ({
      task,
      tool: first !== second ? ("Bitloom" as const) : other,
      variant: formA !== (second || visit === "week") ? ("A" as const) : ("B" as const),
    })),
  );
}

export function taskText(step: Step, track: Track) {
  const a = step.variant === "A";
  if (step.task === "transfer") {
    const context = a
      ? "Three sensors each send a 1 when a parcel arrives."
      : "Three buttons each send a 1 when someone votes.";
    const action =
      track === "lesson"
        ? "On paper, draw the circuit and write all eight rows. Use a two-input counter twice. Explain how the two carry signals determine the high bit."
        : "Build a two-input counter once. Place two copies of that block and combine their outputs. Show that it works for all eight inputs.";
    return context + " Show the total number of 1s as two binary digits, High and Low. " + action;
  }
  const name = a ? "Signal" : "Match";
  const condition = a ? "exactly one of the two switches is on" : "the two switches match";
  switch (step.task) {
    case "publish":
      return (
        "Prepare a private assignment called " +
        name +
        ". The light should turn on when " +
        condition +
        ". Show the student preview and all four expected rows in the test workspace."
      );
    case "recover":
      return (
        "Restore the last saved working version of " +
        name +
        " for the practice learner from the provided backup. Demonstrate one on row and one off row."
      );
    case "diagnose":
      return (
        "Inspect the fresh incorrect submission for " +
        name +
        ". Identify a failing input, the observed and expected light values and the cause in the wiring."
      );
    case "export":
      return (
        "Export the two synthetic results for " +
        name +
        ". Reopen the exported file independently and check both learner codes and scores against the four rows."
      );
  }
}

export const practice = {
  editor:
    "Open a blank circuit. Wire a switch through a NOT gate to a light. Toggle it, undo a change and save a copy.",
  teacher:
    "Use a separate NOT exercise to try the preview, restore a backup, inspect one answer and export the result.",
  lesson:
    "Use the assigned lesson to learn how two binary inputs produce a sum bit and a carry bit. Do not rehearse three inputs.",
};

export function filename(session: Pick<Session, "track" | "id" | "visit">) {
  return "field-" + session.track + "-" + session.id + "-" + session.visit + ".json";
}

export function validate(raw: unknown, file: string): Session {
  const s = raw as Session;
  const check = (value: unknown) => {
    if (!value) throw Error("Invalid session in " + file);
  };
  check(s && s.protocol === "field-1" && tracks.includes(s.track));
  check(Number.isSafeInteger(s.id) && s.id > 0 && s.id <= 999999 && filename(s) === file);
  check(s.visit === "today" || (s.track === "lesson" && s.visit === "week"));
  check(
    Number.isInteger(s.days) && (s.visit === "today" ? s.days === 0 : s.days >= 1 && s.days <= 365),
  );
  check(s.practice === (s.visit === "week" ? 0 : s.track === "lesson" ? limit : practiceSeconds));
  const plan = schedule(s.track, s.id, s.visit);
  check(Array.isArray(s.rows) && plan.length === s.rows.length);
  for (const [i, expected] of plan.entries()) {
    const r = s.rows[i]!;
    check(
      r && r.tool === expected.tool && r.variant === expected.variant && r.task === expected.task,
    );
    check(
      ["pass", "fail", "uncertain"].includes(r.verdict) &&
        ["finished", "stopped", "timeout"].includes(r.outcome),
    );
    check(
      Number.isFinite(r.seconds) &&
        r.seconds >= 0 &&
        r.seconds <= limit &&
        (r.seconds === limit) === (r.outcome === "timeout"),
    );
    check(r.outcome === "finished" || r.verdict === "fail");
    check([r.interventions, r.wrongTurns].every((n) => Number.isInteger(n) && n >= 0 && n <= 99));
    check(
      typeof r.explanation === "string" &&
        r.explanation.length <= 1000 &&
        (s.track !== "teacher" || !r.explanation),
    );
  }
  return s;
}
