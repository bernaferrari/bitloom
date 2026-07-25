import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

describe("exam rebuild CTAs label living vs closed-tool specialty desks", () => {
  it("i18n kind labels + AssessmentPanel wires scaffold into CTA and data attrs", () => {
    expect(t("exam.rebuildLabCta", "en")).toMatch(/\{kind\}/);
    expect(t("exam.rebuildLabCta", "en")).toMatch(/^Law:/);
    expect(t("exam.rebuildKindLiving", "en")).toMatch(/living/i);
    expect(t("exam.rebuildKindBlueprint", "en")).toMatch(/closed-tool|blueprint|desk/i);
    expect(t("exam.rebuildKindBlueprint", "pt-BR")).toMatch(/mesa fechada|fechada/i);
    expect(t("exam.rebuildKindLiving", "pt-BR")).toMatch(/viva|living/i);
    expect(t("coach.seedRescueSupport", "en")).toMatch(/^Law:/);
    expect(t("coach.wireBridgeSupport", "pt-BR")).toMatch(/^Lei:/);

    const bool = livingLabsForWeakDomains(["boolean_algebra"], 4);
    expect(bool.some((l) => l.scaffold === "blueprint")).toBe(true);
    expect(bool.some((l) => l.scaffold === "living" || l.missionId.includes("or-cover"))).toBe(true);

    const app = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(app).toMatch(/data-exam-living-scaffold=\{lab\.scaffold\}/);
    expect(app).toMatch(/exam\.rebuildKindBlueprint/);
    expect(app).toMatch(/exam\.rebuildKindLiving/);
    expect(app).toMatch(/\{kind\}/);
  });
});
