import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

describe("chip instance select tip + deck hierarchy rows", () => {
  it("selecting a stamped chip teaches wire ports and open guts", () => {

    expect(t("status.chipSelected", "en")).toMatch(/wire ports|Living Device|double-click|guts/i);
    expect(t("status.chipSelected", "pt-BR")).toMatch(/portas|Dispositivo Vivo|entranhas|duplo/i);
    expect(deck).toMatch(/Open chip guts|black-box|parent fabric/i);
    expect(deck).toMatch(/Inside-chip empty board/i);
  });
});
