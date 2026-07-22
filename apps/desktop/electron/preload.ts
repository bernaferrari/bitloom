import { contextBridge, ipcRenderer } from "electron";

export type DesktopInfo = {
  platform: string;
  version: string;
  name: string;
  userData?: string;
};

export type CrashPayload = {
  message?: string;
  stack?: string;
  path?: string;
  at?: number;
};

export type DesktopBridge = {
  getInfo: () => Promise<DesktopInfo>;
  reportCrash: (payload: CrashPayload) => Promise<{ ok: boolean; file?: string; error?: string }>;
  unlockAchievement: (payload: { id: string; api: string }) => Promise<{ ok: boolean; file?: string; error?: string }>;
};

const bridge: DesktopBridge = {
  getInfo: () => ipcRenderer.invoke("desktop:getInfo") as Promise<DesktopInfo>,
  reportCrash: (payload) =>
    ipcRenderer.invoke("desktop:reportCrash", payload) as Promise<{
      ok: boolean;
      file?: string;
      error?: string;
    }>,
  unlockAchievement: (payload) =>
    ipcRenderer.invoke("desktop:unlockAchievement", payload) as Promise<{
      ok: boolean;
      file?: string;
      error?: string;
    }>,
};

contextBridge.exposeInMainWorld("circuitStudioDesktop", bridge);

declare global {
  interface Window {
    circuitStudioDesktop?: DesktopBridge;
  }
}
