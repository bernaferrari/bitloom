
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("cert finale stranger coaches", () => {
  it("toggle shift boss CTAs", () => {
    expect(appSrcAll).toMatch(/Build T-FF · lock Q=0/);
    expect(appSrcAll).toMatch(/Build shift-reg · lock Q0=0 Q1=0/);
    expect(appSrcAll).toMatch(/Clear Gate-1 boss · NAND|gate1BossCtaLabel/);
    expect(appSrcAll).toMatch(/Submit boss static finale|gate1BossCtaLabel/);
    expect(appSrcAll).toMatch(/Gate-1 boss cleared|status\.gate1BossCleared/);

    expect(appSrcAll).toMatch(/fsmToggleBridgeSegments/);
    expect(appSrcAll).toMatch(/shiftRegBridgeSegments/);
    expect(appSrcAll).toMatch(/gate1BossNandBridgeSegments/);
    expect(appSrcAll).toMatch(/sf\.fsm-toggle/);
    expect(appSrcAll).toMatch(/sf\.shift-reg/);
    expect(appSrcAll).toMatch(/sf\.gate1-boss/);
  });
});
