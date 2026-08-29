import { describe, expect, it } from "vitest";
import {
  boardModeClassList,
  boardModeFlag,
  boardModeSupportTopic,
  boardModuleChipClass,
  boardStampArmedAttr,
} from "./boardCoachOverlaysModel";

describe("board coach overlay leftovers", () => {
  it("keeps mode classes/flags, support topic, and armed chip attrs", () => {
    expect(boardModeClassList("place")).toEqual({
      "is-place": true,
      "is-stamp": false,
      "is-wire": false,
    });
    expect(boardModeFlag("stamp", "stamp")).toBe("");
    expect(boardModeFlag("stamp", "wire")).toBeUndefined();
    expect(boardModeSupportTopic("stamp")).toBe("factory");
    expect(boardModeSupportTopic("wire")).toBe("softlock");
    expect(boardModuleChipClass(true)).toContain("is-armed");
    expect(boardStampArmedAttr(false)).toBe("0");
  });
});
