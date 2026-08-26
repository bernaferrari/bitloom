import { contextBridge, ipcRenderer } from "electron";
import { createDesktopBridge, PRELOAD_WORLD_KEY, type DesktopBridge } from "./desktopBridge";

const bridge: DesktopBridge = createDesktopBridge(ipcRenderer);

contextBridge.exposeInMainWorld(PRELOAD_WORLD_KEY, bridge);

declare global {
  interface Window {
    circuitStudioDesktop?: DesktopBridge;
  }
}

export type {
  CrashPayload,
  DesktopBridge,
  DesktopInfo,
  FileOpenOptions,
  FileSavePayload,
} from "./desktopBridge";
