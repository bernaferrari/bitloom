import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("foundry readiness doc honesty", () => {
  it("links automated spine and refuses MIT endorsement / auto Steam 90%+", () => {
    const doc = readFileSync(join(root, "docs/CIRCUIT_FOUNDRY_READINESS.md"), "utf8");
    expect(doc).toMatch(/not MIT credit|Not MIT credit/i);
    expect(doc).toMatch(/steam:ship-check/);
    expect(doc).toMatch(/coachLocaleComplete|38/);
    expect(doc).toMatch(/STRANGER_PANEL|90%/);
    expect(doc).toMatch(/never.*auto|not automatable|not yet measured/i);
    expect(doc).toMatch(/gate1:smoke|Gate-1/);
    expect(doc).toMatch(/Support FAQ/i);
    // README still points here
    const readme = readFileSync(join(root, "README.md"), "utf8");
    expect(readme).toMatch(/CIRCUIT_FOUNDRY_READINESS/);
  });
});
