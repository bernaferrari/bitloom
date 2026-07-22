import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("Steam support FAQ pt-BR", () => {
  it("ships pt-BR FAQ beside EN with softlock/crash/backup language", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../../../");
    const enPath = join(root, "apps/desktop/steam/SUPPORT_FAQ.md");
    const ptPath = join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md");
    expect(existsSync(enPath)).toBe(true);
    expect(existsSync(ptPath)).toBe(true);
    const en = readFileSync(enPath, "utf8");
    const pt = readFileSync(ptPath, "utf8");
    expect(en).toMatch(/SUPPORT_FAQ\.pt-BR\.md/);
    expect(pt.length).toBeGreaterThan(400);
    expect(pt.toLowerCase()).toMatch(/backup|softlock|crash|progresso/);
    expect(pt).toMatch(/pt-BR|portugu/i);
  });
});
