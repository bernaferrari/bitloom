import { describe, expect, it } from "vitest";
import {
  celebrationPerfectAttr,
  celebrationFlashClass,
  ghostToastVisible,
  toastOverlayItem,
} from "./boardProgressToastModel";

describe("board progress toast model", () => {
  it("maps fanfare attrs, flash class, and ghost visibility", () => {
    expect(celebrationPerfectAttr("perfect")).toBe("true");
    expect(celebrationPerfectAttr("clear")).toBe("false");
    expect(celebrationFlashClass("perfect")).toContain("perfect");
    expect(celebrationFlashClass("clear")).toBe("cs-stress-flash");
    expect(ghostToastVisible({ text: "g" }, null)).toEqual({ text: "g" });
    expect(ghostToastVisible({ text: "g" }, { fanfare: "clear" })).toBeNull();
    expect(toastOverlayItem("achievement")).toBe("achievement");
    expect(toastOverlayItem("rescue")).toBe("rescue");
  });
});
