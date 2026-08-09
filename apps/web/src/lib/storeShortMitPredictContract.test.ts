import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Steam short description MIT + honesty", () => {
  it("EN short blurb names Predict, optional demand, not MIT official", () => {
    const root = join(__dirname, "../../../..");
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const m = store.match(/## Short description[^\n]*\n([^\n]+)/);
    expect(m).toBeTruthy();
    const line = m![1];
    expect(line).toBeDefined();
    expect(line!.length).toBeLessThanOrEqual(300);
    expect(line).toMatch(/Predict/i);
    expect(line).toMatch(/Make Chip|RISC/i);
    expect(line).toMatch(/optional|Demand/i);
    expect(line).toMatch(/not MIT official|not MIT-affiliated|No MIT/i);
  });
});
