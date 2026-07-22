import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Steam store page draft honesty", () => {
  it("keeps EN/pt-BR floors current and refuses live 90%+ claims", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(en).toMatch(/838\+/);
    expect(en).toMatch(/1488\+/);
    expect(en).toMatch(/90%\+/);
    expect(en).toMatch(/Early Access|demo-framed|AppID 0/i);
    expect(en).toMatch(/Not MIT-affiliated|Not MIT/i);
    expect(en).toMatch(/STRANGER_PANEL|30 minutes/);
    expect(en).not.toMatch(/550\+ files \/ 1294\+ tests/);
    expect(pt).toMatch(/trava\/softlock|Travas\/softlocks/);
    expect(pt).toMatch(/838\+|1488\+|gate1:smoke/);
    expect(pt).toMatch(/Early Access|demo/);
    expect(pt).toMatch(/Não afiliado ao MIT|nao afiliado ao MIT/i);
    expect(pt).not.toMatch(/\bHome\b/);
    expect(pt).not.toMatch(/\bSettings\b/);
  });
});
