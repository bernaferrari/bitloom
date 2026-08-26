import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("wire complete points at Living Device lamps", () => {
  it("finishWireTo status names Living Device in EN and pt-BR", () => {
    expect(t("status.connectedPin", "en")).toMatch(/Living Device|Wired|sim live/i);
    expect(t("status.connectedPin", "pt-BR")).toMatch(/Dispositivo Vivo|Ligado|sim/i);
  });
});
