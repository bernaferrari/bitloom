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

function catalogStart(source: string, name: string): number {
  const hits = [`const ${name} =`, `const ${name}={`]
    .map((needle) => source.indexOf(needle))
    .filter((i) => i >= 0);
  return hits.length ? Math.min(...hits) : -1;
}

describe("i18n EN/pt-BR catalog parity", () => {
  it("keeps en and pt-BR catalog key sets aligned", () => {
    const enStart = catalogStart(src, "en");
    const ptStart = src.indexOf("const ptBR");
    const catStart = src.indexOf("const catalogs");
    expect(enStart).toBeGreaterThanOrEqual(0);
    expect(ptStart).toBeGreaterThan(enStart);
    expect(catStart).toBeGreaterThan(ptStart);
    const en = catalogKeys(src.slice(enStart, ptStart));
    const pt = catalogKeys(src.slice(ptStart, catStart));
    const enOnly = [...en].filter((k) => !pt.has(k)).sort();
    const ptOnly = [...pt].filter((k) => !en.has(k)).sort();
    expect(enOnly, enOnly.join(",")).toEqual([]);
    expect(ptOnly, ptOnly.join(",")).toEqual([]);
    expect(en.size).toBeGreaterThan(500);
    expect(pt.size).toBe(en.size);
  });
});
