import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  supportFaqItems,
  FAQ_SHARED_FOOTER_EN,
  FAQ_SHARED_FOOTER_PT,
  gate2TransferCatalog,
} from "./supportFaq";

describe("stranger FAQ shared footer keeps cards scannable", () => {
  it("each card inlines one short Gate-2 footer; bodies stay under wall length", () => {
    expect(FAQ_SHARED_FOOTER_EN).toMatch(/Gate-2 transfer catalog lives/);
    expect(FAQ_SHARED_FOOTER_EN).toMatch(/Transfer complete/);
    expect(FAQ_SHARED_FOOTER_EN.length).toBeLessThan(220);
    expect(FAQ_SHARED_FOOTER_PT).toMatch(/catálogo de transferência Gate-2 fica/i);
    expect(FAQ_SHARED_FOOTER_PT).toMatch(/Transferência completa fica opcional/);
    expect(FAQ_SHARED_FOOTER_PT.length).toBeLessThan(280);

    const src = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    expect(src).not.toMatch(/open MIT topics for the full optional depth list/);
    expect(src).not.toMatch(/abra tópicos MIT para a lista completa de profundidade opcional/);
    // footer text is the shared constant and appears once per answer
    expect(src).toContain("FAQ_SHARED_FOOTER_EN");

    for (const locale of ["en", "pt-BR"] as const) {
      for (const row of supportFaqItems(locale)) {
        expect(row.a, row.id).toMatch(/^Law:|^Lei:/);
        expect(row.a, row.id).toMatch(/Living Device|Dispositivo Vivo/);
        const cats = (row.a.match(/Gate-2 transfer catalog|catálogo de transferência Gate-2/gi) || []).length;
        expect(cats, row.id).toBe(1);
        expect(row.a.length, `${locale}:${row.id}`).toBeLessThan(1750);
        expect(row.a.length, `${locale}:${row.id}`).toBeGreaterThan(400);
        // inlined shared footer
        if (locale === "en") expect(row.a.endsWith(FAQ_SHARED_FOOTER_EN.trimStart()) || row.a.includes(FAQ_SHARED_FOOTER_EN.trim())).toBe(true);
        else expect(row.a).toMatch(/catálogo de transferência Gate-2 fica/i);
      }
    }
    expect(gate2TransferCatalog("en").length).toBeGreaterThan(500);
  });
});
