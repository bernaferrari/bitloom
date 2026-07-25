import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Support FAQ Test structure covers budget Living Device honesty", () => {
  it("EN+pt-BR testStructure mentions over-budget physics + Make Chip trim", () => {
    const en = supportFaqItems("en").find((x) => x.id === "testStructure")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "testStructure")!;
    expect(en.a).toMatch(/Living Device|Predict|Why|budget|Make Chip/i);
    expect(en.a.toLowerCase()).toMatch(/over budget|budget/);
    expect(en.a).toMatch(/Make Chip/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Preveja|orçamento|Make Chip/i);
    expect(pt.a.toLowerCase()).toMatch(/orçamento/);
    expect(pt.a).not.toMatch(/\bRun\b/);
  });

  it("depot SUPPORT_FAQ budget/hierarchy is optional scale not wall FOMO", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/Budget \/ hierarchy/i);
    expect(en.toLowerCase()).toMatch(/optional|when you want|living device/);
    expect(en.toLowerCase()).not.toMatch(/fold slices when the wall appears/);
    expect(pt.toLowerCase()).toMatch(/orçamento|hierarquia|opcional|dispositivo vivo/);
    expect(pt.toLowerCase()).not.toMatch(/dobre fatias quando a parede aparecer/);
  });
});
