import { app, BrowserWindow, ipcMain, shell } from "electron";
import { appendFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createSteamworksClient, type SteamworksClient } from "./steamworks";

const isDev = !app.isPackaged;
let steamClient: SteamworksClient = createSteamworksClient();

function crashLogPath(): string {
  const dir = join(app.getPath("userData"), "crashes");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, "crashes.jsonl");
}

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 600,
    title: "Signal Foundry",
    backgroundColor: "#0c0e12",
    webPreferences: {
      preload: join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  if (isDev) {
    void win.loadURL(process.env.ELECTRON_RENDERER_URL ?? "http://localhost:5173");
  } else {
    void win.loadFile(join(__dirname, "../dist-renderer/index.html"));
  }

  return win;
}

app.whenReady().then(() => {
  ipcMain.handle("desktop:getInfo", () => ({
    platform: process.platform,
    version: app.getVersion(),
    name: "signal-foundry-desktop",
    userData: app.getPath("userData"),
    steamAvailable: steamClient.available,
  }));

  ipcMain.handle(
    "desktop:unlockAchievement",
    async (_evt, payload: { id?: string; api?: string }) => {
      try {
        const dir = join(app.getPath("userData"), "steam");
        if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
        const file = join(dir, "achievements.jsonl");
        const api = String(payload?.api ?? "");
        let steamOk = false;
        if (api && steamClient.available) {
          steamOk = await steamClient.unlock(api);
        }
        appendFileSync(
          file,
          JSON.stringify({
            id: payload?.id,
            api: payload?.api,
            at: Date.now(),
            steamOk,
          }) + "\n",
        );
        return { ok: true, file, steamOk };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : String(e) };
      }
    },
  );

  ipcMain.handle(
    "desktop:reportCrash",
    (_evt, payload: { message?: string; stack?: string; path?: string; at?: number }) => {
      try {
        const line = JSON.stringify({
          at: payload?.at ?? Date.now(),
          message: String(payload?.message ?? "unknown").slice(0, 500),
          stack: payload?.stack ? String(payload.stack).slice(0, 4000) : undefined,
          path: payload?.path ? String(payload.path).slice(0, 200) : undefined,
          version: app.getVersion(),
        });
        appendFileSync(crashLogPath(), `${line}\n`, "utf8");
        return { ok: true, file: crashLogPath() };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    },
  );

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
