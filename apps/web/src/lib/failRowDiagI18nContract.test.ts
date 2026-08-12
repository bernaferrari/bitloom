
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionCheckMessageCoverage } from "./missionCheckCopy";
import { scaffoldHintCopy } from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail-row diag + scaffold coverage", () => {
  it("fail-in/bad-out prefixes and scaffold hints localize", () => {

    expect(t("fail.badPrefix", "pt-BR")).toMatch(/saídas|bad/i);
    expect(missionCheckMessageCoverage().length).toBeGreaterThanOrEqual(40);
    const and = missionById("sf.and")!;
    const en = buildScaffoldHint(and);
    expect(en.length).toBeGreaterThan(10);
    const pt = scaffoldHintCopy(and.id, "pt-BR", en);
    expect(pt).not.toBe(en);

  });
});
