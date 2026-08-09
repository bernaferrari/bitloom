
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("toolbar + inspector chrome i18n", () => {
  it("tabs and place status use t()", () => {

    expect(t("status.place", "pt-BR").replace("{name}", "NOT")).toMatch(/Colocar NOT/);
    expect(t("tab.why", "pt-BR")).toMatch(/Por quê/);
  });
});
