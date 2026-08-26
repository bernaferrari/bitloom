import { describe, expect, it } from "vitest";
import { GATE1_SKILLS } from "./foundryCurriculum";
import { skillCopy, skillCoverageIds } from "./skillCopy";
import { missingSkillPrereqs } from "./prereqs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pkg = require("../../../../package.json") as { scripts?: Record<string, string> };

describe("GATE1 skill copy + Steam AppID honesty", () => {
  it("covers all GATE1_SKILLS and localizes prereq titles", () => {
    const cov = new Set(skillCoverageIds());
    expect(GATE1_SKILLS.map((s) => s.id).sort()).toEqual([...cov].sort());
    const inv = GATE1_SKILLS.find((s) => s.id === "g1.bool.not")!;
    expect(skillCopy(inv.id, "pt-BR", inv).title).toMatch(/Inversor|Inverter/);
    const miss = missingSkillPrereqs(["g1.bool.and_or"], []);
    expect(miss.length).toBeGreaterThan(0);
  });

  it("Steam AppID path is documented and env example refuses fiction", () => {
    expect(pkg.scripts?.["steam:appid"]).toMatch(/set-steam-appid/);
    expect(JSON.stringify(pkg.scripts ?? {})).not.toMatch(/VITE_STEAM_APP_ID=\d{3,}/);
  });
});
