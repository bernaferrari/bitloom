import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("STRANGER_PANEL MIT loop + support discoverability", () => {
  it("requires N≥10 first-30, Predict-before-Test, Support FAQ, and refuses auto 90%+", () => {
    const panel = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"), "utf8");
    const csv = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.csv"), "utf8");
    expect(panel).toMatch(/N ≥ 10|N≥10/);
    expect(panel).toMatch(/30 minutes|first \*\*30/);
    expect(panel).toMatch(/Predict-before-Test|Predict first/i);
    expect(panel).toMatch(/Support FAQ/);
    expect(panel).toMatch(/#support|Show answers|Mostrar respostas/);
    expect(panel).toMatch(/0 critical softlocks|critical softlock/i);
    expect(panel).toMatch(/BUILD \/ RUN \/ EXPLAIN|MONTAR \/ RODAR \/ EXPLICAR/);
    expect(panel).toMatch(/never auto-claimed|Live Steam rating/i);
    expect(csv.split("\n")[0]).toMatch(/found_support_faq/);
    expect(csv.split("\n")[0]).toMatch(/predict_clear|critical_softlock/);
  });
});
