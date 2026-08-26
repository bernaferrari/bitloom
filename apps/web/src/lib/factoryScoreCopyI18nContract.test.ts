import { describe, expect, it } from "vitest";
import { emptyFoundryFloor, scoreFactory } from "./foundryFloor";
import { localizeFactoryScore } from "./factoryScoreCopy";

describe("factory score copy i18n", () => {
  it("localizes workbench label/blurb for pt-BR", () => {
    const raw = scoreFactory(emptyFoundryFloor());
    expect(raw.label).toBeTruthy();
    const pt = localizeFactoryScore(raw, "pt-BR");
    expect(pt.label).not.toEqual(raw.label);
    expect(pt.blurb).not.toEqual(raw.blurb);
    expect(localizeFactoryScore(raw, "en").label).toBe(raw.label);
  });
});
