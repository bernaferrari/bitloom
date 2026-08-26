import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("predict coach blurb + cert count i18n", () => {
  it("localizes MIT commit-then-verify blurb and cert counter", () => {
    expect(t("mission.predCommitVerify", "pt-BR")).toMatch(
      /MIT|comprometa|trave|estímulo|estimulo/i,
    );
    expect(t("mission.certCount", "en")).toMatch(/\{done\}.*\{total\}/);
  });
});
