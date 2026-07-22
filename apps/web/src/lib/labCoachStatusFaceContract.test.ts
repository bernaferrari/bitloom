import { describe, expect, it } from "vitest";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach status face i18n", () => {
  it("routes literal status() strings through localizeCoachFace", () => {
    const lits = [...dock.matchAll(/status\(\s*"([^"]+)"\s*\)/g)].map((m) => m[1]);
    expect(lits, "no bare status(\"...\") left").toEqual([]);
    expect(dock).toMatch(/status\(localizeCoachFace\("/);
  });

  it("faces common dock status strings in pt-BR", () => {
    const samples = [
      "Both 1 — only row that kills NAND",
      "Illegal S=R=1",
      "A rose while Q=0 — Y should pulse",
      "Legal one-hot walk",
      "Counter reset",
    ];
    for (const s of samples) {
      expect(coachFaceHasPt(s), s).toBe(true);
      const pt = localizeCoachFace(s, "pt-BR");
      expect(pt.length).toBeGreaterThan(3);
      expect(pt).not.toBe(""); // identity or translated
    }
    expect(localizeCoachFace("Illegal S=R=1", "pt-BR")).toMatch(/ilegal|S=R=1/i);
    expect(localizeCoachFace("Both 1 — only row that kills NAND", "pt-BR")).toMatch(
      /NAND|ambos|linha/i,
    );
  });
});
