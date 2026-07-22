import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach chip face i18n", () => {
  it("faces HIT/MISS PASS/FAIL path and device chips through localizeCoachFace", () => {
    for (const k of [
      "HIT",
      "MISS",
      "PASS",
      "FAIL",
      "B path",
      "A path",
      "ON",
      "off",
      "<<1",
      "pass",
      "EQ",
      "GT",
      "taken",
      "seq",
      "ok",
      "warn",
    ]) {
      expect(dock, k).toMatch(new RegExp(`localizeCoachFace\\("${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    }
    expect(localizeCoachFace("PASS", "pt-BR")).toMatch(/PASSOU|PASS/i);
    expect(localizeCoachFace("FAIL", "pt-BR")).toMatch(/FALHOU|FAIL/i);
    expect(localizeCoachFace("ON", "pt-BR")).toMatch(/LIG|ON/i);
    expect(localizeCoachFace("off", "pt-BR")).toMatch(/des|off/i);
    expect(localizeCoachFace("taken", "pt-BR")).toMatch(/tomado|taken/i);
    expect(localizeCoachFace("warn", "pt-BR")).toMatch(/aviso|warn/i);
    expect(localizeCoachFace("B path", "pt-BR")).toMatch(/caminho B|B path/i);
  });
});
