
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("mission teaching copy i18n", () => {
  it("Quest uses missionCopy; pt-BR overlays cert spine", () => {

    const m = missionById("sf.blink")!;
    const en = missionCopy(m.id, "en", m);
    const pt = missionCopy(m.id, "pt-BR", m);
    expect(en.desire).toMatch(/button|light|opposite/i);
    expect(pt.desire).toMatch(/botão|luz|oposto/i);
    expect(pt.title).toMatch(/Primeira luz/i);
    expect(pt.goal).toMatch(/NOT/);

  });
});
