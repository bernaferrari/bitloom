import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("More menu softlock help label", () => {
  it("does not promise instant wipe from the menu label", () => {
    expect(t("menu.resetProgress", "en").toLowerCase()).toMatch(/softlock|help/);
    expect(t("menu.resetProgress", "en").toLowerCase()).not.toMatch(/^reset progress/);
    expect(t("menu.resetProgress", "pt-BR").toLowerCase()).toMatch(/softlock|ajuda/);
    expect(app).toMatch(/data-menu-reset-via-support/);
    expect(app).toMatch(/menu\.resetProgress/);
  });
});
