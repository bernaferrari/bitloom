import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("loop-quente calque + wire unit chrome calm in pt-BR", () => {
  it("uses ritmo and keeps compact g/n units", () => {
    for (const k of [
      "dock.centerToastNext",
      "railHost.spineDone",
      "studio.freePlayHint",
    ] as const) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/loop quente/i);
      expect(pt, k).toMatch(/ritmo/i);
    }
    expect(t("ghost.bestLine", "pt-BR")).toMatch(/\{wires\}n/);
    expect(t("ghost.bestLine", "pt-BR")).not.toMatch(/\{wires\}f/);
    expect(t("status.bridgeHolds", "pt-BR")).toMatch(/\{wires\}n/);
    expect(t("ghost.bestLine", "en")).toMatch(/\{wires\}n/);
    expect(t("dock.centerToastNext", "en")).toMatch(/toast|click|loop/i);
  });
});
