import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("fail vector chips + stamp arm stay Deck-readable on Living Device path", () => {
  it("fail-in chip opens Why; stamp-armed halo is stronger for arm-length play", () => {
    expect(app).toMatch(/data-fail-vector-in/);
    expect(app).toMatch(/data-fail-vector-in[\s\S]{0,200}askWhyOnFail\(/);
    expect(app).toMatch(/data-fail-vector=\{out\}[\s\S]{0,120}askWhyOnFail\(out\)/);
    expect(app).toMatch(/function askWhyOnFail\(/);
    expect(css).toMatch(/\[data-foundry-stamp-chip\]\[data-stamp-armed="1"\]/);
    expect(css).toMatch(/0 0 18px rgba\(16, 185, 129/);
    expect(css).toMatch(/0 0 0 2px rgba\(52, 211, 153/);
    expect(t("fail.vectorIn", "en")).toMatch(/Living Device|in /i);
    expect(t("fail.vectorBad", "en")).toMatch(/Living Device|bad/i);
    expect(t("status.stampDone", "en")).toMatch(/Living Device|Wire/i);
    expect(t("fail.vectorIn", "pt-BR")).toMatch(/Dispositivo Vivo|em /i);
  });
});
