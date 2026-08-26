import { describe, expect, it } from "vitest";
import {
  importAcceptAttr,
  importItemLimit,
  importItemTitle,
  importReportHeadline,
  isBackdropClick,
} from "./transferDialogsModel";

describe("transfer dialog leftovers", () => {
  it("keeps backdrop close, report headline, item title, and import accept", () => {
    expect(isBackdropClick("a", "a")).toBe(true);
    expect(isBackdropClick("a", "b")).toBe(false);
    expect(importReportHeadline(true, "basic", 3, "ok", "blocked")).toBe("ok · basic · 3 items");
    expect(importItemTitle("AND", "g1")).toBe("AND: g1");
    expect(importItemLimit()).toBe(40);
    expect(importAcceptAttr()).toBe(".circ,.xml,text/xml");
  });
});
