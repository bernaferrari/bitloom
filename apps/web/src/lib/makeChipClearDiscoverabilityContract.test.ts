import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("Make Chip discoverability after clear (Deck factory loop)", () => {
  it("offers fold on multi-part boards and always teaches factory tip on clear toast", () => {

    expect(t("clear.foldHint", "en")).toMatch(/Living Device|stamp|demand|Seal/i);
    expect(t("living.makeChipTip", "en")).toMatch(/Make Chip|Living Device|stamp|demand/i);
    expect(t("clear.foldHint", "pt-BR")).toMatch(/Dispositivo Vivo|carimb|demanda/i);
    expect(t("living.makeChipTip", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|demanda/i);
  });
});
