import { describe, expect, it, vi } from "vitest";
import type { DesktopBridge } from "../../lib/desktop";
import type { WasmBackend } from "@signal-foundry/simulator-wasm";
import { mountStudioPlatform } from "./studioPlatform";

const wasm: WasmBackend = { available: true, engine: "wasm" };

describe("studio platform lifecycle", () => {
  it("routes desktop commands, reports metadata, and unsubscribes cleanly", async () => {
    let menu: ((message: { action: string }) => void) | undefined;
    const unsubscribe = vi.fn();
    const bridge: DesktopBridge = {
      isDesktop: true,
      getInfo: async () => ({ name: "test-shell", platform: "test" }),
      onMenu: (handler) => {
        menu = handler;
        return unsubscribe;
      },
    };
    const onWasmReady = vi.fn();
    const onDesktopInfo = vi.fn();
    const onOpenCircuit = vi.fn();
    const onSaveCircuit = vi.fn();
    const platform = mountStudioPlatform({
      getBridge: () => bridge,
      loadWasm: async () => wasm,
      onWasmReady,
      onDesktopInfo,
      onOpenCircuit,
      onSaveCircuit,
    });

    await Promise.resolve();
    expect(onWasmReady).toHaveBeenCalledWith(wasm);
    expect(onDesktopInfo).toHaveBeenCalledWith({
      name: "signal-foundry-desktop",
      platform: "desktop",
    });
    expect(onDesktopInfo).toHaveBeenCalledWith({ name: "test-shell", platform: "test" });
    menu?.({ action: "open" });
    menu?.({ action: "save" });
    menu?.({ action: "export" });
    expect(onOpenCircuit).toHaveBeenCalledTimes(1);
    expect(onSaveCircuit).toHaveBeenCalledTimes(1);
    platform.dispose();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
