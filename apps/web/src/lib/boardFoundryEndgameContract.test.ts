import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { SCALE_LADDER } from "./scaleLadder";

describe("Board Foundry is optional endgame — not mandatory next chapter", () => {
  it("docs lock optional path; digital ladder unchanged; home teaser is locked honesty", () => {
    expect(SCALE_LADDER).toHaveLength(8);
    expect(SCALE_LADDER.map((r) => r.id)).not.toContain("pcb" as never);
    expect(t("home.boardFoundryTeaserTitle", "en")).toMatch(
      /Board Foundry|Hardware Bridge|optional/i,
    );
    expect(t("home.boardFoundryTeaserBlurb", "en")).toMatch(
      /RISC-V|FPGA|Living Device|not the next mandatory/i,
    );
    expect(t("home.boardFoundryTeaserLock", "en")).toMatch(/Locked|FPGA|programmable core/i);
    expect(t("home.boardFoundryTeaserTitle", "pt-BR")).toMatch(/Board Foundry|opcional/i);
    expect(t("home.boardFoundryTeaserBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|RISC-V|FPGA/i);
  });
});
