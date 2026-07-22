import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "i18n.ts"), "utf8");

function catalogKeys(section: string): Set<string> {
  const keys = new Set<string>();
  const re = /"([^"]+)":\s*["']/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(section))) keys.add(m[1]!);
  return keys;
}

describe("i18n EN/pt-BR catalog parity", () => {
  it("keeps MessageKey, en, and pt-BR key sets aligned", () => {
    const mk = new Set(
      [...src.slice(0, src.indexOf("const en:")).matchAll(/\| "([^"]+)"/g)].map((m) => m[1]!),
    );
    mk.delete("pt-BR");
    const en = catalogKeys(src.slice(src.indexOf("const en:"), src.indexOf("const ptBR")));
    const pt = catalogKeys(src.slice(src.indexOf("const ptBR"), src.indexOf("const catalogs")));
    // allow rare non-MessageKey runtime keys only if present in both catalogs
    const enOnly = [...en].filter((k) => !pt.has(k)).sort();
    const ptOnly = [...pt].filter((k) => !en.has(k)).sort();
    expect(enOnly, enOnly.join(",")).toEqual([]);
    expect(ptOnly, ptOnly.join(",")).toEqual([]);
    // MessageKey coverage in EN (ignore type-only ghosts)
    const mkMissing = [...mk].filter((k) => !en.has(k)).sort();
    expect(mkMissing, mkMissing.join(",")).toEqual([]);
    expect(en.size).toBeGreaterThan(500);
    expect(pt.size).toBe(en.size);
  });
});
