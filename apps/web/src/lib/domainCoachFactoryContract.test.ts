import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("bool/width/structure domain coaches factory language", () => {
  it("domain coaches name Make Chip, stamp, or Living Device without truncating width body", () => {
    expect(t("coach.widthBody", "en")).toMatch(/Make Chip|stamp|parameterize/i);
    expect(t("coach.widthBody", "en")).not.toMatch(/parameterize, don$/i);
    expect(t("coach.widthBody", "pt-BR")).toMatch(/Make Chip|carimb/i);
    expect(t("coach.structBody", "en")).toMatch(/Living Device|Blueprints|ready\/valid/i);
    expect(t("coach.structBody", "pt-BR")).toMatch(/Dispositivo Vivo|Esboços|ready\/valid/i);
    expect(t("coach.boolBody", "en")).toMatch(/Make Chip|mux|K-map/i);
    expect(t("coach.boolBody", "pt-BR")).toMatch(/Make Chip|mux|K-map/i);
    expect(t("coach.widthTitle", "en")).toMatch(/stamp|bit-slice/i);
    expect(t("coach.handshake", "en")).toMatch(/Living Device|ready|valid/i);
  });
});
