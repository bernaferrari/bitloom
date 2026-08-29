export type DesktopMenuMessage =
  | { action: "open" }
  | { action: "save" }
  | { action: "export"; kind?: string }
  | { action: string; [k: string]: unknown };

export type DesktopBridge = {
  isDesktop: boolean;
  openPath?: (path: string) => Promise<void> | void;
  saveFile?: (opts: {
    name: string;
    data: string | Uint8Array;
    mime?: string;
  }) => Promise<void> | void;
  openFile?: (opts?: { accept?: string }) => Promise<{ name: string; data: string } | null>;
  onMenu?: (handler: (msg: DesktopMenuMessage) => void) => () => void;
  getInfo?: () => Promise<{
    version?: string;
    platform?: string;
    name?: string;
    userData?: string;
    steamAvailable?: boolean;
  }>;
  unlockAchievement?: (payload: {
    id: string;
    api: string;
  }) => Promise<{ ok: boolean; file?: string; error?: string }>;
  reportCrash?: (payload: {
    message?: string;
    stack?: string;
    path?: string;
    at?: number;
  }) => Promise<{ ok: boolean; file?: string; error?: string }>;
};

type DesktopGlobal = {
  circuitStudioDesktop?: DesktopBridge;
  electronAPI?: DesktopBridge;
};

export function isDesktopShell(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as DesktopGlobal & { process?: { type?: string } };
  return !!(w.circuitStudioDesktop || w.electronAPI || w.process?.type === "renderer");
}

export function getDesktopBridge(): DesktopBridge | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as DesktopGlobal;
  const bridge = w.circuitStudioDesktop ?? w.electronAPI;
  if (bridge) return { ...bridge, isDesktop: true };

  return {
    isDesktop: false,
    async saveFile({ name, data, mime }) {
      const blob =
        typeof data === "string"
          ? new Blob([data], { type: mime ?? "text/plain" })
          : new Blob([data as BlobPart], { type: mime ?? "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    },
    async openFile({ accept } = {}) {
      let resolve!: (v: { name: string; data: string } | null) => void;
      const promise = new Promise<{ name: string; data: string } | null>((res) => {
        resolve = res;
      });
      const input = document.createElement("input");
      input.type = "file";
      if (accept) input.accept = accept;
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) {
          resolve(null);
          return;
        }
        resolve({ name: file.name, data: await file.text() });
      };
      input.click();
      return promise;
    },
    onMenu() {
      return () => {};
    },
  };
}
