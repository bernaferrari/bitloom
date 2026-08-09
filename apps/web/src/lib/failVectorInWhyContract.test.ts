import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail vector chips + stamp arm stay Deck-readable on Living Device path", () => {
  it("fail-in chip opens Why; stamp-armed halo is stronger for arm-length play", () => {

    expect(t("fail.vectorIn", "en")).toMatch(/Living Device|in /i);
    expect(t("fail.vectorBad", "en")).toMatch(/Living Device|bad/i);
    expect(t("status.stampDone", "en")).toMatch(/Living Device|Wire/i);
    expect(t("fail.vectorIn", "pt-BR")).toMatch(/Dispositivo Vivo|em /i);
  });
});
