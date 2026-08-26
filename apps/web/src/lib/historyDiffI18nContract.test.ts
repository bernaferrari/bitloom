import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("history/proposal diff i18n", () => {
  it("localizes version meta and component labels in diffs", () => {
    expect(t("versions.partsWires", "pt-BR")).toMatch(/peças|fios|\{parts\}/i);
    expect(t("versions.kindNamed", "pt-BR")).toMatch(/nomeada/i);
    expect(t("versions.kindNamed", "en")).not.toBe(t("versions.kindNamed", "pt-BR"));
  });
});
