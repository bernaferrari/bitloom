
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


const STAGE2 = ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"] as const;

describe("Stage 2 sequential stranger surface", () => {
  it("living assemble + setup/hold static coaches exist", () => {
    expect(appAll).toMatch(/Assemble 4-bit up-counter/);
    expect(appAll).toMatch(/Assemble Gray nibble walk/);
    expect(appAll).toMatch(/Fill setup\/hold notes · submit/);
    expect(appAll).toMatch(/Assemble UART sample shift/);
    expect(appAll).toMatch(/counter4TextbookPlan/);
    for (const id of STAGE2) {
      expect(missionById(id), id).toBeTruthy();
      expect(appAll, id).toContain(id);
    }
  });

  it("setup-live is Living Device capture before closed desk", () => {
    const live = missionById("sf.setup-live")!;
    expect(live.scaffold).toBe("living");
    expect(live.seed).toBe("setup-live");
  });

  it("setup-hold is closed-tool desk style", () => {
    const m = missionById("sf.setup-hold")!;
    expect(
      m.scaffold === "blueprint" ||
        m.kind === "static_cert" ||
        m.kind === "design_review" ||
        !!m.blueprint,
    ).toBe(true);
  });
});
