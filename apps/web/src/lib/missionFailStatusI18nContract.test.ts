import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("mission fail status i18n", () => {
  it("routes connectedMsg and primary fails through missionCheckMessageCopy", () => {
    expect(app).toMatch(/status\.connectedMsg/);
    // connected path must wrap result.message
    expect(app).toMatch(
      /status\.connectedMsg[\s\S]{0,120}missionCheckMessageCopy\(\s*result\.message/,
    );
    expect(app.match(/missionCheckMessageCopy\(\s*result\.message/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
    const en = "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B";
    expect(missionCheckMessageCopy(en, "pt-BR")).toMatch(/XNOR|Igualdade/i);
    expect(missionCheckMessageCopy(en, "pt-BR")).not.toBe(en);
  });
});
