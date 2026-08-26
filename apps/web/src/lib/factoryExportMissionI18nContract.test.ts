import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("factory/export + mission prediction chrome i18n", () => {
  it("factories, HDL export, prediction labels localize", () => {
    expect(t("rail.cpuFactories", "en")).not.toBe("rail.cpuFactories");
    expect(t("rail.cpuFactories", "pt-BR")).toMatch(/[Ff]ábricas|[Ff]actor/);
    expect(t("mission.firstStimulus", "pt-BR")).toMatch(/estímulo|Primeiro/i);
  });
});
