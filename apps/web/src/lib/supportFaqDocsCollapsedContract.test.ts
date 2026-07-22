import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("docs describe collapsed Support FAQ", () => {
  it("soak/ship/steam/readme/foundry/quality bar mention collapsed expand", () => {
    const files = [
      "apps/desktop/steam/SOAK_PROTOCOL.md",
      "apps/desktop/steam/SHIP_CHECKLIST.md",
      "apps/desktop/steam/README.md",
      "apps/web/docs/STEAM_MIT_QUALITY_BAR.md",
      "docs/CIRCUIT_FOUNDRY_READINESS.md",
      "README.md",
      "apps/desktop/steam/SUPPORT_FAQ.md",
      "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md",
    ];
    for (const rel of files) {
      const doc = readFileSync(join(root, rel), "utf8");
      expect(doc, rel).toMatch(/collapsed|Show answers|Mostrar respostas/i);
    }
  });
});
