import { CORE_LEARNING_ASSESSMENTS } from "./learningEvidence";

export type TransferKind = "near" | "far";
export type LearningPhase = "pre" | "post" | "delayed";

export type LearningInstrumentItem = Readonly<{
  id: string;
  assessmentId: string;
  phase: LearningPhase;
  kind: TransferKind;
  prompt: string;
  misconception: string;
  rubric: string;
}>;

export type LearningInstrumentForm = Readonly<{
  id: string;
  version: 1;
  phase: LearningPhase;
  items: readonly LearningInstrumentItem[];
}>;

const TRANSFER_ITEMS: readonly LearningInstrumentItem[] = [
  {
    id: "pre.near.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "pre",
    kind: "near",
    prompt:
      "A closed box inverts A to Y. If A is 1, what is Y, and why can a wire alone not do this?",
    misconception: "wires-invert",
    rubric: "Y=0; inversion requires an active complementary stage, not a conductor.",
  },
  {
    id: "pre.far.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "pre",
    kind: "far",
    prompt:
      "A street lamp should be off when the daylight sensor is high. Name the gate and one failed wiring that would leave the lamp stuck on.",
    misconception: "active-high-always-on",
    rubric: "NOT; tying the lamp to Vdd or skipping the invert leaves it stuck on.",
  },
  {
    id: "pre.near.and",
    assessmentId: "logic-and-v1",
    phase: "pre",
    kind: "near",
    prompt:
      "A safety output Y may be 1 only when inputs A and B are both 1. What is Y for A=1, B=0, and which gate matches the rule?",
    misconception: "or-for-and",
    rubric: "Y=0; an AND gate enforces that both inputs must be 1.",
  },
  {
    id: "pre.far.and",
    assessmentId: "logic-and-v1",
    phase: "pre",
    kind: "far",
    prompt:
      "A press may run only while its guard is closed and its operator holds Enable. Describe the Boolean rule and one unsafe shortcut.",
    misconception: "single-condition-enables",
    rubric: "guard AND enable; bypassing either condition can run the press unsafely.",
  },
  {
    id: "pre.near.register",
    assessmentId: "state-register-v1",
    phase: "pre",
    kind: "near",
    prompt:
      "A rising-edge register currently stores Q=0. D becomes 1 while CLK remains low. What happens to Q before the next rising edge?",
    misconception: "level-not-edge",
    rubric: "Q remains 0; the register captures D only on the rising clock edge.",
  },
  {
    id: "pre.far.register",
    assessmentId: "state-register-v1",
    phase: "pre",
    kind: "far",
    prompt:
      "A one-bit scoreboard must keep the last sampled result after the sensor changes. What kind of circuit state is required, and when should it update?",
    misconception: "combo-has-memory",
    rubric:
      "A register or equivalent state element is required; it updates on its defined clock event.",
  },
  {
    id: "post.near.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "post",
    kind: "near",
    prompt:
      "An active-low alarm is driven by Y=NOT A. Complete Y for A=0 and A=1, then explain why the output is complementary.",
    misconception: "copy-input",
    rubric: "Y is 1 then 0; a NOT stage produces the complement of A.",
  },
  {
    id: "post.far.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "post",
    kind: "far",
    prompt:
      "A cooling fan should run exactly when an overtemperature-safe signal is low. State the logic transformation and predict the fan when safe=0.",
    misconception: "active-low-always-off",
    rubric: "Invert the safe signal; when safe=0 the fan command is 1.",
  },
  {
    id: "post.near.and",
    assessmentId: "logic-and-v1",
    phase: "post",
    kind: "near",
    prompt:
      "Door unlocks only if key A and key B are 1. Fill Y for (1,0) and name the single flip that opens it.",
    misconception: "or-for-and",
    rubric: "Y=0; flipping B to 1 opens the door.",
  },
  {
    id: "post.far.and",
    assessmentId: "logic-and-v1",
    phase: "post",
    kind: "far",
    prompt:
      "A factory interlock must refuse motion unless the guard and the enable are both asserted. Which gate, and what happens if one input floats?",
    misconception: "float-as-true",
    rubric: "AND; a float is not a legal 1 and must not enable motion.",
  },
  {
    id: "post.near.register",
    assessmentId: "state-register-v1",
    phase: "post",
    kind: "near",
    prompt:
      "Q stores 1. D changes to 0 after a rising edge and CLK stays low. Predict Q now and immediately after the next rising edge.",
    misconception: "transparent-register",
    rubric: "Q holds 1 while CLK is low, then captures 0 at the next rising edge.",
  },
  {
    id: "post.far.register",
    assessmentId: "state-register-v1",
    phase: "post",
    kind: "far",
    prompt:
      "A parcel scanner emits a brief bit, but the sorter reads it one cycle later. Explain how an edge-triggered state element prevents the bit from disappearing.",
    misconception: "wire-stores-pulse",
    rubric:
      "The register samples the bit on an edge and holds the captured value for the later stage.",
  },
  {
    id: "delayed.near.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "delayed",
    kind: "near",
    prompt:
      "A control output must always disagree with input A. Give the two-row truth table and name the required operation.",
    misconception: "buffer-for-invert",
    rubric: "A=0 gives Y=1 and A=1 gives Y=0; the operation is NOT.",
  },
  {
    id: "delayed.far.inverter",
    assessmentId: "logic-inverter-v1",
    phase: "delayed",
    kind: "far",
    prompt:
      "A door magnet releases when its active-low lock command is 0. How should an active-high Unlock request drive that command?",
    misconception: "same-polarity-command",
    rubric: "Invert Unlock so request=1 produces lock-command=0.",
  },
  {
    id: "delayed.near.and",
    assessmentId: "logic-and-v1",
    phase: "delayed",
    kind: "near",
    prompt: "For Y=A AND B, which single input rows produce Y=0, and what unique row produces Y=1?",
    misconception: "one-high-is-enough",
    rubric: "00, 01, and 10 produce 0; only 11 produces 1.",
  },
  {
    id: "delayed.far.and",
    assessmentId: "logic-and-v1",
    phase: "delayed",
    kind: "far",
    prompt:
      "A pump should start only when water is requested and pressure is safe. Express the rule and predict the output if pressure-safe drops low.",
    misconception: "request-overrides-safety",
    rubric: "request AND pressure-safe; the output becomes 0 when pressure-safe is low.",
  },
  {
    id: "delayed.near.seq",
    assessmentId: "state-register-v1",
    phase: "delayed",
    kind: "near",
    prompt: "D=1 while CLK stays 0. Does Q change? What event is required?",
    misconception: "level-not-edge",
    rubric: "Q holds; a rising edge is required to capture D.",
  },
  {
    id: "delayed.far.seq",
    assessmentId: "state-register-v1",
    phase: "delayed",
    kind: "far",
    prompt:
      "A turnstile should remember the last paid token after the button is released. Why is combinational logic alone insufficient?",
    misconception: "combo-has-memory",
    rubric: "Memory requires state; combinational logic forgets when the input drops.",
  },
];

