
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

const STAGE2 = ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"] as const;

describe("Stage 2 sequential stranger surface", () => {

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
