import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

describe("mission cleared toast title i18n", () => {
  it("uses missionCopy for cleared title, not raw EN m.title", () => {
    const mission = missionById("sf.cmp-eq");
    expect(mission).toBeTruthy();
    const pt = missionCopy(mission!.id, "pt-BR", mission!);
    expect(pt.title).toBeTruthy();
    expect(pt.title).not.toBe(mission!.title);
  });
});
