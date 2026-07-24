import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("comment aria + seed place toast Living Device locale", () => {
  it("comment by-author aria uses i18n Living Device; seed toast drops canvas", () => {
    expect(app).toMatch(/comment\.byAuthor/);
    expect(app).not.toMatch(/Comment by \$\{/);
    expect(t("comment.byAuthor", "en")).toMatch(/Comment by|Living Device|\{name\}/i);
    expect(t("comment.byAuthor", "pt-BR")).toMatch(/Comentário|Dispositivo Vivo|\{name\}/i);
    expect(t("comment.newDefault", "en")).toMatch(/Living Device|comment/i);
    expect(t("comment.newDefault", "pt-BR")).toMatch(/Dispositivo Vivo|comentário/i);
    const en = coachToastCopy("Place parts or use the seed skeleton on the Living Device board.", "en");
    const pt = coachToastCopy("Place parts or use the seed skeleton on the Living Device board.", "pt-BR");
    expect(en).toMatch(/Living Device|seed skeleton|board/i);
    expect(en).not.toMatch(/\bcanvas\b/i);
    expect(pt).toMatch(/Dispositivo Vivo|esqueleto|placa/i);
    expect(pt).not.toMatch(/\bcanvas\b/i);
    expect(app).toMatch(/seed skeleton on the Living Device board/);
    expect(app).not.toMatch(/seed skeleton on the canvas/);
  });
});
