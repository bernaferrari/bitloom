import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("arm foundry module places inventory", () => {
  it("armFoundryModule resolves inventory and arms C-SUBCIRCUIT place", () => {
    const i = app.indexOf("function armFoundryModule");
    const body = app.slice(i, i + 1200);
    expect(body).toMatch(/foundryFloor\(\)|loadFoundryFloor/);
    expect(body).toMatch(/modules\[0\]|find\(/);
    expect(body).toMatch(/setArmedFoundryMod/);
    expect(body).toMatch(/choosePlaceType\("C-SUBCIRCUIT"\)/);
    expect(body).toMatch(/touchModuleUse|patchFoundry/);
    expect(body).not.toMatch(/void floor/);
    expect(body).toMatch(/foundryFloor\(\)/);
  });

  it("C-SUBCIRCUIT place prefers armedFoundryMod ref", () => {
    expect(app).toMatch(/armedFoundryMod\(\)/);
    expect(app).toMatch(/placeOpts\.refCircuitId = armed\.ref/);
  });
});
