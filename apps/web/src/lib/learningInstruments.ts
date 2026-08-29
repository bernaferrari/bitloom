import { CORE_LEARNING_ASSESSMENTS } from "./learningEvidence";

export type TransferKind = "near" | "far";

export type LearningInstrumentItem = Readonly<{
  id: string;
  assessmentId: string;
  kind: TransferKind;
  prompt: string;
  misconception: string;
  rubric: string;
}>;

export type LearningInstrumentForm = Readonly<{
  id: string;
  version: 1;
  phase: "pre" | "post" | "delayed";
  items: readonly LearningInstrumentItem[];
}>;

const TRANSFER_ITEMS: readonly LearningInstrumentItem[] = [
  {
    id: "pre.near.inverter",
    assessmentId: "logic-inverter-v1",
    kind: "near",
    prompt:
      "A closed box inverts A to Y. If A is 1, what is Y, and why can a wire alone not do this?",
    misconception: "wires-invert",
    rubric: "Y=0; inversion requires an active complementary stage, not a conductor.",
  },
  {
    id: "pre.far.inverter",
    assessmentId: "logic-inverter-v1",
    kind: "far",
    prompt:
      "A street lamp should be off when the daylight sensor is high. Name the gate and one failed wiring that would leave the lamp stuck on.",
    misconception: "active-high-always-on",
    rubric: "NOT; tying the lamp to Vdd or skipping the invert leaves it stuck on.",
  },
  {
    id: "post.near.and",
    assessmentId: "logic-and-v1",
    kind: "near",
    prompt:
      "Door unlocks only if key A and key B are 1. Fill Y for (1,0) and name the single flip that opens it.",
    misconception: "or-for-and",
    rubric: "Y=0; flipping B to 1 opens the door.",
  },
  {
    id: "post.far.and",
    assessmentId: "logic-and-v1",
    kind: "far",
    prompt:
      "A factory interlock must refuse motion unless the guard and the enable are both asserted. Which gate, and what happens if one input floats?",
    misconception: "float-as-true",
    rubric: "AND; a float is not a legal 1 and must not enable motion.",
  },
  {
    id: "delayed.near.seq",
    assessmentId: "state-register-v1",
    kind: "near",
    prompt: "D=1 while CLK stays 0. Does Q change? What event is required?",
    misconception: "level-not-edge",
    rubric: "Q holds; a rising edge is required to capture D.",
  },
  {
    id: "delayed.far.seq",
    assessmentId: "state-register-v1",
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
    items: TRANSFER_ITEMS.filter((item) => item.id.startsWith("pre.")),
  },
  {
    id: "post-v1",
    version: 1,
    phase: "post",
    items: TRANSFER_ITEMS.filter((item) => item.id.startsWith("post.")),
  },
  {
    id: "delayed-v1",
    version: 1,
    phase: "delayed",
    items: TRANSFER_ITEMS.filter((item) => item.id.startsWith("delayed.")),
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
