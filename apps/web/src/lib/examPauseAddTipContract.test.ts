import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam + pause + add coach tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches closed-book exam, local progress, adder rule", () => {

    expect(t("exam.tipExamGoal", "pt-BR")).not.toEqual(t("exam.tipExamGoal", "en"));
  });
});
