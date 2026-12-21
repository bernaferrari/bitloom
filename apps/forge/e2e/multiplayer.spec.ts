import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
let server: ChildProcess, data: string;
const address = "http://127.0.0.1:38751", socket = "ws://127.0.0.1:38751";
test.beforeAll(async () => {
  data = await mkdtemp(resolve(tmpdir(), "forge-live-test-"));
  server = spawn("pnpm", ["--filter", "@signal-foundry/collab-server", "exec", "tsx", "src/main.ts"], {
    cwd: resolve(import.meta.dirname, "../../.."), detached: true, stdio: "ignore",
    env: { ...process.env, COLLAB_PORT: "38751", COLLAB_SECRET: "browser-test-room-secret-at-least-32-characters", COLLAB_IDENTITY_SECRET: "browser-test-identity-secret-at-least-32-characters", COLLAB_DATA_DIR: data, COLLAB_ALLOWED_ORIGINS: "http://127.0.0.1:5180", COLLAB_ALLOW_GUEST_IDENTITY: "true" },
  });
  await expect.poll(async () => { try { return (await fetch(address + "/healthz")).status; } catch { return 0; } }, { timeout: 30_000 }).toBe(200);
});
test.afterAll(async () => { if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch {} } if (data) await rm(data, { recursive: true, force: true }); });
test("two people share a live circuit, comments, view permissions and local undo", async ({ browser }) => {
  test.setTimeout(120_000);
  console.log("live browser: starting");
  const aContext = await browser.newContext(), bContext = await browser.newContext();
  const a = await aContext.newPage(), b = await bContext.newPage();
  for (const page of [a, b]) {
    await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
    await page.goto("/#/"); console.log("live browser: home loaded");
    const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
    await (await chooser).setFiles({ name: "shared.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ id: "p", main: "c", name: "Shared lesson", updatedAt: 0, circuits: { c: { id: "c", name: "Main", notes: [], wires: [], parts: [{ id: "a", kind: "and", x: 0, y: 0, rot: 0, props: {} }, { id: "b", kind: "or", x: 12, y: 0, rot: 0, props: {} }] } } })) });
    await page.getByRole("button", { name: "Live room", exact: true }).click(); console.log("live browser: editor ready");
  }
  await a.getByLabel("Your name", { exact: true }).fill("Teacher");
  await a.getByLabel("Server address", { exact: true }).fill(address);
  await a.getByLabel("WebSocket address", { exact: true }).fill(socket);
  await a.getByRole("button", { name: "Start a live room", exact: true }).click(); console.log("live browser: connecting owner");
  await expect(a.getByRole("status").filter({ hasText: "connected · Can edit" })).toBeVisible();
  await a.getByRole("button", { name: "Create view link", exact: true }).click();
  const link = await a.getByLabel(/^Invite link/).inputValue();
  const token = new URLSearchParams(new URL(link).hash.slice(1)).get("liveInvite")!;
  await b.getByLabel("Your name", { exact: true }).fill("Student");
  await b.getByLabel("Server address", { exact: true }).fill(address);
  await b.getByLabel("WebSocket address", { exact: true }).fill(socket);
  await b.getByLabel("Invite token (optional)", { exact: true }).fill(token);
  await b.getByRole("button", { name: "Join room", exact: true }).click();
  await expect(b.getByRole("status").filter({ hasText: "connected · View only" })).toBeVisible();
  await a.locator('.canvas [data-part="a"]').click();
  await a.getByRole("button", { name: "Live room", exact: true }).click();
  await a.getByLabel("Comment on selected part", { exact: true }).fill("Check the carry output");
  await a.getByRole("button", { name: "Pin comment", exact: true }).click();
  await expect(b.getByText("Check the carry output", { exact: true })).toBeVisible();
  await expect(b.getByRole("button", { name: "Pin comment", exact: true })).toHaveCount(0);
  const before = await b.locator('.canvas [data-part="a"]').getAttribute("transform");
  await b.locator('.canvas [data-part="a"]').click(); await b.keyboard.press("r");
  await expect(b.locator('.canvas [data-part="a"]')).toHaveAttribute("transform", before!);
  await a.locator('.canvas [data-part="a"]').click(); await a.keyboard.press("r");
  await expect(b.locator('.canvas [data-part="a"]')).not.toHaveAttribute("transform", before!);
  await a.keyboard.press("ControlOrMeta+z");
  await expect(b.locator('.canvas [data-part="a"]')).toHaveAttribute("transform", before!);
  await expect(a.getByText("Student", { exact: true })).toBeVisible();
  await b.getByRole("button", { name: "Live room", exact: true }).click();
  await b.getByRole("button", { name: "Follow", exact: true }).click();
  await expect(b.getByRole("button", { name: "Stop following", exact: true })).toBeVisible();
  await aContext.close(); await bContext.close();
});
