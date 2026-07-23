import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { noteMissionCheckFail, stuckThreshold, emptyStuck } from "./steamBridge";

describe("oscillation opens stuck rescue (MIT thrash pedagogy)", () => {
  it("counts repeated oscillation on same mission toward stuck threshold", () => {
    let st = emptyStuck();
    st = noteMissionCheckFail(st, "sf.ring3", "oscillation");
    expect(st.fails).toBe(1);
    expect(st.lastSig).toBe("oscillation");
    st = noteMissionCheckFail(st, "sf.ring3", "oscillation");
    expect(st.fails).toBe(2);
    expect(stuckThreshold(st, 2)).toBe(true);
  });

  it("app wires oscillation → stuck + osc chrome names Living Device", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/noteMissionCheckFail\([\s\S]*?"oscillation"/);
    expect(app).toMatch(/stuckThreshold\(st,\s*2\)/);
    expect(app).toMatch(/stuck\.oscTitle/);
    expect(app).toMatch(/stuck\.oscNext/);
    expect(app).toMatch(/data-stuck-osc-why/);
    expect(t("stuck.oscTitle", "en")).toMatch(/Living Device/i);
    expect(t("stuck.oscNext", "en")).toMatch(/Living Device/i);
    expect(t("stuck.oscTitle", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("stuck.oscNext", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("debug.oscillation", "en")).toMatch(/Living Device/i);
  });
});
