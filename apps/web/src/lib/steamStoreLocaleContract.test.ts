import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("steam store + FAQ locale pack", () => {
  it("ships EN+pt-BR store drafts and FAQs without fake AppID claims", () => {
    const storeEn = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    const faqEn = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const faqPt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    const readiness = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");

    expect(storeEn).toMatch(/Predict|Prever|build|circuit/i);
    expect(storePt).toMatch(/Preveja|circuitos|RV32I|local-first|local/);
    expect(storePt).toMatch(/AppID|90%/);
    expect(storeEn).not.toMatch(/AppID\s*[1-9][0-9]{3,}/); // no invented live id
    expect(faqPt.length).toBeGreaterThan(500);
    expect(faqEn.length).toBeGreaterThan(500);
    expect(faqPt).toMatch(/backup|Backup|progresso/i);
    expect(readiness).toMatch(/STORE_PAGE\.pt-BR\.md/);
    expect(readiness).toMatch(/SUPPORT_FAQ\.pt-BR\.md/);
    expect(existsSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"))).toBe(true);
  });
});
