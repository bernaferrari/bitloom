import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isaFamilyCopy } from "./isaCopy";
import { cpuFactoryCopy } from "./cpuFactoryCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("arch ISA + factory i18n", () => {
  it("localizes ISA blurbs and factory cards (not isaFamilyCopy on factory ids)", () => {

    expect(isaFamilyCopy("riscv", "pt-BR", { title: "RISC-V", short: "RV32I", blurb: "EN" }).blurb).toMatch(/ISA|MIT|pipeline/i);
    expect(cpuFactoryCopy("rv32i-single", "pt-BR", { title: "x", blurb: "y" }).title.length).toBeGreaterThan(2);
  });
});
