import { describe, expect, it } from "vitest";
import { componentCopy, componentCopyCoverageIds } from "./componentCopy";

describe("palette component copy names Living Device", () => {
  it("assert, gates, instruments, and sequential parts point at Living Device", () => {
    expect(componentCopyCoverageIds().length).toBeGreaterThan(20);
    const samples = [
      "C-ASSERT",
      "C-NOT",
      "C-AND",
      "C-XOR",
      "C-MUX2",
      "C-LED",
      "C-REGISTER",
      "C-CLOCK",
      "C-SCOPE",
      "C-CODE",
      "C-SUBCIRCUIT",
      "C-TFF",
    ];
    for (const id of samples) {
      const en = componentCopy(id, "en", { name: id, description: "base" });
      expect(en.description, id).toMatch(/Living Device/i);
      const pt = componentCopy(id, "pt-BR", { name: id, description: "base" });
      expect(pt.description, id).toMatch(/Dispositivo Vivo/i);
    }
    expect(componentCopy("C-ASSERT", "en", {}).description.toLowerCase()).toMatch(
      /assert|green|expect/,
    );
  });
});
