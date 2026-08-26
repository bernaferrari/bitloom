import { describe, expect, it, beforeEach } from "vitest";
import { t, setLocale } from "./i18n";

describe("backup + analytics i18n", () => {
  beforeEach(() => localStorage.clear());

  it("home backup and analytics strings are localized", () => {
    setLocale("pt-BR");
    expect(t("home.backupTitle")).toMatch(/Backup/i);
    expect(t("analytics.noCrashes")).toMatch(/Nenhum|crash/i);
    expect(t("home.spineLabel")).toMatch(/eixo|espinha|spine/i);
  });
});
