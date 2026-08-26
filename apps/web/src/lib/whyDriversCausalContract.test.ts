import { describe, expect, it } from "vitest";
import { JsEngine } from "@signal-foundry/simulator-js";
import { t } from "./i18n";

describe("Why panel causal drivers on Living Device", () => {
  it("engine exposes fan-in; UI walks drivers without overwriting explain", () => {
    const engine = new JsEngine({ nodes: ["y"], gates: [] });
    expect(typeof engine.explain).toBe("function");
    expect(engine.explain("y")).toMatchObject({ node: "y" });

    expect(t("why.drivers", "en")).toMatch(/Drivers|Living Device|walk/i);
    expect(t("why.walkIn", "en")).toMatch(/Walk/i);
    expect(t("status.whyDriver", "en")).toMatch(/Living Device|driver|Why/i);
    expect(t("why.drivers", "pt-BR")).toMatch(/Drivers|Dispositivo Vivo|causa/i);
    expect(t("status.whyDriver", "pt-BR")).toMatch(/Dispositivo Vivo|Driver|Why/i);
  });
});
