import { describe, expect, it } from "vitest";
import signalFoundryCapsuleRecords from "./content-data/signal-foundry-capsules.json" with { type: "json" };
import quiz1HeldOutRecords from "./content-data/quiz1-held-out.json" with { type: "json" };
import { capsuleById, DOMAINS, GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { heldOutQuiz1 } from "./quiz1Bank";
import { validateCapsuleRecords, validateQuizRecords } from "./contentValidation";

describe("validated content catalogs", () => {
  it("keeps stable capsule and held-out ids after the data extraction", () => {
    expect(capsuleById("sf.blink")?.title).toBe("First light");
    expect(SIGNAL_FOUNDRY).toHaveLength(signalFoundryCapsuleRecords.length);
    expect(heldOutQuiz1()[0]?.id).toBe("hold.q1.01");
    expect(heldOutQuiz1()).toHaveLength(quiz1HeldOutRecords.length);
  });

  it("reports the item id and field path when a record is corrupt", () => {
    const domains = new Set(DOMAINS.map((domain) => domain.id));
    const skills = new Set(GATE1_SKILLS.map((skill) => skill.id));
    const [first] = signalFoundryCapsuleRecords;
    const issues = validateCapsuleRecords(
      [{ ...first, skillIds: ["missing.skill"] }],
      domains,
      skills,
    );
    expect(issues).toEqual([
      {
        itemId: first.id,
        path: "$[0].skillIds[0]",
        message: "dangling skill missing.skill",
      },
    ]);
    expect(
      validateQuizRecords([{ ...quiz1HeldOutRecords[0], minPhrases: 99 }], domains, "id")[0],
    ).toMatchObject({
      itemId: "hold.q1.01",
      path: "$[0].keyPhrases.minPhrases",
    });
  });
});

describe("misconception metadata on quiz records", () => {
  const domains = new Set(DOMAINS.map((domain) => domain.id));
  const base = {
    domainId: DOMAINS[0]!.id,
    prompt: "Which gate inverts A?",
    keyPhrases: ["inverter"],
    minPhrases: 1,
    difficulty: 1,
  };

  it("flags empty repair hints and dangling distractor ids with named errors", () => {
    const issues = validateQuizRecords(
      [
        {
          ...base,
          id: "mis.dangling",
          options: [{ id: "opt.not" }, { id: "opt.or" }],
          misconception: { distractor: "opt.xor", repairHint: " " },
        },
        {
          ...base,
          id: "mis.blank",
          misconception: { distractor: "", repairHint: "Use the complementary pull pair." },
        },
      ],
      domains,
      "id",
    );
    expect(issues).toEqual([
      {
        itemId: "mis.dangling",
        path: "$[0].misconception.repairHint",
        message: "required non-empty string",
      },
      {
        itemId: "mis.dangling",
        path: "$[0].misconception.distractor",
        message: "dangling distractor opt.xor",
      },
      {
        itemId: "mis.blank",
        path: "$[1].misconception.distractor",
        message: "required non-empty string",
      },
    ]);
  });

  it("accepts records whose distractor references a real option id", () => {
    const issues = validateQuizRecords(
      [
        {
          ...base,
          id: "mis.ok",
          options: [{ id: "opt.not" }, { id: "opt.or" }],
          misconception: { distractor: "opt.or", repairHint: "OR cannot invert." },
        },
        {
          ...base,
          id: "mis.free",
          misconception: { distractor: "wires invert", repairHint: "Wires pass levels." },
        },
      ],
      domains,
      "id",
    );
    expect(issues).toEqual([]);
  });

  it("stays silent on records without misconception metadata", () => {
    expect(validateQuizRecords([{ ...base, id: "mis.absent" }], domains, "id")).toEqual([]);
  });
});
