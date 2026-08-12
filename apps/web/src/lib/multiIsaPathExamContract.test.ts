
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARCHITECTURE_PATHS, chooseArchitecturePath, loadCampaign, saveCampaign } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));

describe("multi-ISA path + exam stranger surfaces", () => {
  it("exposes full architecture path list in studio toast", () => {
    const ids = ARCHITECTURE_PATHS.map((p) => p.id);
    expect(ids).toEqual(
      expect.arrayContaining(["logic_only", "riscv", "arm", "x86", "lc3", "beta"]),
    );

  });

  it("chooseArchitecturePath persists riscv", () => {
    localStorage.clear();
    saveCampaign({
      completed: [],
      certificationComplete: true,
      pathId: null,
      difficulty: "standard",
    } as never);
    chooseArchitecturePath("riscv", "standard");
    expect(loadCampaign().pathId).toBe("riscv");
  });
});
