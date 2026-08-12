import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("foundry inventory UI", () => {

  it("foundry floor button and inventory title are localized stamp chrome", () => {

    expect(t("status.foundryInvTitle", "pt-BR")).toMatch(/Chip|carimb/i);
    expect(t("status.foundryInvHint", "en")).toMatch(/Make Chip|stamp/i);
  });

});
