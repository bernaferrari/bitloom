import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("release scorecard honesty", () => {
  it("matches shipping spine and keeps Steam/parity humans honest", () => {
    const doc = readFileSync(join(root, "docs/release-scorecard.md"), "utf8");
    expect(doc).toMatch(/M0 Foundation[\s\S]*\*\*done\*\*/);
    expect(doc).toMatch(/M1 Editor core[\s\S]*\*\*done\*\*/);
    expect(doc).toMatch(/M9 Polish[\s\S]*in progress/i);
    expect(doc).toMatch(/QG-GATE1/);
    expect(doc).toMatch(/gate1:smoke/);
    expect(doc).toMatch(/steam:ship-check|steam:readiness/);
    expect(doc).toMatch(/AppID/);
    expect(doc).toMatch(/never auto-claimed|human only|STRANGER_PANEL/i);
    expect(doc).toMatch(/QG-PARITY[\s\S]*not met/i);
    expect(doc).toMatch(/Support FAQ/i);
    expect(doc).not.toMatch(/\| M1 Editor Core \| see quality_gates \| not started \|/i);
  });
});
