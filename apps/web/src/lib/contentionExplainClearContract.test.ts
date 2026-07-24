import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { explainSummaryCopy } from "./explainSummaryCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const eng = readFileSync(join(here, "../../../../packages/simulator-js/src/engine.ts"), "utf8");

describe("contention explain + clear EXPLAIN desk tip", () => {
  it("names multi-driver fights and tips EXPLAIN next on clear toast", () => {
    expect(eng).toMatch(/contention: strong-1/);
    expect(eng).toMatch(/fights strong-0/);
    expect(eng).toMatch(/two gates may not legally fight/);
    expect(app).toMatch(/data-clear-explain-tip/);
    expect(app).toMatch(/spine\.nextExplainTip/);
    expect(app).toMatch(/clear\.explainDeskBlurb/);
    expect(app).toMatch(/data-next-mission-track/);
    expect(app).toMatch(/missionTrackOf/);
    const en = "y is X — contention: strong-1 (BUF:d1) fights strong-0 (BUF:d2). Remove or isolate one driver; two gates may not legally fight on one net.";
    expect(explainSummaryCopy(en, "pt-BR")).toMatch(/contenda|forte-1|forte-0|lutar/i);
    expect(t("clear.explainDeskBlurb", "en")).toMatch(/blueprint|Living Device|lab/i);
    expect(t("spine.nextExplainTip", "en")).toMatch(/EXPLAIN|Living Device|blueprint|Mission|Quest/i);
    expect(t("clear.explainDeskBlurb", "pt-BR")).toMatch(/esqueleto|Dispositivo Vivo|lab/i);
  });
});
