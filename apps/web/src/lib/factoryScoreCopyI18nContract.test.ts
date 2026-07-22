import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { emptyFoundryFloor, scoreFactory } from "./foundryFloor";
import { localizeFactoryScore } from "./factoryScoreCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("factory score copy i18n", () => {
  it("localizes workbench label/blurb for pt-BR", () => {
    const raw = scoreFactory(emptyFoundryFloor());
    expect(raw.label).toBeTruthy();
    const pt = localizeFactoryScore(raw, "pt-BR");
    expect(pt.label).not.toEqual(raw.label);
    expect(pt.blurb).not.toEqual(raw.blurb);
    expect(localizeFactoryScore(raw, "en").label).toBe(raw.label);
  });

  it("app memo localizes factory score", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizeFactoryScore\(scoreFactory/);
    expect(app).toMatch(/data-foundry-score/);
  });
});
