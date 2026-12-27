// Run after build:forge. Dev mode has neither the deployed chunks nor the service worker.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { preview } from "vite";

let revision = 0;
const server = await preview({
  preview: { host: "127.0.0.1", port: 0 },
  plugins: [
    {
      name: "classroom-fixture",
      configurePreviewServer(app) {
        app.middlewares.use("/api/classes", (_request, response) => {
          response.setHeader("Content-Type", "application/json");
          response.end(JSON.stringify({ revision: ++revision }));
        });
      },
    },
  ],
});
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  args: [
    "--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND",
  ],
});

async function checkRoute(path, ready, maxKiB) {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    const assets = new Map();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      const url = response.url();
      if (url.startsWith(base) && /\.(js|css)$/.test(url)) assets.set(url, response);
    });
    await page.goto(base + path);
    await page.locator(ready).first().waitFor();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.waitForLoadState("networkidle");

    let bytes = 0;
    for (const [url, response] of assets) {
      assert.doesNotMatch(
        url,
        /\/(Scene3D|OrbitControls|install|Journey)-/,
        "unrequested 3D or lesson bundle",
      );
      bytes += gzipSync(await response.body()).length;
    }
    console.log(path, bytes, "gzip bytes of JS + CSS");
    assert.ok(bytes > 0 && bytes <= maxKiB * 1024, path + " exceeds " + maxKiB + " KiB");

    if (path === "#/path/not") {
      await context.setOffline(true);
      await page.reload();
      await page.locator('[data-pin-key="a.o"]').click();
      await page.locator('[data-pin-key="gate.i1"]').click();
      await page.locator("[data-package-chip]").click();
      await page.locator('[data-stage="and"][aria-current]').waitFor();
      await page.locator('[data-save-state="saved"]').waitFor();
      await page.reload();
      await page.locator('[data-stage="and"][aria-current]').waitFor();
      console.log("First chip packaged and reused after offline restart.");
    }
    if (path === "#/starter") {
      // Each response must come from the fixture, even after the worker takes over.
      const getRevision = (cache) =>
        page.evaluate(
          async (cache) => (await (await fetch("./api/classes", { cache })).json()).revision,
          cache,
        );
      assert.equal(await getRevision("default"), 1);
      assert.equal(await getRevision("default"), 2);
      assert.equal(await getRevision("no-store"), 3);
      const urls = [...assets.keys()];
      await expect
        .poll(
          () =>
            page.evaluate(async (urls) => {
              const keys = await Promise.all(
                (await caches.keys()).map(async (name) => (await caches.open(name)).keys()),
              );
              const cached = new Set(keys.flat().map((key) => key.url));
              return urls.filter((url) => !cached.has(url));
            }, urls),
          { timeout: 60000 },
        )
        .toEqual([]);
      assert.equal(await page.evaluate(async () => !!(await caches.match("./api/classes"))), false);
      await context.setOffline(true);
      await page.reload();
      await page.locator(ready).first().waitFor();
      await page
        .locator("svg.canvas .kind-switch")
        .filter({ hasText: "B" })
        .locator("[data-switch-state]")
        .click();
      await page
        .locator("svg.canvas .kind-led")
        .filter({ hasText: "Carry" })
        .locator('[data-light-state="high"]')
        .waitFor();
      console.log(
        "The first 2D session works after an offline reload. Classroom responses stayed out of storage.",
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

try {
  await checkRoute("#/", "#home-hero-title", 650);
  await checkRoute("#/teach", ".cs-teach", 620);
  await checkRoute("#/path/not", ".cs-path-board", 565);
  await checkRoute("#/starter", "svg.canvas .kind-and", 1160);
  const invite = await browser.newPage();
  const fragment = new URLSearchParams({
    liveInvite: "sample",
    liveServer: "https://example.org",
    liveSocket: "wss://example.org",
  });
  await invite.goto(base + "#" + fragment);
  const dialog = invite.getByRole("dialog", { name: "Build together" });
  await dialog.waitFor();
  assert.equal(await dialog.getByLabel("Invite token (optional)").inputValue(), "sample");
  assert.equal(await dialog.getByLabel("Server address").inputValue(), "https://example.org");
  assert.equal(await dialog.getByLabel("WebSocket address").inputValue(), "wss://example.org");
  assert.equal(invite.url(), base + "#/build");
  await invite.close();
} finally {
  await browser.close();
  await server.close();
}
