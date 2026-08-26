import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";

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
      const tip = notTipForMission(id);
      expect(tip, id).not.toBeNull();
      expect(tip!.goal.length).toBeGreaterThan(3);
      expect(tip!.truth.length).toBeGreaterThan(3);
      expect(tip!.blurb.length).toBeGreaterThan(8);
    }
  });
});
