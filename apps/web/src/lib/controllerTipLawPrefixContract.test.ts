import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";

describe("controller tip stranger chrome is Law-led", () => {
  it("body/blurb/support lead with Law/Lei; first-pad tip wired once", () => {
    for (const key of [
      "chrome.controllerTipBody",
      "chrome.controllerTipBlurb",
      "chrome.controllerTipSupport",
    ] as const) {
      expect(t(key, "en"), key).toMatch(/^Law:/);
      expect(t(key, "pt-BR"), key).toMatch(/^Lei:/);
      expect(t(key, "en") + t(key, "pt-BR"), key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/first pad connect|pad connect/i);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/gamepadconnected/);
    expect(app).toMatch(/circuit-studio\.padTip/);
    expect(app).toMatch(/chrome\.controllerTipBody/);
    expect(app).toMatch(/data-controller-tip-blurb/);
  });
});
