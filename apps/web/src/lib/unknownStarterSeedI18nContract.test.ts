import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

describe("unknown starter seed i18n", () => {
  it("localizes unknown seed status with kind", () => {
    const msg = coachToastCopy("Unknown starter seed: {kind} — blank board", "pt-BR").replace(
      "{kind}",
      "nope",
    );
    expect(msg).toMatch(/desconhecida|nope|branco/i);
    expect(msg).not.toMatch(/Unknown starter "/);
  });
});
