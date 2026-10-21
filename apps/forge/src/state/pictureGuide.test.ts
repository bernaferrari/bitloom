// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parsePictureGuidePreferences, pictureGuidePreferences, setPictureGuidePreference } from "./pictureGuide";

beforeEach(() => { localStorage.clear(); pictureGuidePreferences.set({ entries: new Map() }); vi.restoreAllMocks(); });

describe("bounded picture-guide presentation", () => {
  it("reads only bounded, valid presentation records and treats a draft as optional", () => {
    expect(parsePictureGuidePreferences("broken").size).toBe(0);
    expect(parsePictureGuidePreferences("{}").size).toBe(0);
    expect(parsePictureGuidePreferences(" ".repeat(32_769)).size).toBe(0);
    const entries = parsePictureGuidePreferences(JSON.stringify(Array.from({ length: 40 }, (_, index) => ({ id: `p${index}`, expanded: index % 2 === 0, draft: index === 39 ? "not-a-prediction" : "more" }))));
    expect(entries.size).toBe(24);
    expect(entries.has("p15")).toBe(false);
    expect(entries.get("p39")).toEqual({ expanded: false, draft: null });
    expect(entries.get("p38")).toEqual({ expanded: true, draft: "more" });
  });

  it("persists only the most recent 24 projects and preserves drafts across tuck and restore", () => {
    for (let index = 0; index < 30; index++) setPictureGuidePreference(`p${index}`, { expanded: true, draft: "fewer" });
    setPictureGuidePreference("p29", { expanded: false });
    const entries = pictureGuidePreferences.get().entries;
    expect(entries.size).toBe(24);
    expect(entries.has("p5")).toBe(false);
    expect(entries.get("p29")).toEqual({ expanded: false, draft: "fewer" });
    expect(parsePictureGuidePreferences(localStorage.getItem("forge:picture-guides"))).toEqual(entries);
    setPictureGuidePreference("p29", { expanded: true });
    expect(pictureGuidePreferences.get().entries.get("p29")?.draft).toBe("fewer");
  });

  it("always lets someone tuck guidance away when device storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Unavailable"); });
    expect(() => setPictureGuidePreference("picture", { expanded: false, draft: "same" })).not.toThrow();
    expect(pictureGuidePreferences.get().entries.get("picture")).toEqual({ expanded: false, draft: "same" });
  });
});
