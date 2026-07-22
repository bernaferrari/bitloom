import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("support FAQ Deck/softlock coverage", () => {
  it("documents Deck controls, softlock recovery, crashes, and language in EN+pt-BR", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../../../");
    const enPath = join(root, "apps/desktop/steam/SUPPORT_FAQ.md");
    const ptPath = join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md");
    expect(existsSync(enPath)).toBe(true);
    expect(existsSync(ptPath)).toBe(true);
    const en = readFileSync(enPath, "utf8");
    const pt = readFileSync(ptPath, "utf8");
    for (const doc of [en, pt]) {
      expect(doc.length).toBeGreaterThan(800);
    }
    expect(en.toLowerCase()).toMatch(/steam deck|controller/);
    expect(en.toLowerCase()).toMatch(/softlock|backup/);
    expect(en.toLowerCase()).toMatch(/crash/);
    expect(en.toLowerCase()).toMatch(/pt-br|portuguese|language/);
    expect(pt.toLowerCase()).toMatch(/deck|controle/);
    expect(pt.toLowerCase()).toMatch(/softlock|backup|recupera/);
    expect(pt.toLowerCase()).toMatch(/crash/);
    expect(pt.toLowerCase()).toMatch(/idioma|portugu/);
  });
});
