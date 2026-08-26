import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("mission track chips i18n", () => {
  it("BUILD/RUN/EXPLAIN track chips use t()", () => {
    expect(t("track.build", "en")).not.toBe("track.build");
    expect(t("track.build", "pt-BR")).toMatch(/BUILD|Trilha|esqueleto|MONTAR/i);
  });
});
