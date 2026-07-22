import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("lab coach chrome i18n", () => {
  it("titles and takeaways go through localizeCoachFace", () => {
    expect(dock).toMatch(/localizeCoachFace\(bitsSnap\(\)!\.title/);
    expect(dock).toMatch(/localizeCoachFace\(kmapSnap\(\)!\.title/);
    expect(dock).toMatch(/localizeCoachFace\(voltSnap\(\)!\.title/);
    expect(dock).toMatch(/localizeCoachFace\(runSnap\(\)!\.takeaway/);
    expect(dock).toMatch(/localizeCoachFace\(suSnap\(\)!\.takeaway/);
    expect(dock).toMatch(/localizeCoachFace\(dpSnap\(\)!\.takeaway/);
    expect(dock).toMatch(/localizeCoachFace\(hdlSnap\(\)!\.takeaway/);
    expect(dock).toMatch(/localizeCoachFace\(microSnap\(\)!\.takeaway/);
    expect(dock).not.toMatch(/\|\| "Bits"\}/);
    expect(dock).not.toMatch(/\|\| "Volt"\}/);
    expect(localizeCoachFace("Majority", "pt-BR")).toMatch(/Maioria/i);
    expect(localizeCoachFace("Levels", "pt-BR")).toMatch(/Níveis|Niveis/i);
    expect(app).toMatch(/status\.scaffoldLabel/);
    expect(app).not.toMatch(/>Scaffold ·/);
    expect(dock).toMatch(/coach\.tab\.(bits|majority|volt|core)/);
    expect(dock).not.toMatch(/label: "Bits"/);
    expect(dock).not.toMatch(/label: "Majority"/);
    expect(dock).toMatch(/coach\.sec\.(pipe|core|pathSynth|setupHold)/);
    expect(dock).not.toMatch(/>\s*Pipe \s*·/);
    expect(dock).not.toMatch(/>\s*Core \s*·/);
  });
});
