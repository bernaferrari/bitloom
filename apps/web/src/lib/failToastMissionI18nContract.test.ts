import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail toast mission title + scaffold status i18n", () => {
  it("fail toast uses missionCopy title and scaffoldHintCopy on recovery", () => {

    const m = missionById("sf.blink")!;
    expect(missionCopy(m.id, "pt-BR", m).title).toMatch(/Primeira luz|luz/i);
    const en = buildScaffoldHint(m);
    expect(scaffoldHintCopy(m.id, "pt-BR", en)).not.toBe(en);
    expect(t("fail.bridgeCollapses", "pt-BR").length).toBeGreaterThan(3);
  });
});
