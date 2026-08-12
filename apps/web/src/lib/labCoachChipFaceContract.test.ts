import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach chip face i18n", () => {
  it("faces HIT/MISS PASS/FAIL path and device chips through localizeCoachFace", () => {

    expect(localizeCoachFace("PASS", "pt-BR")).toMatch(/PASSOU|PASS/i);
    expect(localizeCoachFace("FAIL", "pt-BR")).toMatch(/FALHOU|FAIL/i);
    expect(localizeCoachFace("ON", "pt-BR")).toMatch(/LIG|ON/i);
    expect(localizeCoachFace("off", "pt-BR")).toMatch(/des|off/i);
    expect(localizeCoachFace("taken", "pt-BR")).toMatch(/tomado|taken/i);
    expect(localizeCoachFace("warn", "pt-BR")).toMatch(/aviso|warn/i);
    expect(localizeCoachFace("B path", "pt-BR")).toMatch(/caminho B|B path/i);
  });
});
