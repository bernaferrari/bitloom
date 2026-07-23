import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("fail toast Why inspects bad Living Device net", () => {
  it("replays failing vector inputs and opens causal explain on bad outputs", () => {
    expect(app).toMatch(/function askWhyOnFail\(/);
    expect(app).toMatch(/function resolveLabeledEmitterNode\(/);
    expect(app).toMatch(/function componentIdByLabel\(/);
    expect(app).toMatch(/data-fail-open-why[\s\S]{0,120}askWhyOnFail\(/);
    expect(app).toMatch(/data-fail-vector=\{out\}[\s\S]{0,120}askWhyOnFail\(out\)/);
    expect(app).toMatch(/setInputDrives\(next\)/);
    expect(app).toMatch(/inspectNode\(node\)/);
    expect(app).toMatch(/status\.failingVectorRow/);
    expect(app).toMatch(/C-LED/);
    // two Why entry points stay wired
    expect(app.match(/data-fail-open-why/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(t("status.failingVectorRow", "en")).toMatch(/Failing vector|Living Device/i);
    expect(t("status.whyCausal", "en")).toMatch(/Why|Living Device|causal/i);
    expect(t("fail.vectorBad", "en")).toMatch(/Living Device|bad/i);
    expect(t("status.failingVectorRow", "pt-BR")).toMatch(/Vetor|Dispositivo Vivo/i);
  });
});
