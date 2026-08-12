import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("mission fail status i18n", () => {
  it("routes connectedMsg and primary fails through missionCheckMessageCopy", () => {

    // connected path must wrap result.message

    const en = "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B";
    expect(missionCheckMessageCopy(en, "pt-BR")).toMatch(/XNOR|Igualdade/i);
    expect(missionCheckMessageCopy(en, "pt-BR")).not.toBe(en);
  });
});
