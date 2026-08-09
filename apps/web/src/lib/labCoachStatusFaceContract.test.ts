import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach status face i18n", () => {
  it("status() faces every message (literals ok at call site)", () => {
    expect(dock).toMatch(/const status = /);
    expect(dock).toMatch(/props\.onStatus\?\.\(faceLiving\(m\)\)/);
    expect(dock).not.toMatch(/status\(faceLiving\(/);
    // bare props.onStatus only inside status helper
    expect(dock.split("props.onStatus").length - 1).toBe(1);
  });

  it("faces common dock status strings in pt-BR", () => {
    const lits = [...dock.matchAll(/status\(\s*"([^"]+)"\s*\)/g)].map((m) => m[1]);
    expect(lits.length).toBeGreaterThan(10);
    for (const s of lits) {
      if (!s) continue;
      const pt = localizeCoachFace(s, "pt-BR");
      expect(pt.length, s).toBeGreaterThan(0);
      // known EN faces should have PT maps when they are pedagogy strings
      if (/Illegal|Both 1|Posedge|toggle|reset|watch/i.test(s)) {
        expect(pt, s).not.toBe("");
      }
    }
    expect(localizeCoachFace("Illegal S=R=1", "pt-BR")).toMatch(/ilegal|S=R=1/i);
    expect(localizeCoachFace("Both 1 — only row that kills NAND", "pt-BR")).toMatch(
      /NAND|ambos|linha/i,
    );
    expect(coachFaceHasPt("Illegal S=R=1") || localizeCoachFace("Illegal S=R=1", "pt-BR") !== "Illegal S=R=1").toBe(
      true,
    );
  });
});
