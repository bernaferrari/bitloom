import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { missionById } from "./missions";

describe("RV assemble honesty — spine + Core lab, not a designed core", () => {
  it("checker and coach ask for labeled spine wires then Core Sum 1..3", () => {
    const m = missionById("sf.rv32i-build");
    expect(m).toBeTruthy();

    const missing = missionCheckMessageCopy(
      "Place labeled spine blocks (not a finished core): missing PC, ALU",
      "en",
    );
    expect(missing).toMatch(/spine|not a finished core|Living Device/i);
    expect(missing).not.toMatch(/you designed a core/i);
    const missingPt = missionCheckMessageCopy(
      "Place labeled spine blocks (not a finished core): missing PC, ALU",
      "pt-BR",
    );
    expect(missingPt).toMatch(/eixo|core pronto|Dispositivo Vivo|faltando/i);

    const wire = missionCheckMessageCopy(
      "Wire the datapath spine on Living Device (near block bodies): need PC→IMEM",
      "en",
    );
    expect(wire).toMatch(/Living Device|spine|PC→IMEM/i);
    const wirePt = missionCheckMessageCopy(
      "Wire the datapath spine on Living Device (near block bodies): need PC→IMEM",
      "pt-BR",
    );
    expect(wirePt).toMatch(/Dispositivo Vivo|eixo|PC→IMEM/i);

    const core = missionCheckMessageCopy(
      "Spine wired on Living Device — run Core lab · Sum 1..3 until x5=6 (assemble + run, not a paper core)",
      "en",
    );
    expect(core).toMatch(/Core lab|Sum 1\.\.3|Living Device|paper core/i);
    expect(core).not.toMatch(/you designed a core/i);
    const corePt = missionCheckMessageCopy(
      "Spine wired on Living Device — run Core lab · Sum 1..3 until x5=6 (assemble + run, not a paper core)",
      "pt-BR",
    );
    expect(corePt).toMatch(/Lab central|Soma 1\.\.3|Dispositivo Vivo|papel/i);
    expect(m?.id).toBe("sf.rv32i-build");
    expect(`${m?.goal ?? ""} ${m?.hint ?? ""}`).not.toMatch(/you designed a core/i);
  });
});
