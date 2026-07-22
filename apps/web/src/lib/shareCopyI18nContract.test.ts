import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("share/copy chrome i18n", () => {
  it("Copy actions and share format chips use t()", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const share = readFileSync(join(root, "src/editor/ShareCard.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).toContain('t("common.copy"');
    expect(app).not.toMatch(/>\s*Copy\s*<\/Button>/);
    expect(app).toContain("status.partsCopied");
    expect(share).toContain('t("share.fmtTxt"');
    expect(share).toContain('t("share.fmtJson"');
    expect(share).not.toMatch(/: "TXT"/);
    expect(share).not.toMatch(/: "JSON"/);
    for (const k of ["common.copy", "status.partsCopied", "share.fmtTxt", "share.fmtJson"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("Copiar");
    expect(i18n).toContain("Copiou {n} partes");
  });
});
