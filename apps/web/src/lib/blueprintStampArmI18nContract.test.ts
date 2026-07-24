import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("blueprint stamp arm banner is localized Living Device chrome", () => {
  it("app uses chrome.blueprintStampArm; EN/pt-BR name Living Device + Esc", () => {
    expect(app).toMatch(/chrome\.blueprintStampArm/);
    expect(app).toMatch(/data-blueprint-stamp-banner/);
    expect(app).not.toMatch(/Click canvas to place/);
    expect(t("chrome.blueprintStampArm", "en")).toMatch(/Living Device|Esc|\{name\}/i);
    expect(t("chrome.blueprintStampArm", "pt-BR")).toMatch(/Dispositivo Vivo|Esc|\{name\}/i);
    expect(t("chrome.blueprintStampArm", "pt-BR")).not.toMatch(/\bClick canvas\b/i);
  });
});
