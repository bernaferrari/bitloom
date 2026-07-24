import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("steam-readiness quality bar floor regex tracks 700+ stranger pack", () => {
  it("snapshot predicate accepts 4xx–9xx stranger floors", () => {
    const src = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(src).toMatch(/\[4-9\]\\d\{2\}\\+/);
    expect(src).not.toMatch(/\[45\]\\d\{2\}\\+\.test\(qb\)/);
    const bar = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/[4-9]\d{2}\+/);
    expect(bar).toMatch(/readyForNinetyPlusClaim/);
    expect(bar).toMatch(/Make Chip|Living Device/);
  });
});
