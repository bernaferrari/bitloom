import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("mission cleared toast title i18n", () => {
  it("uses missionCopy for cleared title, not raw EN m.title", () => {

    const m = missionById("sf.cmp-eq");
    expect(m).toBeTruthy();
    const pt = missionCopy(m!.id, "pt-BR", m!);
    expect(pt.title).toBeTruthy();
    expect(pt.title).not.toBe(m!.title);
  });
});
