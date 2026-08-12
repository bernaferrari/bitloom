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

export type FileSavePayload = {
  name: string;
  data: string | Uint8Array;
  mime?: string;
};

export type FileOpenOptions = {
  accept?: string;
};

export type DesktopBridge = {
  getInfo: () => Promise<DesktopInfo>;
  saveFile: (payload: FileSavePayload) => Promise<{ ok: boolean; error?: string }>;
  openFile: (options?: FileOpenOptions) => Promise<{ name: string; data: string } | null>;
  reportCrash: (payload: CrashPayload) => Promise<{ ok: boolean; file?: string; error?: string }>;
  unlockAchievement: (payload: { id: string; api: string }) => Promise<{ ok: boolean; file?: string; error?: string }>;
};

const bridge: DesktopBridge = {
  getInfo: () => ipcRenderer.invoke("desktop:getInfo") as Promise<DesktopInfo>,
  saveFile: (payload) => ipcRenderer.invoke("desktop:saveFile", payload) as Promise<{ ok: boolean; error?: string }>,
  openFile: async (options) => {
    const result = await ipcRenderer.invoke("desktop:openFile", options) as {
      ok?: boolean;
      name?: unknown;
      data?: unknown;
    } | null;
    return result?.ok === true && typeof result.name === "string" && typeof result.data === "string"
      ? { name: result.name, data: result.data }
      : null;
  },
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
