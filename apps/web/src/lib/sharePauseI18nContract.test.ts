
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("share + pause i18n", () => {
  it("ShareCard and pause overlay use t()", () => {
    expect(share).toMatch(/share\.localFirst/);
    expect(share).toMatch(/share\.copyCard/);
    expect(share).toMatch(/data-share-card/);
    expect(share).toMatch(/share\.localFirst|Local-first/);
    expect(app).toMatch(/t\("pause\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("pause\.resume", localeId\(\)\)/);
    expect(app).toMatch(/data-pause-resume/);
    expect(t("share.copyCard", "pt-BR")).toMatch(/cartão/);
    expect(t("pause.resume", "pt-BR")).toMatch(/Continuar/);
  });
});
