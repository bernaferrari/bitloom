import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path lab status i18n", () => {
  it("path capsule status uses status.pathLab", () => {
    expect(t("status.pathLab", "en")).not.toBe("status.pathLab");
    expect(t("status.pathLab", "pt-BR")).toContain("Aula {n}");
  });
});
