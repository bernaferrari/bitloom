import { describe, expect, it } from "vitest";
import {
  freePlayBlurbKey,
  freePlayBrowseId,
  freePlayElectiveIds,
  freePlayFirstLightId,
  freePlayPathQuizHref,
  freePlaySandboxHint,
  freePlayTitleKey,
  hasFreePlayArch,
  pickElectiveMission,
  pickMissionById,
  selectOrFirst,
} from "./missionRailFreePlayModel";

describe("mission rail free-play leftovers", () => {
  it("keeps cleared copy, mission ids, and elective pick", () => {
    expect(freePlayTitleKey(true)).toContain("sandbox open");
    expect(freePlayTitleKey(false)).toContain("Blank board");
    expect(freePlayBlurbKey(false)).toContain("First light");
    expect(freePlayFirstLightId()).toBe("sf.blink");
    expect(freePlayBrowseId()).toBe("sf.and");
    expect(freePlayElectiveIds()).toEqual(["sf.ring3", "sf.meta-sync"]);
    expect(freePlayPathQuizHref()).toBe("/quiz?mode=path");
    expect(pickMissionById([{ id: "sf.blink" }], "sf.blink")?.id).toBe("sf.blink");
    expect(pickElectiveMission([{ id: "sf.ring3" }, { id: "other" }], []).id).toBe("sf.ring3");
    expect(freePlaySandboxHint()).toContain("First light");
    expect(hasFreePlayArch(() => {})).toBe(true);
    expect(hasFreePlayArch(undefined)).toBe(false);
    expect(selectOrFirst(undefined, { id: "x" })?.id).toBe("x");
  });
});
