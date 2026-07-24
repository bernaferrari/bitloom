import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("quality bar + ship docs track factory loop honestly", () => {
  it("documents software factory gates and keeps human AppID/stranger open", () => {
    const bar = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    const ship = readFileSync(join(root, "apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");
    const ready = readFileSync(join(root, "docs/CIRCUIT_FOUNDRY_READINESS.md"), "utf8");

    expect(bar).toMatch(/Living Device|Demand Dial/);
    expect(bar).toMatch(/Make Chip/);
    expect(bar).toMatch(/Build → Living Device glow → Optional Demand Dial → .*Make Chip → Stamp/s);
    expect(bar).toMatch(/\[ \].*Steam AppID|\[ \].*stranger/i);
    expect(bar).not.toMatch(/readyForNinetyPlusClaim.*true/);

    expect(ship).toMatch(/Make Chip|Living Device/);
    expect(ship).toMatch(/\[ \].*AppID/);
    expect(ship).toMatch(/readyForNinetyPlusClaim.*false|stays \*\*false\*\*/);

    expect(ready).toMatch(/Living Device|Make Chip/);
    expect(ready).toMatch(/not yet measured|Not MIT/i);
  });
});
