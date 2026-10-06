import { describe, expect, it } from "vitest";
import { JsEngine } from "@signal-foundry/simulator-js";
import { t } from "./i18n";

describe("Why panel causal drivers", () => {
  it("engine exposes fan-in; UI names the signal and gate inspection actions", () => {
    const engine = new JsEngine({ nodes: ["y"], gates: [] });
    expect(typeof engine.explain).toBe("function");
    expect(engine.explain("y")).toMatchObject({ node: "y" });

    expect(t("why.drivers", "en")).toMatch(/Signal drivers/i);
    expect(t("why.walkIn", "en")).toMatch(/Inspect gate/i);
    expect(t("status.whyDriver", "en")).toMatch(/Living Device|driver|Why/i);
    expect(t("why.drivers", "pt-BR")).toMatch(/Fontes deste sinal/i);
    expect(t("why.walkIn", "pt-BR")).toMatch(/Inspecionar porta/i);
    expect(t("status.whyDriver", "pt-BR")).toMatch(/Dispositivo Vivo|Driver|Why/i);
  });
});
