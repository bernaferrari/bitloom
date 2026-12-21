import { expect, test } from "@playwright/test";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { mkdtemp, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp, type App } from "../../forge-server/src/app";
import { configFromEnv } from "../../forge-server/src/config";
import { grade } from "../src/classroom/gradeCore";
import type { Grader } from "../../forge-server/src/classroom";
let server: Server, app: App, dir: string, api: string;
const fixture = { id: "class-reference", name: "Inverter lesson", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
  { id: "a", kind: "switch", label: "A", x: 0, y: 0, rot: 0, props: {}, locked: true },
  { id: "n", kind: "not", x: 8, y: 0, rot: 0, props: {} },
  { id: "y", kind: "led", label: "Y", x: 16, y: 0, rot: 0, props: {}, locked: true },
], wires: [{ id: "w1", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } }, { id: "w2", from: { part: "n", pin: "o" }, to: { part: "y", pin: "i" } }] } } };
test.beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), "forge-class-native-"));
  app = await createApp(configFromEnv({ FORGE_DATA_DIR: dir, FORGE_CORS_ORIGINS: "*" }), { grader: grade as unknown as Grader });
  server = createServer(app.handler);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterAll(async () => { server?.closeAllConnections(); await new Promise<void>(resolve => server?.close(() => resolve())); await app?.close(); if (dir) await rm(dir, { recursive: true, force: true }); });
test("teacher assignment, student submission and verified teacher CSV use the real server", async ({ page, browser }) => {
  test.setTimeout(90_000);
  await page.addInitScript(base => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:api", base); }, api);
  await page.goto("/#/");
  const choose = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await choose).setFiles({ name: "reference.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator(".canvas .kind-not")).toBeVisible();
  // A fixture establishes the teacher's reference; navigation and all server operations below use UI.
  await page.evaluate(() => { location.hash = "#/teach"; });
  await page.getByLabel("Class name", { exact: true }).fill("Logic 101");
  await page.getByRole("button", { name: "Create class", exact: true }).click();
  await page.getByLabel("Assignment title", { exact: true }).fill("Build an inverter");
  await page.getByLabel("Instructions", { exact: true }).fill("Make Y the opposite of A.");
  await page.getByRole("button", { name: "Create assignment from current board", exact: true }).click();
  const link = page.getByRole("link", { name: "Build an inverter", exact: true });
  await expect(link).toBeVisible(); const href = await link.getAttribute("href");
  const studentContext = await browser.newContext();
  await studentContext.addInitScript(base => { localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:api", base); }, api);
  const student = await studentContext.newPage(); await student.goto(href!);
  await student.getByLabel("Your display name", { exact: true }).fill("Ada");
  await student.getByRole("button", { name: "Load assignment / join class", exact: true }).click();
  await expect(student.getByRole("heading", { name: "Build an inverter", exact: true })).toBeVisible();
  // Upload the student's completed board using the public file picker.
  const studentChoose = student.waitForEvent("filechooser");
  await student.getByRole("button", { name: "Open a Logisim file", exact: true }).click();
  await (await studentChoose).setFiles({ name: "solution.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(student.locator(".canvas .kind-not")).toBeVisible();
  await student.evaluate(() => { location.hash = "#/teach"; });
  await student.getByLabel("Your display name", { exact: true }).fill("Ada");
  await student.getByRole("button", { name: "Load assignment / join class", exact: true }).click();
  await student.getByRole("button", { name: "Submit current board", exact: true }).click();
  await expect(student.getByRole("status")).toContainText("Server checked: 2/2");
  await page.getByRole("button", { name: "View results", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: "Ada" });
  await expect(row).toContainText("2/2"); await expect(row).toContainText("Server checked");
  const csvDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Download CSV", exact: true }).click();
  expect((await csvDownload).suggestedFilename()).toMatch(/\.csv$/);
  await mkdir("../../docs/release-evidence/images", { recursive: true });
  await page.getByRole("region", { name: "Classroom", exact: true }).screenshot({ path: "../../docs/release-evidence/images/forge-classroom-verified-results.png" });
  await studentContext.close();
});
