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
  unlockAchievement: (payload: {
    id: string;
    api: string;
  }) => Promise<{ ok: boolean; file?: string; error?: string }>;
};

export const PRELOAD_WORLD_KEY = "circuitStudioDesktop";

export const PRELOAD_BRIDGE_METHODS = [
  "getInfo",
  "saveFile",
  "openFile",
  "reportCrash",
  "unlockAchievement",
] as const;

export type DesktopIpc = {
  invoke: (channel: string, ...args: unknown[]) => Promise<unknown>;
};

export function createDesktopBridge(ipc: DesktopIpc): DesktopBridge {
  return {
    getInfo: () => ipc.invoke("desktop:getInfo") as Promise<DesktopInfo>,
    saveFile: (payload) =>
      ipc.invoke("desktop:saveFile", payload) as Promise<{ ok: boolean; error?: string }>,
    openFile: async (options) => {
      const result = (await ipc.invoke("desktop:openFile", options)) as {
        ok?: boolean;
        name?: unknown;
        data?: unknown;
      } | null;
      return result?.ok === true &&
        typeof result.name === "string" &&
        typeof result.data === "string"
        ? { name: result.name, data: result.data }
        : null;
    },
    reportCrash: (payload) =>
      ipc.invoke("desktop:reportCrash", payload) as Promise<{
        ok: boolean;
        file?: string;
        error?: string;
      }>,
    unlockAchievement: (payload) =>
      ipc.invoke("desktop:unlockAchievement", payload) as Promise<{
        ok: boolean;
        file?: string;
        error?: string;
      }>,
  };
}
