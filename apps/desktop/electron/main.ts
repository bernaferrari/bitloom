import { app, BrowserWindow, dialog, ipcMain, session, shell } from "electron";
import {
  appendFileSync,
  mkdirSync,
  existsSync,
  writeFileSync,
  readFileSync,
  statSync,
} from "node:fs";
import { basename, join } from "node:path";
import { createSteamworksClient, type SteamworksClient } from "./steamworks";
import {
  desktopLocalQueues,
  desktopWebPreferences,
  isAllowedExternalUrl,
  isDesktopDevMode,
  isTrustedRendererUrl,
  normalizeAchievementPayload,
  normalizeCrashPayload,
  normalizeFileSavePayload,
  normalizeFileOpenOptions,
  packagedRendererIndex,
  rendererContentSecurityPolicy,
} from "./security";

// Keep the original Chromium profile for existing desktop installations.
const previousProfile = join(app.getPath("appData"), "Signal Foundry");
if (app.isPackaged && existsSync(previousProfile)) app.setPath("userData", previousProfile);

const isDev = isDesktopDevMode(app.isPackaged);
const isSmoke = process.argv.includes("--signal-foundry-smoke");
let steamClient: SteamworksClient = createSteamworksClient();

function crashLogPath(): string {
  const dir = join(app.getPath("userData"), "crashes");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, desktopLocalQueues.crashes);
}

function isTrustedWindowUrl(url: unknown): boolean {
  return isTrustedRendererUrl(
    url,
    process.env.ELECTRON_RENDERER_URL ?? "http://localhost:5173",
    join(__dirname, "../dist-renderer"),
  );
}

function installRendererPolicies(): void {
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ["*://*/*", "file://*/*"] },
    (details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          "Content-Security-Policy": [rendererContentSecurityPolicy],
          "X-Content-Type-Options": ["nosniff"],
          "Referrer-Policy": ["no-referrer"],
          "Permissions-Policy": ["camera=(), microphone=(), geolocation=(), payment=()"],
        },
      });
    },
  );
}

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 600,
    title: "Bitloom",
    backgroundColor: "#0c0e12",
    show: !isSmoke,
    webPreferences: {
      preload: join(__dirname, "preload.mjs"),
      ...desktopWebPreferences,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternalUrl(url)) {
      void shell.openExternal(url).catch(() => undefined);
    }
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (isTrustedWindowUrl(url)) return;
    event.preventDefault();
    if (isAllowedExternalUrl(url)) {
      void shell.openExternal(url).catch(() => undefined);
    }
  });

  win.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  win.webContents.session.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
  win.webContents.session.setPermissionCheckHandler(() => false);

  if (isDev) {
    void win.loadURL(process.env.ELECTRON_RENDERER_URL ?? "http://localhost:5173");
  } else {
    void win.loadFile(join(__dirname, packagedRendererIndex));
  }
  if (isSmoke) {
    win.webContents.once("did-finish-load", () => {
      process.stdout.write("desktop launch smoke: renderer loaded\n");
      setTimeout(() => app.quit(), 25);
    });
  }

  return win;
}

app.whenReady().then(() => {
  installRendererPolicies();
  ipcMain.handle("desktop:getInfo", (event) => {
    if (!isTrustedWindowUrl(event.senderFrame?.url)) {
      throw new Error("Untrusted renderer");
    }
    return {
      platform: process.platform,
      version: app.getVersion(),
      name: "signal-foundry-desktop",
      userData: app.getPath("userData"),
      steamAvailable: steamClient.available,
    };
  });

  ipcMain.handle("desktop:saveFile", async (event, payload: unknown) => {
    if (!isTrustedWindowUrl(event.senderFrame?.url))
      return { ok: false, error: "Untrusted renderer" };
    const valid = normalizeFileSavePayload(payload);
    if (!valid) return { ok: false, error: "Invalid file payload" };
    const owner = BrowserWindow.fromWebContents(event.sender);
    if (!owner) return { ok: false, error: "Window unavailable" };
    try {
      const result = await dialog.showSaveDialog(owner, {
        title: "Save Bitloom file",
        defaultPath: valid.name,
        buttonLabel: "Save",
      });
      if (result.canceled || !result.filePath) return { ok: false, error: "cancelled" };
      writeFileSync(
        result.filePath,
        typeof valid.data === "string" ? valid.data : Buffer.from(valid.data),
        { mode: 0o600 },
      );
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "save_failed" };
    }
  });

  ipcMain.handle("desktop:openFile", async (event, payload: unknown) => {
    if (!isTrustedWindowUrl(event.senderFrame?.url))
      return { ok: false, error: "Untrusted renderer" };
    if (!normalizeFileOpenOptions(payload)) return { ok: false, error: "Invalid file options" };
    const owner = BrowserWindow.fromWebContents(event.sender);
    if (!owner) return { ok: false, error: "Window unavailable" };
    try {
      const result = await dialog.showOpenDialog(owner, {
        title: "Open Bitloom file",
        properties: ["openFile"],
        filters: [{ name: "Bitloom circuits", extensions: ["json", "circ"] }],
      });
      if (result.canceled || !result.filePaths[0]) return null;
      const filePath = result.filePaths[0];
      const size = statSync(filePath).size;
      if (!Number.isSafeInteger(size) || size < 0 || size > 16 * 1024 * 1024) {
        return { ok: false, error: "File too large" };
      }
      return { ok: true, name: basename(filePath), data: readFileSync(filePath, "utf8") };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "open_failed" };
    }
  });

  ipcMain.handle("desktop:unlockAchievement", async (event, payload: unknown) => {
    if (!isTrustedWindowUrl(event.senderFrame?.url)) {
      return { ok: false, error: "Untrusted renderer" };
    }
    const valid = normalizeAchievementPayload(payload);
    if (!valid) return { ok: false, error: "Invalid achievement payload" };
    try {
      const dir = join(app.getPath("userData"), "steam");
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      const file = join(dir, desktopLocalQueues.achievements);
      let steamOk = false;
      if (steamClient.available) {
        steamOk = await steamClient.unlock(valid.api);
      }
      appendFileSync(
        file,
        JSON.stringify({
          id: valid.id,
          api: valid.api,
          at: Date.now(),
          steamOk,
        }) + "\n",
      );
      return { ok: true, file, steamOk };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  });

  ipcMain.handle("desktop:reportCrash", (event, payload: unknown) => {
    if (!isTrustedWindowUrl(event.senderFrame?.url)) {
      return { ok: false, error: "Untrusted renderer" };
    }
    const valid = normalizeCrashPayload(payload);
    if (!valid) return { ok: false, error: "Invalid crash payload" };
    try {
      const line = JSON.stringify({
        at: valid.at,
        message: valid.message,
        stack: valid.stack,
        path: valid.path,
        version: app.getVersion(),
      });
      appendFileSync(crashLogPath(), `${line}\n`, "utf8");
      return { ok: true, file: crashLogPath() };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  });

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
