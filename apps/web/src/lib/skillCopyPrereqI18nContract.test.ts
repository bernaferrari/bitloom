
import { describe, expect, it } from "vitest";
import { GATE1_SKILLS } from "./foundryCurriculum";
import { skillCopy, skillCoverageIds } from "./skillCopy";
import { missingSkillPrereqs } from "./prereqs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const prereqSrc = readFileSync(join(here, "./prereqs.ts"), "utf8");
const steamEnv = readFileSync(join(here, "../../../desktop/steam/ENV.example"), "utf8");
const setup = readFileSync(join(here, "../../../desktop/steam/SETUP_APPID.md"), "utf8");

describe("GATE1 skill copy + Steam AppID honesty", () => {
  it("covers all GATE1_SKILLS and localizes prereq titles", () => {
    const cov = new Set(skillCoverageIds());
    expect(GATE1_SKILLS.map((s) => s.id).sort()).toEqual([...cov].sort());
    const inv = GATE1_SKILLS.find((s) => s.id === "g1.bool.not")!;
    expect(skillCopy(inv.id, "pt-BR", inv).title).toMatch(/Inversor|Inverter/);
    expect(prereqSrc).toMatch(/skillCopy\(/);
    // prereq missing titles resolve
    const miss = missingSkillPrereqs(["g1.bool.and_or"], []);
    expect(miss.length).toBeGreaterThan(0);
  });

  it("Steam AppID path is documented and env example refuses fiction", () => {
    expect(setup).toMatch(/App ID|AppID/);
    expect(setup).toMatch(/Do not invent|never invent|refuses AppID/i);
    expect(steamEnv).toMatch(/VITE_STEAM_APP_ID/);
    expect(steamEnv).not.toMatch(/VITE_STEAM_APP_ID=\d{3,}/);
  });
});
