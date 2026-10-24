// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from "vitest";
import { editor } from "./editor";
import { installRouting, parseRoute } from "./route";
import { isLevelLocked, mapFocus, unlockFrontier } from "../game/research";

const go = (hash: string) => {
  history.replaceState(null, "", `/${hash}`);
  dispatchEvent(new PopStateEvent("popstate"));
};

beforeAll(() => {
  localStorage.clear();
  localStorage.setItem("forge:progress", JSON.stringify({ wire: { best: 0, solvedAt: 1, main: "m", circuits: {} } }));
  editor.set({ screen: "home" });
  installRouting();
});

describe("links to puzzles respect the lock", () => {
  it("a locked puzzle's link opens the map on that puzzle, with what unlocks it", () => {
    expect(isLevelLocked("xor")).toBe(true);
    go("#/level/xor");
    expect(editor.get().screen).toBe("research");
    expect(editor.get().project.levelId).not.toBe("xor");
    expect(mapFocus.get()).toEqual({ node: "lv-xor", locked: true });
    expect(location.hash).toBe("#/map");
    // the way there starts with an open step
    expect(unlockFrontier("lv-xor").map((n) => n.id)).toContain("lv-not");
  });

  it("an open puzzle's link still opens the puzzle", () => {
    mapFocus.set({ node: null, locked: false });
    expect(isLevelLocked("not")).toBe(false);
    go("#/level/not");
    expect(editor.get().screen).toBe("editor");
    expect(editor.get().project.levelId).toBe("not");
    expect(mapFocus.get().node).toBeNull();
  });

  it("a solved puzzle stays open by link, and an unknown one lands on the map", () => {
    go("#/level/wire");
    expect(editor.get().project.levelId).toBe("wire");
    go("#/level/nope");
    expect(editor.get().screen).toBe("research");
  });

  it("shared solution links are a different route and are never locked", () => {
    expect(parseRoute("#/s/abc_DEF-1")).toEqual({ screen: "shared", body: "abc_DEF-1" });
  });
});
