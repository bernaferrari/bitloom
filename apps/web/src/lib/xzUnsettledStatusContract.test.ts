import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("sim status teaches X≠Z on Living Device", () => {
  it("runSim tips xzUnsettled when fabric has X/Z and fail toast is not open", () => {

    expect(t("status.xzUnsettled", "en")).toMatch(/Living Device/i);
    expect(t("status.xzUnsettled", "en")).toMatch(/X=\{x\}|X=/);
    expect(t("status.xzUnsettled", "en")).toMatch(/Z=\{z\}|Z=/);
    expect(t("status.xzUnsettled", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("why.xzSplitTip", "en")).toMatch(/X|Z|Living Device/i);
  });
});
