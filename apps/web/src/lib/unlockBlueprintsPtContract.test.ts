import { describe, expect, it } from "vitest";
import { unlockCopy } from "./researchCopy";
import { UNLOCKS } from "./unlocks";

describe("unlock Blueprints PT", () => {
  it("dual-glosses blueprints and covers every unlock id", () => {
    const bp = unlockCopy("blueprints", "pt-BR", {
      title: "Blueprints",
      blurb: "Save and stamp selections.",
    });
    expect(bp.title.toLowerCase()).toMatch(/blueprint|planta/);
    expect(bp.title).not.toBe("Blueprints");
    expect(bp.blurb.toLowerCase()).toMatch(/carimb|salv/);
    const basics = unlockCopy("palette-basics", "pt-BR", {
      title: "Basics",
      blurb: "I/O and gates on the canvas.",
    });
    expect(basics.blurb.toLowerCase()).toMatch(/desenho|portas|e\/s|i\/o/);
    expect(basics.blurb.toLowerCase()).not.toMatch(/canvas/);
    for (const u of UNLOCKS) {
      const c = unlockCopy(u.id, "pt-BR", u);
      expect(c.title.length).toBeGreaterThan(2);
      expect(c.blurb.length).toBeGreaterThan(4);
    }
  });
});
