
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

describe("Stage 1 Boolean craft stranger surface", () => {
  it("ALU assemble + K-map static coaches exist", () => {

    expect(missionById("sf.alu-or")?.requirePrediction).toBe(true);
    expect(missionById("sf.kmap2")?.scaffold === "blueprint" || missionById("sf.kmap2")?.kind === "static_cert" || !!missionById("sf.kmap2")?.blueprint).toBe(true);
  });

});
