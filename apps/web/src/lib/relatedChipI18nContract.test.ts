import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("related + still-required lock i18n", () => {
  it("related chips use capsuleTitle and localized lock fallback", () => {
    expect(app).toMatch(/capsuleTitle\(r\.id, localeId\(\)\)/);
    expect(app).toMatch(/lock\.generic/);
    expect(app).not.toMatch(/\|\| "Locked"/);
    expect(t("lock.generic", "pt-BR")).toMatch(/Bloqueado/i);
  });

  it("home still-required passes locale into remainingRequired", () => {
    expect(home).toMatch(/remainingRequiredInCurrentStage\(merged, localeId\(\)\)/);
  });
});
