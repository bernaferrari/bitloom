import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

describe("coach toast copy names Living Device on live lab prompts", () => {
  it("EN and PT living lab toasts mention Living Device / Dispositivo Vivo", () => {
    const en = coachToastCopy(
      "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction",
      "en",
    );
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/AND|LED|predict/i);
    const pt = coachToastCopy(
      "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction",
      "pt-BR",
    );
    expect(pt).toMatch(/Dispositivo Vivo/i);
    const half = coachToastCopy(
      "Half-adder lab — place XOR→Sum LED and AND→Carry LED, then lock prediction",
      "en",
    );
    expect(half).toMatch(/Living Device/i);
  });
});
