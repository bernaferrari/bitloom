import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("depot SUPPORT_FAQ factory Demand Dial optional", () => {
  it("EN+pt-BR depot FAQ frame Demand Dial as optional invitation", () => {
    const root = join(__dirname, "../../../..");
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/Demand Dial/i);
    expect(en.toLowerCase()).toMatch(/optional|invitation|fomo|when you want/);
    expect(en.toLowerCase()).not.toMatch(/empty sockets mean fabric is starved — place more/);
    expect(pt.toLowerCase()).toMatch(/opcional|convite|fomo|quando quiser/);
    expect(en).toMatch(/Living Device/i);
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(en.toLowerCase()).toMatch(/invite seal|invite stamp|on your pace/);
    expect(pt.toLowerCase()).toMatch(/convidam a selar|convidam a selar\/carimbar|no seu ritmo/);
    expect(pt.toLowerCase()).not.toMatch(/exigem selar/);
  });
});
