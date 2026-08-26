import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("missionCheck pt-BR no EN leak", () => {
  it("returns empty for unmapped EN and app avoids || result.message", () => {
    expect(
      missionCheckMessageCopy(
        "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin",
        "pt-BR",
      ),
    ).toMatch(/AND|Portas|pino/i);
    expect(missionCheckMessageCopy("Totally unknown structure fail XYZ", "pt-BR")).toBe("");
    expect(missionCheckMessageCopy("Totally unknown structure fail XYZ", "en")).toBe(
      "Totally unknown structure fail XYZ",
    );
  });
});
