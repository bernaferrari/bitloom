import { describe, expect, it } from "vitest";
import { missionById } from "./missions";

describe("Stage 1 Boolean craft stranger surface", () => {
  it("ALU assemble + K-map static coaches exist", () => {
    expect(missionById("sf.alu-or")?.requirePrediction).toBe(true);
    expect(
      missionById("sf.kmap2")?.scaffold === "blueprint" ||
        missionById("sf.kmap2")?.kind === "static_cert" ||
        !!missionById("sf.kmap2")?.blueprint,
    ).toBe(true);
  });
});
