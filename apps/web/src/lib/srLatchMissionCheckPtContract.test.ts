import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { localizePrimaryNextLabel } from "./primaryNextCopy";

describe("SR latch missionCheck + Advance label PT", () => {
  it("maps EN SR latch structure message", () => {
    const pt = missionCheckMessageCopy(
      "SR latch needs two cross-coupled NORs (S/R in, Q out)",
      "pt-BR",
    );
    expect(pt.toLowerCase()).toMatch(/latch sr|nors? cruzados|entrada|saída/);
    expect(pt).not.toBe("SR latch needs two cross-coupled NORs (S/R in, Q out)");
    expect(pt.toLowerCase()).not.toMatch(/s\/r in/);
  });

  it("Advance primary next label", () => {
    expect(localizePrimaryNextLabel("Advance", "pt-BR")).toMatch(/Avançar|Avançar/i);
    expect(localizePrimaryNextLabel("Advance", "en")).toBe("Advance");
  });
});
