import { describe, expect, it } from "vitest";
import { buildRvDecodeLaneSnap, buildRvSnap } from "./rvCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("rv coach i18n", () => {
  it("pt-BR decode/PC blurbs teach mux control", () => {
    const add = buildRvSnap({
      funct: 0,
      a: 1,
      b: 2,
      pc: 0,
      target: 16,
      branch: false,
      locale: "pt-BR",
    });
    expect(add.title).toMatch(/RV|decode|PC/i);
    expect(add.blurb.toLowerCase()).toMatch(/alu|add|decode|datapath/);
    expect(add.pcLine.toLowerCase()).toMatch(/sequencial|fall|pc\+4|next/);
    const br = buildRvSnap({
      funct: 0,
      a: 0,
      b: 0,
      pc: 0,
      target: 16,
      branch: true,
      locale: "pt-BR",
    });
    expect(br.blurb.toLowerCase()).toMatch(/branch|controle|target|hazard/);
    const lane = buildRvDecodeLaneSnap({ s: 0, a: 1, b: 2, locale: "pt-BR" });
    expect(lane.title).toMatch(/opcode|faixas|RV/i);
    expect(lane.blurb.toLowerCase()).toMatch(/xor|mux|decode|faixa/);
    const en = buildRvSnap({
      funct: 2,
      a: 1,
      b: 1,
      pc: 4,
      target: 20,
      branch: false,
      locale: "en",
    });
    expect(en.blurb).toMatch(/XOR lane|Decode is a mux/i);
  });

  it("dock passes locale into RV builders", () => {
    expect(dock).toMatch(/buildRvSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
    expect(dock).toMatch(/buildRvDecodeLaneSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
