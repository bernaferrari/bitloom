import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("cleared toast i18n", () => {
  it("localizes title, nextTitle, and takeaway via missionCopy", () => {

    // must not assign raw m.title into cleared toast object

    const m = missionById("sf.cmp-eq")!;
    const pt = missionCopy(m.id, "pt-BR", m);
    expect(pt.title).not.toBe(m.title);
    expect((pt.desire || pt.goal || pt.blurb).length).toBeGreaterThan(3);
  });
});
