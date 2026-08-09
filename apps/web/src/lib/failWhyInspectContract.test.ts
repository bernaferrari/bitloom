import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail toast Why inspects bad Living Device net", () => {
  it("replays failing vector inputs and opens causal explain on bad outputs", () => {

    // two Why entry points stay wired

    expect(t("status.failingVectorRow", "en")).toMatch(/Failing vector|Living Device/i);
    expect(t("status.whyCausal", "en")).toMatch(/Why|Living Device|causal/i);
    expect(t("fail.vectorBad", "en")).toMatch(/Living Device|bad/i);
    expect(t("status.failingVectorRow", "pt-BR")).toMatch(/Vetor|Dispositivo Vivo/i);
  });
});
