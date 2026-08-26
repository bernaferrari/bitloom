import { describe, expect, it } from "vitest";
import { summarizeImportItems } from "@signal-foundry/logisim-compat";
import { t } from "./i18n";

describe("logisim import report i18n + class honesty", () => {
  it("localizes OK/place/tags/classes and shows class summary", () => {
    const summary = summarizeImportItems([
      { kind: "component", name: "Pin", classification: "exact" },
      { kind: "component", name: "Tunnel", classification: "approximated" },
      { kind: "unknown", name: "custom", classification: "opaque_preserved" },
    ]);

    expect(summary).toMatchObject({
      totalObjects: 3,
      mappedObjects: 2,
      preservedObjects: 1,
      status: "partial",
    });
    expect(summary.weightedScore).toBe(0.583);
    expect(t("share.classUnsupported", "pt-BR")).toMatch(/suporte/i);
    expect(t("share.placeCount", "pt-BR")).toMatch(/\{n\}|colocar/);
    expect(t("share.warnTag", "pt-BR")).toMatch(/AVISO/i);
  });
});
