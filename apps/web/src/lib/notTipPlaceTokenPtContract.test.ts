import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { placeWhatCopy } from "./placeTokenCopy";

describe("notTip + placeToken PT first-hour / RV chrome", () => {
  it("half-add + pipe + rv tips", () => {
    const ha = notTipForMission("sf.half-add", "pt-BR")!;
    expect(ha.title.toLowerCase()).toMatch(/meio-somador/);
    expect(ha.title.toLowerCase()).not.toMatch(/half adder|half-adder/);
    expect(ha.truth.toLowerCase()).toMatch(/soma|carry\/vai-um|vai-um/);
    expect(ha.truth.toLowerCase()).not.toMatch(/^sum =/i);
    const pipe = notTipForMission("sf.pipe-hazard", "pt-BR")!;
    expect(pipe.title.toLowerCase()).toMatch(/risco/);
    expect(pipe.title.toLowerCase()).not.toMatch(/\bhazard\b/);
    expect(pipe.goal.toLowerCase()).toMatch(/pausa|encaminhamento/);
    expect(pipe.goal.toLowerCase()).not.toMatch(/\bstall\/forward\b/);
    const rv = notTipForMission("sf.rv32i-build", "pt-BR")!;
    expect(rv.goal.toLowerCase()).toMatch(/eixo|lab central/);
    expect(rv.goal.toLowerCase()).not.toMatch(/espinha|laboratório do núcleo/);
    expect(rv.blurb).toMatch(/MONTAR|RODAR/);
    expect(rv.blurb).not.toMatch(/\bBUILD\b|\bRUN\b/);
    const en = notTipForMission("sf.half-add", "en")!;
    expect(en.title.toLowerCase()).toMatch(/half|add/);
  });

  it("place tokens half-adder / next-pc / core lab", () => {
    expect(placeWhatCopy("Half-adder wired", "pt-BR")).toMatch(/Meio-somador/i);
    expect(placeWhatCopy("Half-adder wired", "pt-BR")).not.toMatch(/Half-adder/i);
    expect(placeWhatCopy("Next-PC mux assembled", "pt-BR")).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(placeWhatCopy("Next-PC mux assembled", "pt-BR")).not.toMatch(/Next-PC/i);
    expect(placeWhatCopy("RV spine + Core lab ready", "pt-BR")).toMatch(/Lab central/i);
    expect(placeWhatCopy("RV spine + Core lab ready", "pt-BR")).toMatch(/Eixo RV/i);
    expect(placeWhatCopy("RV spine + Core lab ready", "pt-BR")).not.toMatch(/Core lab|Spine RV/i);
    expect(placeWhatCopy("Half-adder wired", "en")).toMatch(/Half-adder/i);
  });
});