export const LEARNING_INSTRUMENTS: readonly LearningInstrumentForm[] = [
  {
    id: "pre-v1",
    version: 1,
    phase: "pre",
    items: TRANSFER_ITEMS.filter((item) => item.phase === "pre"),
  },
  {
    id: "post-v1",
    version: 1,
    phase: "post",
    items: TRANSFER_ITEMS.filter((item) => item.phase === "post"),
  },
  {
    id: "delayed-v1",
    version: 1,
    phase: "delayed",
    items: TRANSFER_ITEMS.filter((item) => item.phase === "delayed"),
  },
];

export function normalizePrompt(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function contaminationHits(
  instrumentPrompts: readonly string[],
  trainingPrompts: readonly string[],
): readonly { instrument: string; training: string }[] {
  const hits: { instrument: string; training: string }[] = [];
  for (const instrument of instrumentPrompts) {
    const needle = normalizePrompt(instrument);
    for (const training of trainingPrompts) {
      const hay = normalizePrompt(training);
      if (needle.length >= 24 && hay.includes(needle)) hits.push({ instrument, training });
    }
  }
  return hits;
}

export function instrumentAssessmentCoverage(): readonly string[] {
  return [...new Set(TRANSFER_ITEMS.map((item) => item.assessmentId))];
}

export function knownAssessmentIds(): readonly string[] {
  return CORE_LEARNING_ASSESSMENTS.map((assessment) => assessment.id);
}
