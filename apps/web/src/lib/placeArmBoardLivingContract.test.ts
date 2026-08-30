import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("place/arm toasts use Living Device Living Device not canvas calque", () => {
  it("clickPlace + gateArmed EN/pt-BR drop bare canvas", () => {
    expect(t("status.clickPlace", "en")).toMatch(/Living Device|place|\{name\}/i);
    expect(t("status.clickPlace", "en").toLowerCase()).not.toMatch(/\bcanvas\b/);
    expect(t("status.clickPlace", "pt-BR")).toMatch(/Dispositivo Vivo|colocar|\{name\}/i);
    expect(t("status.clickPlace", "pt-BR").toLowerCase()).not.toMatch(/\bcanvas\b/);
    expect(t("toast.gateArmed", "en")).toMatch(/Living Device|armed|pin/i);
    expect(t("toast.gateArmed", "en").toLowerCase()).not.toMatch(/\bcanvas\b/);
    expect(t("toast.gateArmed", "pt-BR")).toMatch(/Dispositivo Vivo|armado|pino/i);
    expect(t("toast.gateArmed", "pt-BR").toLowerCase()).not.toMatch(/\bcanvas\b/);
  });
});
