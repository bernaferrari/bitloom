import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canBeSingleStaticCmos, canBeSingleStaticCmosCopy } from "./implementationDepth";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");

describe("CMOS forge XNOR pedagogy", () => {
  it("lists XNOR, rejects single-stage static, and localizes reasons", () => {
    expect(panel).toMatch(/"XNOR"/);
    expect(panel).toMatch(/canBeSingleStaticCmosCopy/);
    const r = canBeSingleStaticCmos("XNOR");
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/XNOR|equality|XOR/i);
    const pt = canBeSingleStaticCmosCopy("XNOR", "pt-BR");
    expect(pt.yesNo).toBe("não");
    expect(pt.reason).toMatch(/igualdade|XNOR/i);
    expect(pt.reason).not.toBe(r.reason);
    expect(canBeSingleStaticCmos("NAND").ok).toBe(true);
    expect(canBeSingleStaticCmosCopy("NAND", "pt-BR").yesNo).toBe("sim");
  });
});
