import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { missionCopy } from "./missionCopy";
import { stageCopy } from "./stageCopy";

describe("RV explain/build PT avoids espinha and bare builder/core run", () => {
  it("rv-explain tip title + rv32i-build reward", () => {
    const tip = notTipForMission("sf.rv-explain", "pt-BR")!;
    expect(tip.title.toLowerCase()).toMatch(/eixo rv|explique o eixo/);
    expect(tip.title.toLowerCase()).not.toMatch(/espinha/);
    expect(tip.truth).toMatch(/EXPLICAR|causalidade/i);
    expect(tip.truth).not.toMatch(/^Explain /);
    const pipeGoal = notTipForMission("sf.pipe-hazard", "pt-BR")!;
    // pipe already risco; check related alu/timing tip if present
    const build = missionCopy("sf.rv32i-build", "pt-BR", {
      title: "x",
      desire: "x",
      goal: "y",
      blurb: "z",
      reward: "RV32I builder unlocked",
    });
    expect(build.reward ?? "").toMatch(/Construtor RV32I/i);
    expect(build.reward ?? "").not.toMatch(/builder/i);
  });

  it("foundations stage blurb uses Lab central run", () => {
    const st = stageCopy("foundations", "pt-BR", {
      title: "Foundations",
      blurb: "Cert Gate-1 — Boolean, CMOS, timing and the first core run.",
      narrative: "n",
    });
    expect(st.blurb.toLowerCase()).toMatch(/lab central/);
    expect(st.blurb.toLowerCase()).not.toMatch(/\bcore run\b/);
    const en = notTipForMission("sf.rv-explain", "en")!;
    expect(en.title.toLowerCase()).toMatch(/explain|spine|rv/i);
  });
});
