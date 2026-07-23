import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { stageCopy } from "./stageCopy";
import { achievementCopy } from "./achievementCopy";

describe("RV spine PT avoids bare datapath/REGFILE/commit-then-verify", () => {
  it("mission checks + wire spine regex", () => {
    const labeled = missionCheckMessageCopy(
      "Single-cycle RV datapath labeled + Core lab green",
      "pt-BR",
    );
    expect(labeled.toLowerCase()).toMatch(/caminho de dados/);
    expect(labeled.toLowerCase()).not.toMatch(/\bdatapath\b/);
    expect(labeled).toMatch(/Lab central/);
    const pred = missionCheckMessageCopy(
      "Prediction required before testing \u2014 MIT-style commit then verify",
      "pt-BR",
    );
    expect(pred.toLowerCase()).toMatch(/trave-e-verifique/);
    expect(pred.toLowerCase()).not.toMatch(/commit-then-verify/);
    const wire = missionCheckMessageCopy(
      "Wire the datapath spine on Living Device (near block bodies): need PC→IMEM",
      "pt-BR",
    );
    expect(wire.toLowerCase()).toMatch(/caminho de dados/);
    expect(wire.toLowerCase()).not.toMatch(/\bdatapath\b/);
  });

  it("mission/stage/achievement overlays", () => {
    const hint = scaffoldHintCopy(
      "sf.rv32i-build",
      "pt-BR",
      "Wire PC→IMEM→REGFILE…",
    );
    expect(hint.toLowerCase()).toMatch(/banco de regs|lab central/);
    expect(hint).not.toMatch(/REGFILE/);
    const mux = missionCopy("sf.mux21", "pt-BR", {
      title: "x",
      desire: "x",
      goal: "y",
      blurb: "z",
      reward: "Datapath select unlocked",
    });
    expect(mux.reward ?? "").toMatch(/Seletor de caminho de dados/i);
    expect(mux.reward ?? "").not.toMatch(/Select de/i);
    const st = stageCopy("rv32i_build", "pt-BR", {
      title: "Build RV32I slice",
      blurb: "Build a single-cycle RV datapath on the board.",
      narrative: "n",
    });
    expect(st.blurb.toLowerCase()).toMatch(/caminho de dados/);
    expect(st.blurb.toLowerCase()).not.toMatch(/\bdatapath\b/);
    const width = stageCopy("width", "pt-BR", {
      title: "N-bit datapath",
      blurb: "Same ideas at 4 and 8 bits.",
      narrative: "n",
    });
    expect(width.title.toLowerCase()).toMatch(/caminho de dados/);
    expect(width.title.toLowerCase()).not.toMatch(/\bdatapath\b/);
    const ach = achievementCopy("rv_builder", "pt-BR", {
      title: "Core artisan",
      blurb: "Build the RV datapath scaffold.",
    });
    expect(ach.blurb.toLowerCase()).toMatch(/caminho de dados/);
    expect(ach.blurb.toLowerCase()).not.toMatch(/\bdatapath\b/);
  });
});
