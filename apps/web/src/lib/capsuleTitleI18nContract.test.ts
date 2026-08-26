import { describe, expect, it } from "vitest";
import { capsuleTitle } from "./curriculumStages";

describe("capsule title i18n", () => {
  it("localizes known spine capsules and remaining-required titles", () => {
    const en = capsuleTitle("sf.alu-or", "en");
    const pt = capsuleTitle("sf.alu-or", "pt-BR");
    expect(en.length).toBeGreaterThan(3);
    expect(pt.length).toBeGreaterThan(3);
    if (en !== pt) {
      expect(pt).not.toEqual(en);
    }
    expect(typeof capsuleTitle("sf.blink", "pt-BR")).toBe("string");
    for (const id of [
      "sf.alu-or",
      "sf.shift2",
      "sf.uart-shift",
      "sf.handshake",
      "sf.pipe-hazard",
    ] as const) {
      const enT = capsuleTitle(id, "en");
      const ptT = capsuleTitle(id, "pt-BR");
      expect(ptT.length, id).toBeGreaterThan(3);
      expect(ptT, id).not.toEqual(enT);
    }
  });
});
