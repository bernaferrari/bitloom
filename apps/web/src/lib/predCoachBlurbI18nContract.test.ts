import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("predict coach blurb + cert count i18n", () => {
  it("localizes MIT commit-then-verify blurb and cert counter", () => {

    expect(t("mission.predCommitVerify", "pt-BR")).toMatch(/MIT|comprometa|trave|estímulo|estimulo/i);
    expect(t("mission.certCount", "en")).toMatch(/\{done\}.*\{total\}/);
  });
});
