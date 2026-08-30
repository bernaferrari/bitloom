import { describe, expect, it } from "vitest";
import { canSafelyPlaceImport } from "./studioCircImport";

describe("Logisim import placement safety", () => {
  it("places only a report proven to contain supported semantics", () => {
    expect(
      canSafelyPlaceImport([{ classification: "exact" }, { classification: "equivalent" }]),
    ).toBe(true);
  });

  it.each(["unsupported", "opaque_preserved", "approximated"])(
    "rejects partial placement when report contains %s data",
    (classification) => {
      expect(canSafelyPlaceImport([{ classification: "equivalent" }, { classification }])).toBe(
        false,
      );
    },
  );
});
