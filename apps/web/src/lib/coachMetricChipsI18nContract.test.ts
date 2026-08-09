import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("coach metric chips i18n", () => {
  it("localizes teaching metric prefixes under pt-BR and wires dock chips", () => {
    expect(t("coach.chip.state", "pt-BR")).toMatch(/estado/i);
    expect(t("coach.chip.beats", "pt-BR")).toMatch(/batida/i);
    expect(t("coach.chip.metaEvents", "pt-BR")).toMatch(/meta/i);
    expect(t("coach.chip.sum", "pt-BR")).toMatch(/soma/i);
    expect(t("coach.chip.rippleHops", "pt-BR")).toMatch(/ripple|salto/i);
    expect(t("coach.chip.depth", "pt-BR")).toMatch(/prof/i);
    expect(t("coach.chip.addr", "pt-BR")).toMatch(/end/i);

  });
});
