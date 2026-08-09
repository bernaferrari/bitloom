import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const faq = readFileSync(join(here, "../../../desktop/steam/SUPPORT_FAQ.md"), "utf8");

describe("tour + deck tip chrome i18n", () => {
  it("tour next/done and steam input map use t()", () => {

    expect(t("chrome.controllerTipBody", "pt-BR")).toMatch(/controle|Deck/i);

    expect(t("tour.next", "pt-BR")).toMatch(/Próximo|Proximo/i);
    expect(t("tour.done", "pt-BR")).toMatch(/Concluir|Pronto/i);
    expect(t("chrome.steamInputMap", "pt-BR")).toMatch(/Steam Input/i);
    expect(t("chrome.steamInputMap", "pt-BR")).not.toBe(t("chrome.steamInputMap", "en"));
  });

  it("FAQ documents exam-draft softlock wipe", () => {
    expect(faq).toMatch(/draft|weak-domain|labHint/i);
  });
});
