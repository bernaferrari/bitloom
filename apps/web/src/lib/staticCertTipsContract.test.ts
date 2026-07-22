import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

const STATIC_CERTS = [
  "sf.or-static",
  "sf.voltage",
  "sf.cpi-reflect",
  "sf.rv-explain",
  "sf.handshake",
  "sf.kmap2",
  "sf.meta-sync",
  "sf.fp-order",
  "sf.datapath1",
  "sf.cache-hit",
  "sf.path-synth",
  "sf.cla-idea",
  "sf.setup-hold",
  "sf.pipe-hazard",
  "sf.x86-micro",
] as const;

describe("static cert tips + RV coach", () => {
  it("every static cert has a stuck tip", () => {
    for (const id of STATIC_CERTS) {
      const t = notTipForMission(id);
      expect(t, id).not.toBeNull();
      expect(t!.goal.length).toBeGreaterThan(3);
      expect(t!.truth.length).toBeGreaterThan(3);
      expect(t!.blurb.length).toBeGreaterThan(8);
    }
  });

  it("RV dock exposes blurb and lanes", () => {
    expect(dock).toMatch(/data-rv-blurb/);
    expect(dock).toMatch(/data-rv-lanes/);
    expect(dock).toMatch(/data-rv-decode-line/);
    expect(dock).toMatch(/data-rv-mode/);
  });
});
