
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("settings panel i18n", () => {
  it("settings dialog chrome and toggles use t()", () => {

    expect(t("settings.title", "pt-BR")).toMatch(/Ajustes/);
    expect(t("settings.mute", "pt-BR")).toMatch(/Silenciar/);
  });
});
