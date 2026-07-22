import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("coach metric chips i18n", () => {
  it("localizes teaching metric prefixes under pt-BR and wires dock chips", () => {
    expect(t("coach.chip.state", "pt-BR")).toMatch(/estado/i);
    expect(t("coach.chip.beats", "pt-BR")).toMatch(/batida/i);
    expect(t("coach.chip.metaEvents", "pt-BR")).toMatch(/meta/i);
    expect(t("coach.chip.sum", "pt-BR")).toMatch(/soma/i);
    expect(t("coach.chip.rippleHops", "pt-BR")).toMatch(/ripple|salto/i);
    expect(t("coach.chip.depth", "pt-BR")).toMatch(/prof/i);
    expect(t("coach.chip.addr", "pt-BR")).toMatch(/end/i);
    expect(dock).toMatch(/coach\.chip\.state/);
    expect(dock).toMatch(/coach\.chip\.metaEvents/);
    expect(dock).toMatch(/coach\.chip\.rippleHops/);
    expect(dock).not.toMatch(/>\s*meta events\s*\{/);
    expect(dock).not.toMatch(/>\s*ripple hops\s*\{/);
    expect(dock).not.toMatch(/state \{fsmSnap/);
  });
});
