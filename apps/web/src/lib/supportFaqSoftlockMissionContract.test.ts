import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Support FAQ softlock uses Mission panel language", () => {
  it("EN softlock restore seed points at Mission not bare Quest", () => {
    const en = supportFaqItems("en").find((x) => x.id === "softlock")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "softlock")!;
    expect(en.a).toMatch(/Living Device|mission coach|Mission/i);
    expect(en.a).toMatch(/Restore seed from Mission/i);
    expect(en.a).not.toMatch(/from Quest/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Missão|placa inicial/i);
  });

  it("depot SUPPORT_FAQ softlock/stuck points Open Mission not Open Quest", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    expect(en).toMatch(/Open Mission|Mission → Predict|Mission notes/i);
    expect(en).not.toMatch(/Open Quest/);
    expect(en).not.toMatch(/or Quest → Predict/);
  });
});
