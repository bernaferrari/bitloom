import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Steam store pitches specialty MIT electives", () => {
  it("EN+pt-BR About name hazards buses Mealy predict without MIT affiliation", () => {
    const root = join(__dirname, "../../../..");
    const en = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    const about = en.split("## About this game")[1]?.split("## ")[0] || "";
    expect(about).toMatch(/static-1|hazard/i);
    expect(about).toMatch(/tri-state|open-drain/i);
    expect(about).toMatch(/Mealy|Moore/i);
    expect(about).toMatch(/branch-predict|branch predict|control-hazard/i);
    expect(about).toMatch(/Living Device|lamps still decide/i);
    expect(about).toMatch(/Not MIT-affiliated|not MIT/i);
    expect(pt).toMatch(/hazard|static-1/i);
    expect(pt).toMatch(/tri-state|open-drain/i);
    expect(pt).toMatch(/Mealy|Moore/i);
    expect(pt).toMatch(/preditor|branch-predict|desvio/i);
    expect(pt).toMatch(/Dispositivo Vivo|lâmpadas/i);
    expect(pt).toMatch(/Não afiliado ao MIT|não é MIT oficial/i);
  });
});
