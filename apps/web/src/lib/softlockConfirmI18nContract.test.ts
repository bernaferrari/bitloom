
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("softlock confirm + honesty chrome i18n", () => {
  it("reset confirms and share honesty lines use t()", () => {
    expect(app).toMatch(/confirm\.resetProgressApp|confirm\.resetCert/);
    expect(app).toMatch(/share\.structuralPinView|share\.logisimSecure|share\.editDefLive/);
    expect(app).not.toMatch(/confirm\(\s*"Reset mission progress/);
    expect(home).toMatch(/confirm\.resetCertDevice|home\.pathsUnlockBlurb/);
    expect(home).not.toMatch(/confirm\(\s*"Reset certification progress on this device/);
    expect(t("confirm.resetCertDevice", "pt-BR")).toMatch(/Zerar|dispositivo/);
    expect(t("share.logisimSecure", "pt-BR")).toMatch(/preservadas|silêncio/);
  });
});
