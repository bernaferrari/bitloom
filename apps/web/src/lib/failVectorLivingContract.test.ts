import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("fail vector chips name Living Device and localize bad/in", () => {
  it("uses fail.vectorBad / fail.vectorIn with Living Device; no bare EN out bad", () => {
    expect(app).toMatch(/t\("fail\.vectorBad"/);
    expect(app).toMatch(/t\("fail\.vectorIn"/);
    expect(app).not.toMatch(/\{out\} bad/);
    expect(app).not.toMatch(/>\s*\{out\} bad\s*</);
    expect(t("fail.vectorBad", "en")).toMatch(/Living Device|\{out\}|bad/i);
    expect(t("fail.vectorIn", "en")).toMatch(/Living Device|\{bits\}|in/i);
    expect(t("fail.vectorBad", "pt-BR")).toMatch(/Dispositivo Vivo|errado|\{out\}/i);
    expect(t("fail.vectorIn", "pt-BR")).toMatch(/Dispositivo Vivo|\{bits\}|em/i);
    expect(t("coach.fsmDoor", "en")).toMatch(/Living Device|state|sequence/i);
    expect(t("coach.fsmDoor", "en")).not.toMatch(/A pure A→Y table can$/);
    expect(t("core.help", "en")).toMatch(/Living Device|CPI|Pipe5/i);
    expect(t("core.failRegs", "en")).toMatch(/Living Device|FAIL|register/i);
    expect(t("core.runTip", "en")).toMatch(/Living Device|RUN|BUILD/i);
    expect(t("core.ranNoExpect", "en")).toMatch(/Living Device|CPI|Ran/i);
    expect(t("toast.spineComplete", "en")).toMatch(/Living Device|spine|Support FAQ/i);
    expect(t("studio.freePlayHint", "en")).toMatch(/Living Device|physics|Support FAQ/i);
    expect(t("coach.rfWrote", "en")).toMatch(/Living Device|RF|slot/i);
    expect(t("coach.applyLabSeed", "en")).toMatch(/Living Device|seed|scaffold|board/i);
  });
});
