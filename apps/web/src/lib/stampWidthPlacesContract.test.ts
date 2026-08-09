import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("stamp width places modules", () => {

  it("stamp/chain status and seq D/Q blurbs are localized", () => {

    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip|selado/i);
    expect(t("coach.seq.dDiffersQ", "pt-BR")).toMatch(/D difere|amostra/i);
  });
});
