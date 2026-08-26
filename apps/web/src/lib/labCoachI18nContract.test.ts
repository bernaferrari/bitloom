import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lab coach + canvas status i18n", () => {
  it("stage coaches and canvas statuses use t()", () => {
    expect(t("coach.seqTitle", "en")).not.toBe("coach.seqTitle");
    expect(t("coach.seqTitle", "pt-BR")).toMatch(/Sequencial/);
    expect(t("canvas.wireAdded", "pt-BR")).toMatch(/Fio/);
  });
});
