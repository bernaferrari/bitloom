import { describe, expect, it } from "vitest";
import { buildSetupHoldSnap } from "./setupHoldCoach";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("setup/hold titles + toggle/fp chrome i18n", () => {
  it("returns Portuguese setup/hold titles and wires toggle/fp labels", () => {
    const idle = buildSetupHoldSnap("idle", "pt-BR");
    expect(idle.title).toMatch(/quieto|armar/i);
    expect(idle.title).not.toBe("Quiet before arm");
    const hold = buildSetupHoldSnap("hold_fail", "pt-BR");
    expect(hold.title.toLowerCase()).toMatch(/hold|viola/);
    expect(hold.title).not.toBe("Hold violation");
    expect(buildSetupHoldSnap("idle", "en").title).toMatch(/Quiet before arm/);

    expect(t("coach.mutex.toggle", "pt-BR")).toMatch(/alternar/i);
    expect(t("coach.fp.rawBits", "pt-BR")).toMatch(/bruto|bit/i);
    expect(dock).toMatch(/coach\.mutex\.toggle/);
    expect(dock).toMatch(/coach\.fp\.rawBits/);
    expect(dock).not.toMatch(/>\s*Toggle \{k\.toUpperCase\(\)\}/);
    expect(dock).not.toMatch(/raw bits\/int:/);
  });
});
