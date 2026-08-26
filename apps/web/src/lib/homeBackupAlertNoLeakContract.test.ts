import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home backup alert no-leak", () => {
  it("uses localized backup/restore alerts without Error.message", () => {
    expect(t("home.backupFailed", "pt-BR").toLowerCase()).toMatch(/falha|backup/);
    expect(t("home.restoreFailed", "pt-BR").toLowerCase()).toMatch(/falha|restaur/);
    expect(t("home.backupFailed", "en")).not.toContain("Error.message");
    expect(t("home.restoreFailed", "en")).not.toContain("Error.message");
  });
});
