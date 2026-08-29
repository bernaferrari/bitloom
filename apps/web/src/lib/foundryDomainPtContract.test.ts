import { describe, expect, it } from "vitest";
import { domainCopy } from "./foundryCopy";

describe("foundry domain PT", () => {
  it("dual-glosses hall names and translates computer_org blurb", () => {
    const org = domainCopy("computer_org", "pt-BR", {
      title: "Computer organization",
      chapter: "Machine Hall",
      blurb: "Datapath, multicycle vs single-cycle, exceptions, DFT.",
    });
    expect(org.chapter.toLowerCase()).toMatch(/máquina|maquina|machine hall/);
    expect(org.blurb.toLowerCase()).toMatch(/caminho de dados|datapath/);
    expect(org.blurb.toLowerCase()).toMatch(
      /ciclo único|ciclo unico|single-cycle|multi-ciclo|multiciclo/,
    );
    expect(org.blurb).not.toMatch(/^Datapath, multicycle/);

    const comb = domainCopy("combinational_hdl", "pt-BR", {
      title: "x",
      chapter: "Blueprint compiler",
      blurb: "y",
    });
    expect(comb.chapter.toLowerCase()).toMatch(/planta|blueprint/);

    const pipe = domainCopy("microarchitecture", "pt-BR", {
      title: "x",
      chapter: "Pipeworks",
      blurb: "Pipeline, hazards, CPI.",
    });
    expect(pipe.chapter.toLowerCase()).toMatch(/pipeline|pipeworks|oficina/);
    expect(pipe.blurb.toLowerCase()).toMatch(/risco|hazard/);
  });
});
