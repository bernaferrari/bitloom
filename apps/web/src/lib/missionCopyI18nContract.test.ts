import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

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
