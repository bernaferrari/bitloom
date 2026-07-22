import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

function shortDesc(md: string): string {
  const m =
    md.match(/## Short description[^\n]*\n(.+)/) ||
    md.match(/## Descrição curta[^\n]*\n(.+)/);
  return (m?.[1] || "").trim();
}

describe("store capsule copy gates (software)", () => {
  it("keeps EN/pt-BR shorts ≤300 chars and refuses MIT/90%/fake AppID claims", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    const cap = readFileSync(join(root, "apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md"), "utf8");
    expect(shortDesc(en).length).toBeGreaterThan(40);
    expect(shortDesc(en).length).toBeLessThanOrEqual(300);
    expect(shortDesc(pt).length).toBeGreaterThan(40);
    expect(shortDesc(pt).length).toBeLessThanOrEqual(300);
    expect(en + pt).toMatch(/Not MIT|not MIT-affiliated|Não afiliado ao MIT/i);
    expect(en + pt).not.toMatch(/official MIT software|MIT credit|MIT endorsement/i);
    expect(en).toMatch(/Early Access|demo-framed|AppID 0/i);
    expect(en + pt).not.toMatch(/store\.steampowered\.com\/app\/[1-9]/);
    expect(cap).toMatch(/\[x\].*short description/);
    expect(cap).toMatch(/\[x\].*official MIT/i);
    expect(cap).toMatch(/\[x\].*review %|\[x\].*90%/i);
    expect(cap).toMatch(/\[ \].*Main capsule/);
  });
});
