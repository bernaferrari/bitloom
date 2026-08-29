import { describe, expect, it } from "vitest";
import { ARCHITECTURE_PATHS } from "./campaignPaths";
import { pathCopy } from "./pathCopy";
import { ISA_FAMILIES } from "./isaLab";

describe("ISA path blurbs keep factory continuity", () => {
  it("CPU ISA EN blurbs mention Living Device, Make Chip, demand, or factory", () => {
    const factoryish = /Living Device|Make Chip|demand|factory|fabric|seals/i;
    for (const id of ["riscv", "arm", "x86", "lc3", "beta"] as const) {
      const fam = ISA_FAMILIES.find((f) => f.id === id);
      expect(fam, id).toBeTruthy();
      expect(fam!.blurb, id).toMatch(factoryish);
      const path = ARCHITECTURE_PATHS.find((p) => p.id === id);
      if (path) {
        const pt = pathCopy(id, "pt-BR", path);
        expect(pt.blurb, id + " pt").toMatch(
          /Dispositivo Vivo|Make Chip|demanda|fábrica|tecido|selos/i,
        );
      }
    }
  });
});
