import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { SCALE_LADDER } from "./scaleLadder";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const doc = readFileSync(join(root, "docs/BOARD_FOUNDRY_ENDGAME.md"), "utf8");
const ladder = readFileSync(join(here, "../../docs/SCALE_LADDER.md"), "utf8");

describe("Board Foundry is optional endgame — not mandatory next chapter", () => {
  it("docs lock optional path; digital ladder unchanged; home teaser is locked honesty", () => {
    expect(doc).toMatch(/optional specialization|optional endgame/i);
    expect(doc).toMatch(/Signal Foundry/);
    expect(doc).toMatch(/Hardware Bridge/);
    expect(doc).toMatch(/Board Foundry/);
    expect(doc).toMatch(/KiCad/);
    expect(doc).toMatch(/does not supersede|not the next mandatory/i);
    expect(doc).toMatch(/Living Device|RISC-V/);
    expect(doc).toMatch(/Non-goals/);
    expect(doc).toMatch(/Mandatory PCB chapter before Steam digital quality bar/i);

    expect(ladder).toMatch(/Board Foundry/);
    expect(ladder).toMatch(/optional/);
    expect(ladder).toMatch(/BOARD_FOUNDRY_ENDGAME/);

    // Digital scale ladder code stays Device→Cluster (8 rungs) — PCB not forced into SCALE_LADDER ids
    expect(SCALE_LADDER).toHaveLength(8);
    expect(SCALE_LADDER.map((r) => r.id)).not.toContain("pcb" as never);

    expect(home).toMatch(/data-board-foundry-teaser/);
    expect(home).toMatch(/data-board-foundry-locked="1"/);
    expect(t("home.boardFoundryTeaserTitle", "en")).toMatch(/Board Foundry|Hardware Bridge|optional/i);
    expect(t("home.boardFoundryTeaserBlurb", "en")).toMatch(/RISC-V|FPGA|Living Device|not the next mandatory/i);
    expect(t("home.boardFoundryTeaserLock", "en")).toMatch(/Locked|FPGA|programmable core/i);
    expect(t("home.boardFoundryTeaserTitle", "pt-BR")).toMatch(/Board Foundry|opcional/i);
    expect(t("home.boardFoundryTeaserBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|RISC-V|FPGA/i);
  });
});
