import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("stranger panel template", () => {
  it("ships N≥10 first-30 form and is linked from soak/readiness", () => {
    const md = join(root, "apps/desktop/steam/STRANGER_PANEL.md");
    const csv = join(root, "apps/desktop/steam/STRANGER_PANEL.csv");
    expect(existsSync(md)).toBe(true);
    expect(existsSync(csv)).toBe(true);
    const body = readFileSync(md, "utf8");
    expect(body).toMatch(/N ≥ 10|N >= 10|N≥10/);
    expect(body).toMatch(/30 minutes|30 min/i);
    expect(body).toMatch(/critical softlock/i);
    expect(body).toMatch(/0 critical/i);
    const csvBody = readFileSync(csv, "utf8");
    expect(csvBody.split("\n").filter(Boolean).length).toBeGreaterThanOrEqual(11); // header + 10
    expect(csvBody).toMatch(/critical_softlock/);
    expect(csvBody).toMatch(/found_support_faq/);

    const soak = readFileSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"), "utf8");
    expect(soak).toMatch(/STRANGER_PANEL/);
    const readiness = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(readiness).toMatch(/STRANGER_PANEL/);
  });

  it("asks facilitators whether testers found in-app Support FAQ", () => {
    const doc = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"), "utf8");
    expect(doc).toMatch(/Support FAQ/i);
    expect(doc).toMatch(/Home or Settings|Settings/i);
    expect(doc).toMatch(/N ≥ 10|N>=10|N ≥10/i);
  });

});
