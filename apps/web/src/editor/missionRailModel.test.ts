import { describe, expect, it } from "vitest";
import {
  mergeCompletedIds,
  railCompletedIds,
  railErrorHtml,
  railFreePlaySupportTopic,
  railHasBlink,
  railPollMark,
  railPollMs,
  railSessionEvent,
  railSessionMid,
  railShouldClearCheck,
  railSpineCleared,
} from "./missionRailModel";

describe("mission rail model", () => {
  it("merges completed ids and routes free-play support", () => {
    expect(mergeCompletedIds(["a"], ["b", "a"], undefined)).toEqual(["a", "b", "a"]);
    expect(railFreePlaySupportTopic(true)).toBe("emptyEndgame");
    expect(railFreePlaySupportTopic(false)).toBe("softlock");
    expect(railHasBlink(["sf.and"])).toBe(false);
    expect(railHasBlink(["sf.blink"])).toBe(true);
    expect(railSessionMid("ds", "sess", "prop")).toBe("ds");
    expect(railSessionMid(undefined, undefined, "prop")).toBe("prop");
    expect(railPollMark("m1", "1", 3, true)).toBe("m1|1|3|1");
    expect(railPollMark(undefined, undefined, 0, false)).toBe("|0|0|0");
  });

  it("treats empty done as not spine-cleared", () => {
    expect(railSpineCleared([])).toBe(false);
  });

  it("keeps poll interval, session event, check-clear, and error html", () => {
    expect(railPollMs()).toBe(200);
    expect(railSessionEvent()).toBe("cs:session");
    expect(railShouldClearCheck("0", true)).toBe(true);
    expect(railShouldClearCheck("1", true)).toBe(false);
    expect(railCompletedIds(["a"], ["b"])).toEqual(["a"]);
    expect(railCompletedIds([], ["b"])).toEqual(["b"]);
    expect(railErrorHtml("boom")).toContain("boom");
  });
});
