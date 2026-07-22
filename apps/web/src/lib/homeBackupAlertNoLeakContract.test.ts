import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home backup alert no-leak", () => {
  it("uses localized backup/restore alerts without Error.message", () => {
    expect(home).toMatch(/t\("home\.backupFailed"/);
    expect(home).toMatch(/t\("home\.restoreFailed"/);
    expect(home).not.toMatch(
      /alert\(e instanceof Error \? e\.message : t\("home\.backupFailed"/,
    );
    expect(home).not.toMatch(
      /alert\(e instanceof Error \? e\.message : t\("home\.restoreFailed"/,
    );
    expect(t("home.backupFailed", "pt-BR").toLowerCase()).toMatch(/falha|backup/);
    expect(t("home.restoreFailed", "pt-BR").toLowerCase()).toMatch(/falha|restaur/);
  });
});
