
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("toolbar + inspector chrome i18n", () => {
  it("tabs and place status use t()", () => {
    expect(app).toMatch(/\["mission", "tab\.quest"\]/);
    expect(app).toMatch(/\["debug", "tab\.why"\]/);
    expect(app).toMatch(/t\(labelKey, localeId\(\)\)/);
    expect(app).toMatch(/t\("palette\.search", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.place", localeId\(\)\)/);
    expect(app).not.toMatch(/\["mission", "Quest"\]/);
    expect(t("status.place", "pt-BR").replace("{name}", "NOT")).toMatch(/Colocar NOT/);
    expect(t("tab.why", "pt-BR")).toMatch(/Por quê/);
  });
});
