import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("inside-chip empty board offers Up to parent Living Device", () => {
  it("empty chip CTA uses leaveParentModule, not place starter", () => {
    expect(app).toMatch(/data-empty-chip-up/);
    expect(app).toMatch(/const leaveParentModule = /);
    expect(app).toMatch(/leaveParentModule\(\)/);
    expect(app).toMatch(/status\.upToParent/);
    // empty-chip branch shows module.up, root still has placeStarter
    expect(app).toMatch(/cta\.placeStarter/);
    expect(app).toMatch(/module\.up/);
    expect(t("empty.insideChip", "en")).toMatch(/Living Device|chip/i);
    expect(t("empty.insideChipBlurb", "en")).toMatch(/Up|Living Device|parent/i);
    expect(t("status.upToParent", "en")).toMatch(/Living Device|parent/i);
    expect(t("status.upToParent", "pt-BR")).toMatch(/Dispositivo Vivo|pai|tecido/i);
  });
});
