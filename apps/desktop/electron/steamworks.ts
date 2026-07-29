/**
 * Optional Steamworks binding interface.
 * Default is a no-op local client — JSONL queue remains the offline path.
 * A real steamworks.js (or greenworks) module can be wired behind createSteamworksClient
 * once a partner AppID and native dep are present. Never claim unlocks without AppID > 0.
 */

export type SteamworksClient = {
  /** True only when a native SDK loaded and init succeeded with AppID > 0. */
  available: boolean;
  init(appId: number): boolean;
  unlock(apiName: string): Promise<boolean>;
  isUnlocked?(apiName: string): Promise<boolean>;
  shutdown(): void;
};

function noopClient(): SteamworksClient {
  return {
    available: false,
    init: () => false,
    unlock: async () => false,
    isUnlocked: async () => false,
    shutdown: () => {},
  };
}

/**
 * Try to load a native Steamworks binding. Safe when the package is absent:
 * returns a no-op client so desktop still packs without optional deps.
 */
export function createSteamworksClient(): SteamworksClient {
  const appIdEnv = Number(process.env.STEAM_APP_ID || process.env.VITE_STEAM_APP_ID || 0);
  const qaMock = process.env.STEAM_QA_MOCK === "1" || process.env.STEAM_QA_MOCK === "true";
  // QA mock: pretend Steamworks is available without a native SDK (local unlocks only).
  if (qaMock && Number.isFinite(appIdEnv) && appIdEnv > 0) {
    const unlocked = new Set<string>();
    return {
      available: true,
      init: (id: number) => id > 0,
      unlock: async (apiName: string) => {
        unlocked.add(apiName);
        return true;
      },
      isUnlocked: async (apiName: string) => unlocked.has(apiName),
      shutdown: () => unlocked.clear(),
    };
  }
  if (!Number.isFinite(appIdEnv) || appIdEnv <= 0) {
    return noopClient();
  }

  try {
    // Optional dependency — do not hard-require at pack time.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("steamworks.js") as {
      init?: (appId: number) => unknown;
      client?: {
        achievement?: {
          activate?: (name: string) => boolean;
          isActivated?: (name: string) => boolean;
        };
      };
    };
    if (typeof mod?.init !== "function") return noopClient();
    const client = mod.init(appIdEnv) as {
      achievement?: {
        activate?: (name: string) => boolean;
        isActivated?: (name: string) => boolean;
      };
    } | null;
    if (!client?.achievement?.activate) return noopClient();
    return {
      available: true,
      init: (id: number) => id > 0,
      unlock: async (apiName: string) => {
        try {
          return !!client.achievement?.activate?.(apiName);
        } catch {
          return false;
        }
      },
      isUnlocked: async (apiName: string) => {
        try {
          return !!client.achievement?.isActivated?.(apiName);
        } catch {
          return false;
        }
      },
      shutdown: () => {
        /* steamworks.js typically process-lifetime */
      },
    };
  } catch {
    return noopClient();
  }
}
