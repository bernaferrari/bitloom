import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { representationCopy } from "./productModelCopy";

describe("rep mode + code label i18n", () => {
  it("localizes representation modes and code source aria labels", () => {
    expect(
      representationCopy("structured_native", "pt-BR", { title: "Structured native", blurb: "x" })
        .title,
    ).toMatch(/Nativo|estruturado/i);
    expect(t("status.componentCodeSource", "pt-BR")).toMatch(/fonte|\{lang\}|\{name\}/i);
  });
});
