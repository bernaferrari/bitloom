import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("mission fail status i18n", () => {
  it("routes connectedMsg and primary fails through missionCheckMessageCopy", () => {
    const en = "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B";
    expect(missionCheckMessageCopy(en, "pt-BR")).toMatch(/XNOR|Igualdade/i);
    expect(missionCheckMessageCopy(en, "pt-BR")).not.toBe(en);
  });
});
