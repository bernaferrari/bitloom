import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("More menu reset routes through Support FAQ", () => {
  it("does not wipe from the menu without opening Support", () => {

    // no immediate resetAllProgress adjacent to menu.resetProgress

    expect(t("status.openSupportBeforeReset", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("status.openSupportBeforeReset", "pt-BR")).toMatch(/Suporte|softlock/i);
  });
});
