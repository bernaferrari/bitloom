import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("SUPPORT_FAQ.pt-BR uses Lab central / Missão / área de desenho", () => {
  it("avoids bare Core lab / Quest / canvas leftovers", () => {
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    expect(pt).toMatch(/Lab central|Teste a estrutura|Preveja|trava\/softlock|placa inicial/i);
    expect(pt).not.toMatch(/\bCore lab\b/);
    expect(pt).not.toMatch(/\bQuest\b/);
    expect(pt).not.toMatch(/\bcanvas\b/i);
    expect(en).toMatch(/Predict|Test structure|softlock|AppID/i);
    expect(en).toMatch(/Core lab|Quest|BUILD \/ RUN \/ EXPLAIN/i);
  });
});
