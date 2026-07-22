
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const cmos = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("cmos forge + edit status + readiness i18n", () => {
  it("cmos actions, snap/wire statuses, readiness disclaimer use t()", () => {
    expect(cmos).toMatch(/cmos\.elaborate|cmos\.codeToCircuit|cmos\.singleStatic/);
    expect(cmos).not.toMatch(/>\s*Elaborate\s*</);
    expect(app).toMatch(/status\.snappedN|status\.alreadyOnGrid|status\.clickPinStart/);
    expect(app).toMatch(/status\.namedWire|status\.hoverPinConnect/);
    expect(mp).toMatch(/readiness\.disclaimer|mission\.done/);
    expect(mp).not.toMatch(/readiness\(\)!\.disclaimer/);
    expect(t("readiness.disclaimer", "pt-BR")).toMatch(/MIT|crédito|prontidão/i);
    expect(t("cmos.codeToCircuit", "pt-BR")).toMatch(/circuito|Code/);
  });
});
