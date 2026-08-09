import { describe, expect, it } from "vitest";
import { buildHdlSnap } from "./hdlCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("hdl coach i18n", () => {
  it("pt-BR cases teach code↔pinout", () => {
    const and2 = buildHdlSnap("and2", "pt-BR");
    expect(and2.title).toMatch(/AND|função|funcao/i);
    expect(and2.blurb.toLowerCase()).toMatch(/assinatura|pinout|combinacional/);
    expect(and2.takeaway.toLowerCase()).toMatch(/código|codigo|portas|estrutura/);
    const pins = buildHdlSnap("pins_count", "pt-BR");
    expect(pins.blurb.toLowerCase()).toMatch(/entradas|saídas|saidas|args/);
    const en = buildHdlSnap("add_port", "en");
    expect(en.blurb).toMatch(/Adding en|left side/i);
  });

});
