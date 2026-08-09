import { describe, expect, it } from "vitest";
import { buildMicroSnap } from "./microCoach";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("micro rvAnalog + ISA chrome i18n", () => {
  it("localizes RV analog notes and ISA prefixes under pt-BR", () => {
    const reg = buildMicroSnap("add_reg", "pt-BR");
    expect(reg.rvAnalog.toLowerCase()).toMatch(/fixo|simples|32/);
    expect(reg.rvAnalog).not.toMatch(/fixed 32-bit/);
    const mem = buildMicroSnap("load_rm", "pt-BR");
    expect(mem.rvAnalog.toLowerCase()).toMatch(/explícit|explicit|divis|asm|ops/);
    expect(mem.rvAnalog).not.toMatch(/programmer names the split/);
    const en = buildMicroSnap("add_reg", "en");
    expect(en.rvAnalog).toMatch(/fixed 32-bit/);

    expect(t("coach.isa.uop", "pt-BR")).toMatch(/µop|uop/i);

  });
});
