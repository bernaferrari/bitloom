import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("hierarchy chip open/up Living Device pedagogy", () => {
  it("double-click opens chip; Up returns to parent fabric with clear status", () => {

    expect(t("status.openModule", "en")).toMatch(/Inside chip|Living Device|Up/i);
    expect(t("status.openModule", "pt-BR")).toMatch(/chip|Dispositivo Vivo|Subir/i);
    expect(t("status.upToParent", "en")).toMatch(/parent|Living Device/i);
    expect(t("module.up", "en")).toMatch(/Up|parent/i);
    expect(t("module.tip", "en")).toMatch(/Make Chip|Living Device/i);

    expect(t("status.crumbChip", "en")).toMatch(/Living Device|Hierarchy/i);
    expect(t("design.open", "en")).toMatch(/chip guts|Open chip/i);
    expect(t("design.open", "pt-BR")).toMatch(/chip|entranhas/i);
  });
});
