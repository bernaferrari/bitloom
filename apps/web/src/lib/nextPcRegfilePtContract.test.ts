import { describe, expect, it } from "vitest";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { achievementCopy } from "./achievementCopy";
import { localizeCoachFace } from "./coachFaceCopy";
import { stageCopy } from "./stageCopy";

describe("Next-PC / regfile PT uses Próx.-PC and banco de regs", () => {
  it("branch-pc mission + reg-w4 reward", () => {
    const m = missionCopy("sf.branch-pc", "pt-BR", {
      title: "Next-PC mux",
      desire: "Branch taken steers PC.",
      goal: "y",
      blurb: "z",
    });
    expect(m.title).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(m.title).not.toMatch(/Next-PC/i);
    expect(m.desire.toLowerCase()).toMatch(/tomado|queda contínua|alvo/);
    expect(m.desire.toLowerCase()).not.toMatch(/fall-through|branch taken/i);
    const hint = scaffoldHintCopy("sf.branch-pc", "pt-BR", "Next-PC: MUX2…");
    expect(hint).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(hint).not.toMatch(/Next-PC/i);
    const rew = missionCopy("sf.reg-w4", "pt-BR", {
      title: "x",
      desire: "x",
      goal: "y",
      blurb: "z",
      reward: "4-slot regfile unlocked",
    });
    expect(rew.reward ?? "").toMatch(/banco de regs/i);
    expect(rew.reward ?? "").not.toMatch(/\bregfile\b/i);
  });

  it("coach face + achievement + pipeline stage", () => {
    const face = localizeCoachFace(
      "Branch is why Next-PC is a mux — control hazard root before pipelining.",
      "pt-BR",
    );
    expect(face).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(face.toLowerCase()).toMatch(/risco de controle/);
    expect(face).not.toMatch(/Next-PC/i);
    expect(face.toLowerCase()).not.toMatch(/\bhazard de controle\b/);
    const store = localizeCoachFace(
      "Store is a side exit — control must not also write the regfile.",
      "pt-BR",
    );
    expect(store.toLowerCase()).toMatch(/banco de regs/);
    expect(store.toLowerCase()).not.toMatch(/\bregfile\b/);
    const ach = achievementCopy("regfile_wright", "pt-BR", {
      title: "Archivist",
      blurb: "Clear the two-slot regfile.",
    });
    expect(ach.blurb.toLowerCase()).toMatch(/banco de regs/);
    expect(ach.blurb.toLowerCase()).not.toMatch(/\bregfile\b/);
    const pipe = stageCopy("pipeline", "pt-BR", {
      title: "Pipeline",
      blurb: "Hazards and CPI.",
      narrative: "load-use, forwarding, bubbles",
    });
    expect(pipe.narrative.toLowerCase()).toMatch(/encaminhamento/);
    expect(pipe.narrative.toLowerCase()).not.toMatch(/\bforwarding\b/);
  });
});
