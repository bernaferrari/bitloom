// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { MACHINE_FINISH, MACHINE_SIGNAL, PAL } from "./tokens3d";
import { SIGNAL_GLOW, STAGE, readTheme3D, themeName, themeVersion, watchTheme3D } from "./theme3d";

const root = document.documentElement;
const night = {
  "--canvas": "#12151c",
  "--bg": "#12151c",
  "--panel": "#1a1e28",
  "--panel-3": "#272c38",
  "--part-stroke": "#aab0c0",
  "--gate-ink": "#e7eaf2",
  "--sig-high": "#4ade9b",
  "--sig-low": "#4a5163",
  "--accent": "#7c8cff",
};

function setNight(on: boolean) {
  for (const [name, value] of Object.entries(night)) {
    if (on) root.style.setProperty(name, value);
    else root.style.removeProperty(name);
  }
  if (on) root.dataset.theme = "dark";
  else delete root.dataset.theme;
}

afterEach(() => {
  setNight(false);
  readTheme3D();
});

describe("3D follows the theme tokens", () => {
  it("reads the night bench from the tokens and lights a 1 on its cable", () => {
    readTheme3D();
    expect(themeName()).toBe("light");
    expect(SIGNAL_GLOW.value).toBe(0);
    const before = themeVersion();
    setNight(true);
    expect(readTheme3D()).toBe(true);
    expect(themeVersion()).toBe(before + 1);
    expect(themeName()).toBe("dark");
    expect(MACHINE_SIGNAL.high).toBe("#4ade9b");
    expect(MACHINE_FINISH.ink).toBe("#e7eaf2");
    expect(MACHINE_FINISH.edge).toBe("#aab0c0");
    expect(PAL.accent).toBe("#7c8cff");
    expect(STAGE.name).toBe("dark");
    expect(SIGNAL_GLOW.value).toBeGreaterThan(0);
    // Parts stand off the board, and the board off the desk, in the dark too.
    const lum = (hex: string) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);
    expect(lum(MACHINE_FINISH.ceramic)).toBeGreaterThan(lum(PAL.slab));
    expect(lum(PAL.slab)).toBeGreaterThan(lum(PAL.desk));
    // Reading the same tokens again changes nothing (no rebuild).
    expect(readTheme3D()).toBe(false);
  });

  it("calls back once per real theme change", async () => {
    readTheme3D();
    let calls = 0;
    const stop = watchTheme3D(() => calls++);
    setNight(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toBe(1);
    root.dataset.theme = "dark";
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toBe(1);
    stop();
  });
});
