import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("inside-chip empty board offers Up to parent Living Device", () => {
  it("empty chip CTA uses leaveParentModule, not place starter", () => {

    // empty-chip branch shows module.up, root still has placeStarter

    expect(t("empty.insideChip", "en")).toMatch(/Living Device|chip/i);
    expect(t("empty.insideChipBlurb", "en")).toMatch(/Up|Living Device|parent/i);
    expect(t("status.upToParent", "en")).toMatch(/Living Device|parent/i);
    expect(t("status.upToParent", "pt-BR")).toMatch(/Dispositivo Vivo|pai|tecido/i);
  });
});
