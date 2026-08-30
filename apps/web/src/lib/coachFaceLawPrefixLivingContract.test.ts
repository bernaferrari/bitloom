import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coach face Living Device teaching leads with Law/Lei", () => {
  it("prefixes Law/Lei on long MIT teaching faces and keeps Living Device tag", () => {
    const en = localizeCoachFace(
      "Bypass before writeback — the data-hazard fix you can wire on the Living Device.",
      "en",
    );
    const pt = localizeCoachFace(
      "Bypass before writeback — the data-hazard fix you can wire on the Living Device.",
      "pt-BR",
    );
    expect(en).toMatch(/^Law:/);
    expect(en).toMatch(/Living Device/);
    expect(pt).toMatch(/^Lei:/);
    expect(pt).toMatch(/Dispositivo Vivo/);
    // already-prefixed stays single
    const twice = localizeCoachFace("Law: already honest on Living Device lamps.", "en");
    expect(twice).toMatch(/^Law:/);
    expect(twice).not.toMatch(/^Law: Law:/);
    // tiny labels untouched
    expect(localizeCoachFace("ok", "en")).toBe("ok");
  });
});
