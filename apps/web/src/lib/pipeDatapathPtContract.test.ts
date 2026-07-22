import { describe, expect, it } from "vitest";
import { buildDatapathSnap } from "./datapathCoach";
import { pipeHazardLabel, buildPipeSnapshot } from "./pipeCoach";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("pipe/datapath/pathSynth PT chrome", () => {
  it("datapath branch takeaway uses Próx.-PC and risco", () => {
    const snap = buildDatapathSnap("beq", "pt-BR");
    expect(snap.takeaway).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(snap.takeaway.toLowerCase()).toMatch(/risco/);
    expect(snap.takeaway).not.toMatch(/Next-PC/);
    expect(snap.takeaway.toLowerCase()).not.toMatch(/\bhazard de controle\b/);
    expect(localizeCoachFace(snap.takeaway, "pt-BR")).toMatch(/Próx\.-PC|risco/i);
  });

  it("pipe hazard labels and blurbs prefer risco/encaminhamento", () => {
    expect(pipeHazardLabel("none", "pt-BR")).toMatch(/^risco:/);
    expect(pipeHazardLabel("control", "pt-BR")).toMatch(/risco: controle/);
    expect(pipeHazardLabel("raw", "pt-BR")).toMatch(/risco: RAW/);
    expect(pipeHazardLabel("none", "en")).toMatch(/^hazard:/);
    const pipe = buildPipeSnapshot("alu_raw", true, "pt-BR");
    expect(pipe.blurb.toLowerCase()).toMatch(/encaminhamento|raw/);
    expect(pipe.blurb.toLowerCase()).not.toMatch(/\bforwarding\b/);
    const noFwd = buildPipeSnapshot("alu_raw", false, "pt-BR");
    expect(noFwd.fix.toLowerCase()).toMatch(/encaminhamento|pausa/);
    expect(noFwd.fix.toLowerCase()).not.toMatch(/\bforwarding\b/);
  });

  it("pathSynth load_use case uses encaminhamento and Pausa/bolha", () => {
    const ps = buildPathSynthSnap("load_use", "pt-BR");
    expect(ps.prompt.toLowerCase()).toMatch(/encaminhamento/);
    expect(ps.prompt.toLowerCase()).not.toMatch(/\bforwarding\b/);
    expect(ps.checklist.join(" ").toLowerCase()).toMatch(/pausa\/bolha|bolha/);
    expect(ps.checklist.join(" ")).not.toMatch(/Stall\/bolha/);
    expect(ps.model.toLowerCase()).toMatch(/encaminhamento/);
    expect(ps.model.toLowerCase()).toMatch(/pausa \(bolha\)|bolha/);
  });
});
