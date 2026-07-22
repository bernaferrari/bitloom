import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("coach face hazard/iff/posedge PT calm labels", () => {
  it("SAFE iff, pipe hazard title, JK posedge, width storage", () => {
    const safe = localizeCoachFace(
      "SAFE iff exactly one lamp is hot — mutex / one-hot encoding check.",
      "pt-BR",
    );
    expect(safe.toLowerCase()).toMatch(/sse/);
    expect(safe.toLowerCase()).not.toMatch(/\biff\b/);
    const jk = localizeCoachFace(
      "JK on posedge via D=(J∧¬Q)∨(¬K∧Q) — hold/set/reset/toggle in one cell.",
      "pt-BR",
    );
    expect(jk.toLowerCase()).toMatch(/borda de subida/);
    expect(jk.toLowerCase()).not.toMatch(/\bposedge\b/);
    const stall = localizeCoachFace("Stall/bubble or schedule around it", "pt-BR");
    expect(stall.toLowerCase()).toMatch(/pausa\/bolha|pausa/);
    expect(stall.toLowerCase()).not.toMatch(/^stall\//);
    const y = localizeCoachFace("Y = A ∧ ¬Q   (Q ← A on posedge)", "pt-BR");
    expect(y.toLowerCase()).toMatch(/borda de subida/);
    expect(y.toLowerCase()).not.toMatch(/\bposedge\b/);
    const width = missionCheckMessageCopy(
      "Label the four registers r0..r3 (width arc storage)",
      "pt-BR",
    );
    expect(width.toLowerCase()).toMatch(/armazenamento/);
    expect(width.toLowerCase()).not.toMatch(/\bstorage\b/);
  });
});
