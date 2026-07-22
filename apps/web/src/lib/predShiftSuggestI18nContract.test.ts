import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("shift predict suggest i18n", () => {
  it("localizes Q0/Q1 before-first-edge chips", () => {
    expect(mp).toMatch(/t\("pred\.q0_q1_0_before_first_edge"/);
    expect(mp).toMatch(/t\("pred\.q0_q1_1_before_first_edge"/);
    expect(mp).not.toMatch(/>\s*Q0=Q1=0 before first edge\s*</);
    expect(mp).not.toMatch(/>\s*Q0=Q1=1 before first edge\s*</);
    expect(t("pred.q0_q1_0_before_first_edge", "pt-BR")).toMatch(/antes da primeira borda/i);
    expect(t("pred.q0_q1_1_before_first_edge", "pt-BR")).not.toBe(
      t("pred.q0_q1_1_before_first_edge", "en"),
    );
  });
});
