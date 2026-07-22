import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("predict coach blurb + cert count i18n", () => {
  it("localizes MIT commit-then-verify blurb and cert counter", () => {
    expect(panel).toMatch(/mission\.predCommitVerify/);
    expect(panel).toMatch(/data-pred-coach-blurb|mission\.predCommitVerify/);
    expect(panel).not.toMatch(/MIT-style commit-then-verify/);
    expect(panel).toMatch(/mission\.certCount/);
    expect(panel).not.toMatch(/cert \{certProg/);
    expect(t("mission.predCommitVerify", "pt-BR")).toMatch(/MIT|comprometa|trave|estímulo|estimulo/i);
    expect(t("mission.certCount", "en")).toMatch(/\{done\}.*\{total\}/);
  });
});
