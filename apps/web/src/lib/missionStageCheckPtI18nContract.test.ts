import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { stageCopy } from "./stageCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("mission/stage/check PT overlays avoid bare EN board/spine/Core lab", () => {
  it("localizes high-vis Gate-1 and RV strings", () => {
    const rv = missionCopy("sf.rv32i-sum", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "b",
    });
    expect(rv.goal.toLowerCase()).toMatch(/lab central|soma 1/);
    expect(rv.goal).not.toMatch(/Core lab/);
    expect(rv.goal).not.toMatch(/\bSum 1/);

    const build = missionCopy("sf.rv32i-build", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "b",
    });
    expect((build.title + build.desire + build.goal).toLowerCase()).toMatch(
      /esqueleto|eixo|ciclo único|placa/,
    );
    expect(build.title + build.desire + build.goal).not.toMatch(
      /scaffold|\bboard\b|\bspine\b|Core lab/i,
    );

    const st = stageCopy("rv32i_build", "pt-BR", {
      title: "t",
      blurb: "b",
      narrative: "n",
    });
    expect(st.blurb).toMatch(/ciclo único|Lab central/i);
    expect(st.blurb).not.toMatch(/single-cycle|Core lab/);

    const check = missionCheckMessageCopy(
      "Run Core lab · Sum 1..3 until x5=6 (Arch tab → Core lab)",
      "pt-BR",
    );
    expect(check).toMatch(/Lab central|Soma 1/i);
    expect(check).not.toMatch(/Core lab/);
    expect(check).not.toMatch(/\bArch\b/);

    const half = missionCheckMessageCopy(
      "Half-adder needs XOR→Sum and AND→Carry (share A,B)",
      "pt-BR",
    );
    expect(half).toMatch(/meio-somador|Soma/i);
    expect(half).not.toMatch(/Half-adder/);

    const boss = missionCopy("sf.gate1-boss", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "b",
    });
    expect(boss.blurb).toMatch(/Chefe|multi/i);
    expect(boss.blurb).not.toMatch(/\bBoss\b/);

    const stNar = stageCopy("rv32i_build", "pt-BR", {
      title: "t",
      blurb: "b",
      narrative: "n",
    });
    expect(stNar.narrative).toMatch(/Lab central|Soma 1|área de desenho|Eixo/i);
    expect(stNar.narrative).not.toMatch(/Core Sum|\bcanvas\b/i);
  });
});
