import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COACH_FACE_PT_KEYS, coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));

function collectCoachStrings(): { blurbs: string[]; titles: string[] } {
  const blurbs: string[] = [];
  const titles: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { readdirSync } = require("node:fs") as typeof import("node:fs");
  for (const name of readdirSync(here)) {
    if (!name.endsWith("Coach.ts")) continue;
    const src = readFileSync(join(here, name), "utf8");
    for (const m of src.matchAll(/\bblurb:\s*"((?:\\.|[^"\\])*)"/g)) {
      const d = m[1];
      if (!d) continue;
      blurbs.push(d);
    }
    for (const m of src.matchAll(/\btitle:\s*"((?:\\.|[^"\\])*)"/g)) {
      const d = m[1];
      if (!d) continue;
      titles.push(d);
    }
  }
  return { blurbs: [...new Set(blurbs)], titles: [...new Set(titles)] };
}

describe("coach face copy i18n", () => {
  it("covers every unique coach blurb and title for pt-BR", () => {
    const { blurbs, titles } = collectCoachStrings();
    expect(blurbs.length).toBeGreaterThan(20);
    expect(titles.length).toBeGreaterThan(25);
    const missing = [...blurbs, ...titles].filter((s) => !coachFaceHasPt(s));
    expect(missing, missing.join(" | ")).toEqual([]);
    expect(COACH_FACE_PT_KEYS.length).toBeGreaterThan(70);
  });

  it("localizes sample faces and keeps EN identity", () => {
    const sample = "Clocks don't forgive — timing is an edge neighborhood contract.";
    expect(localizeCoachFace(sample, "en")).toMatch(/Living Device/i);
    expect(localizeCoachFace(sample, "en")).toMatch(/Clocks don't forgive|timing/i);
    expect(localizeCoachFace(sample, "pt-BR")).toMatch(/Clocks não perdoam|vizinhança da borda/);
    expect(localizeCoachFace("Predict first", "pt-BR")).toBe("Preveja primeiro");
  });

  it("dock wraps face blurbs through localizeCoachFace", () => {
    const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
    expect(dock).toMatch(/faceLiving/);
    expect(dock).toMatch(/coachFaceCopy/);
    expect(dock).toMatch(/faceLiving\([\s\S]*?\.blurb/);
    expect(dock).not.toMatch(/faceLiving\(faceLiving/);
    // titles also localized on live faces
    expect(dock).toMatch(/faceLiving\([\s\S]*?\.title/);
  });

  it("keeps empty safe", () => {
    expect(localizeCoachFace(null, "pt-BR")).toBe("");
    expect(localizeCoachFace(undefined, "en")).toBe("");
  });
});
