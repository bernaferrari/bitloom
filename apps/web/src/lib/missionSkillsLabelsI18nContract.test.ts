import { describe, expect, it } from "vitest";
import { t, configuredLocale } from "./i18n";
import { humanizeNode } from "../editor/labels";

describe("mission skills + probe label i18n", () => {
  it("skills line and net fallbacks use t()", () => {
    expect(t("mission.skillsLine", "pt-BR")).toMatch(/Skills|\{ready\}/);
    expect(t("labels.signal", configuredLocale())).toMatch(/signal|sinal/i);
    expect(humanizeNode("")).toMatch(/Signal|Sinal/i);
  });
});
