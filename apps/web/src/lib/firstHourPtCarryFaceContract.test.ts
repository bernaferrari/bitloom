import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { localizeCoachFace } from "./coachFaceCopy";
import { buildDatapathSnap } from "./datapathCoach";
import { buildHsSnap, stepHandshake } from "./handshakeCoach";

describe("first-hour Carry dual + coach face/datapath PT", () => {
  it("half-adder mission check Carry dual", () => {
    const msg = missionCheckMessageCopy(
      "Half-adder needs XOR→Sum and AND→Carry (share A,B)",
      "pt-BR",
    );
    expect(msg).toMatch(/Carry\/vai-um|vai-um/i);
    expect(msg).toMatch(/Soma/i);
  });

  it("full-adder mission check uses Soma not bare Sum", () => {
    const msg = missionCheckMessageCopy(
      "Full-adder needs 2×XOR, 2×AND, and OR (Sum = A⊕B⊕Cin, Cout = majority)",
      "pt-BR",
    );
    expect(msg).toMatch(/Soma =/);
    expect(msg).not.toMatch(/\bSum =/);
  });

  it("coach face Core Lab + screenshot", () => {
    const en = "Core Lab runs a tiny RV32I subset — proof is register state, not a screenshot.";
    const pt = localizeCoachFace(en, "pt-BR");
    expect(pt.toLowerCase()).toMatch(/lab central/);
    expect(pt.toLowerCase()).not.toMatch(/core lab/);
    expect(pt.toLowerCase()).toMatch(/captura de tela/);
    expect(pt.toLowerCase()).not.toMatch(/screenshot/);
  });

  it("datapath coach PT uses caminho de dados / busca", () => {
    const beq = buildDatapathSnap("beq", "pt-BR");
    expect(beq.blurb.toLowerCase()).toMatch(/caminho de dados|busca/);
    expect(beq.blurb.toLowerCase()).not.toMatch(/\bdatapath\b/);
    expect(beq.blurb.toLowerCase()).not.toMatch(/\bfetch\b/);
    const en = buildDatapathSnap("beq", "en");
    expect(en.blurb.toLowerCase()).toMatch(/datapath|fetch|beat|regs/);
  });

  it("handshake PT keeps protocol FIRE/STALL while notes stay calm", () => {
    const fire = buildHsSnap({
      valid: true,
      ready: true,
      transfers: 0,
      stallBeats: 0,
      locale: "pt-BR",
    });
    expect(fire.blurb.toLowerCase()).toMatch(/fire|payload|valid/);
    const step = stepHandshake({
      valid: true,
      ready: false,
      transfers: 0,
      stallBeats: 2,
      locale: "pt-BR",
    });
    expect(step.note.toLowerCase()).toMatch(/espera|payload|ciclo/);
  });
});
