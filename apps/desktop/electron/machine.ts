import { app, BrowserWindow, session } from "electron";
import { join } from "node:path";
import { desktopWebPreferences } from "./security";

const smoke = process.argv.includes("--machine-smoke");
app.setName("Bitloom Playtest");
// Keep existing offline profiles available after the rename.
app.setPath("userData", join(app.getPath("appData"), "Logigood Playtest"));
if (smoke && process.platform === "darwin") app.setActivationPolicy("prohibited");

async function launch() {
  await app.whenReady();
  const local = session.fromPartition(smoke ? "machine-smoke" : "persist:machine");
  local.webRequest.onBeforeRequest(
    { urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] },
    (_request, done) => done({ cancel: true }),
  );
  local.setPermissionRequestHandler((_contents, _permission, done) => done(false));
  local.setPermissionCheckHandler(() => false);
  const win = new BrowserWindow({
    title: app.getName(),
    width: 1360,
    height: 870,
    minWidth: 840,
    minHeight: 640,
    show: false,
    backgroundColor: "#f4f6fb",
    webPreferences: { ...desktopWebPreferences, session: local },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  // Import reloads this exact document so every store reads the restored save.
  win.webContents.on("will-navigate", (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault();
  });
  win.webContents.on("will-attach-webview", (event) => event.preventDefault());
  if (!smoke) win.once("ready-to-show", () => win.show());
  await win.loadFile(join(app.getAppPath(), "renderer", "index.html"), { hash: "/machine" });
  if (smoke) {
    // A successful file load alone cannot detect a broken lazy-loaded machine screen.
    const ready = await win.webContents.executeJavaScript(`
      new Promise(resolve => {
        const poll = setInterval(() => {
          if (location.hash === "#/machine" && document.querySelector("[data-machine] [data-handheld-power]")) {
            clearInterval(poll);
            resolve(true);
          }
        }, 75);
        setTimeout(() => {clearInterval(poll); resolve(false)}, 12000);
      })
    `);
    if (!ready) throw new Error("Machine or handheld power switch failed to mount.");
    await win.webContents.executeJavaScript(`
      (async () => {
        async function find(selector) {
          for (let i = 0; i < 120; i++) {
            const el = document.querySelector(selector);
            if (el) return el;
            await new Promise(resolve => setTimeout(resolve, 50));
          }
          throw new Error("Playtest did not mount " + selector);
        }
        (await find("[data-open-chapters]")).click();
        await find("[data-package=graphics] [data-pixel-stamp]");
        (await find("[data-map-unit] [data-stage-label] button")).click();
        (await find("[data-missions] [data-go]")).click();
        (await find("[data-repair] [data-choice=xor]")).click();
        (await find('[data-repair][data-solved="true"] footer button')).click();
        (await find("[data-cart-cover=art]")).click();
        await find("[data-art-studio] [data-art-ops]");
        (await find("[data-destination=learn]")).click();
        (await find("[data-cart-cover=crew]")).click();
        (await find("[data-crew] [data-crew-close]")).click();
        (await find("[data-cart-cover=loops]")).click();
        (await find("[data-loop-title] div button:last-child")).click();
        await find("[data-beat-workbench] textarea");
        (await find("[data-destination=play]")).click();
        await find("[data-pixel-run]");
        await find("[data-daily-start]");
        (await find('[data-handheld-key="right"]')).click();
        for (let step = 0; step < 100 && document.querySelectorAll("[data-charge]").length !== 1; step++) await new Promise(resolve => setTimeout(resolve, 25));
        (await find('[data-handheld-key="down"]')).click();
        await find("[data-pixel-victory]");
        await find("[data-winning-route]");
        (await find("[data-record]")).click();
        await find("[data-arcade-program] textarea");
      })()
    `);
    console.log("Bitloom offline smoke passed at #/machine");
    app.exit(0);
  }
}
app.on("window-all-closed", () => app.quit());
launch().catch((error: unknown) => {
  console.error(error);
  app.exit(1);
});
