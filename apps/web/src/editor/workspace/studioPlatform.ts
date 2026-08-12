import { tryLoadWasm, type WasmBackend } from "@signal-foundry/simulator-wasm";
import { getDesktopBridge, type DesktopBridge, type DesktopMenuMessage } from "../../lib/desktop";

export type StudioDesktopInfo = Readonly<{
  version?: string;
  platform?: string;
  name?: string;
  userData?: string;
}>;

export type StudioPlatformOptions = Readonly<{
  loadWasm?: () => Promise<WasmBackend>;
  getBridge?: () => DesktopBridge | null;
  onWasmReady: (backend: WasmBackend) => void;
  onDesktopInfo: (info: StudioDesktopInfo) => void;
  onOpenCircuit: () => void;
  onSaveCircuit: () => void;
}>;

export type StudioPlatform = Readonly<{
  bridge: DesktopBridge | null;
  dispose: () => void;
}>;

function routeMenuMessage(message: DesktopMenuMessage, options: StudioPlatformOptions): void {
  if (message.action === "open") options.onOpenCircuit();
  if (message.action === "save") options.onSaveCircuit();
}

/** Owns browser/Electron platform hooks shared by the editor shell. */
export function mountStudioPlatform(options: StudioPlatformOptions): StudioPlatform {
  const bridge = (options.getBridge ?? getDesktopBridge)();
  void (options.loadWasm ?? tryLoadWasm)()
    .then(options.onWasmReady)
    .catch(() =>
      options.onWasmReady({ available: false, engine: "js-fallback", reason: "wasm-load-failed" }),
    );
  try {
    const infoPromise = bridge?.getInfo?.();
    if (infoPromise)
      void infoPromise
        .then((info) => {
          if (info) options.onDesktopInfo(info);
        })
        .catch(() => undefined);
  } catch {
    // Platform metadata is optional and must not block editor hydration.
  }
  if (bridge?.isDesktop) {
    options.onDesktopInfo({ name: "signal-foundry-desktop", platform: "desktop" });
  }
  const unsubscribe = bridge?.onMenu?.((message) => routeMenuMessage(message, options));
  return {
    bridge,
    dispose: () => unsubscribe?.(),
  };
}
