import { describe, expect, it } from "vitest";
import {
  createDesktopBridge,
  PRELOAD_BRIDGE_METHODS,
  PRELOAD_WORLD_KEY,
} from "../electron/desktopBridge";
import { desktopWebPreferences } from "../electron/security";

describe("desktop security contract (FR-024)", () => {
  it("preload does not expose filesystem or child_process", () => {
    const invoked: string[] = [];
    const bridge = createDesktopBridge({
      invoke: async (channel) => {
        invoked.push(channel);
        return { ok: true };
      },
    });
    expect(PRELOAD_WORLD_KEY).toBe("circuitStudioDesktop");
    expect([...PRELOAD_BRIDGE_METHODS]).toEqual([
      "getInfo",
      "saveFile",
      "openFile",
      "reportCrash",
      "unlockAchievement",
    ]);
    expect(Object.keys(bridge).sort()).toEqual([...PRELOAD_BRIDGE_METHODS].sort());
    expect(Object.keys(bridge)).not.toContain("readFile");
    expect(Object.keys(bridge)).not.toContain("writeFile");
    expect(Object.keys(bridge)).not.toContain("exec");
    expect(Object.keys(bridge)).not.toContain("spawn");
    void bridge.getInfo();
    expect(invoked).toEqual(["desktop:getInfo"]);
  });

  it("main enables contextIsolation and disables nodeIntegration", () => {
    expect(desktopWebPreferences.contextIsolation).toBe(true);
    expect(desktopWebPreferences.nodeIntegration).toBe(false);
    expect(desktopWebPreferences.sandbox).toBe(true);
  });
});
