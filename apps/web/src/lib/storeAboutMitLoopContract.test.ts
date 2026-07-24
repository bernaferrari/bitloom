import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Steam About bullets MIT loop + optional demand", () => {
  it("EN about section leads with Predict and optional Demand Dial", () => {
    const root = join(__dirname, "../../../..");
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const about = store.split("## About this game")[1]?.split("## ")[0] || "";
    expect(about).toMatch(/Predict/i);
    expect(about).toMatch(/optional Demand Dial/i);
    expect(about).toMatch(/Living Device/i);
    expect(about).toMatch(/Make Chip/i);
    expect(about).toMatch(/never a FOMO timer|optional/i);
    expect(about).toMatch(/Not MIT-affiliated|not MIT/i);
  });

  it("pt-BR about marks demanda opcional", () => {
    const root = join(__dirname, "../../../..");
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(store).toMatch(/demanda opcional/i);
    expect(store).toMatch(/Preveja/i);
    expect(store).toMatch(/não é MIT oficial|Não afiliado ao MIT/i);
  });
});
