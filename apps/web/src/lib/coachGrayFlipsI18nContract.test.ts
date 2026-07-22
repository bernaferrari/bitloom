import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("coach gray flips + lastOp i18n", () => {
  it("localizes gray flip label and wrote-slot lastOp under pt-BR", () => {
    expect(t("coach.grayFlips", "pt-BR")).toMatch(/viraram|bit/i);
    expect(t("coach.grayFlips", "pt-BR")).not.toMatch(/flipped bit/i);
    expect(t("coach.grayPrev", "pt-BR")).toMatch(/ant/i);
    expect(localizeCoachFace("wrote slot 2", "pt-BR")).toMatch(/escreveu slot 2/i);
    expect(localizeCoachFace("held", "pt-BR")).toMatch(/segurou|hold|espera/i);
    expect(localizeCoachFace("pulsed", "pt-BR")).toMatch(/pulso/i);
    expect(localizeCoachFace("sampled", "pt-BR")).toMatch(/amostr/i);
    expect(localizeCoachFace("armed", "pt-BR")).toMatch(/armad/i);
    expect(dock).toMatch(/coach\.grayFlips/);
    expect(dock).toMatch(/data-gray-flips/);
    expect(dock).not.toMatch(/>\s*flipped bit\(s\):/);
  });
});
