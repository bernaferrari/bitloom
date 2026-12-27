import { expect, test } from "@playwright/test";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp, type App } from "../../forge-server/src/app";
import { configFromEnv } from "../../forge-server/src/config";
import { grade } from "../src/classroom/gradeCore";
import { replayGrade } from "../../forge-grader/src/replay";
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
test("teacher assignment, student submission and verified teacher CSV use the real server", async ({ page, browser }, testInfo) => {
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
  const replayDownload = page.waitForEvent("download");
  await row.getByRole("button", { name: "Download replay" }).click();
  const replay = await replayDownload;
  expect(replay.suggestedFilename()).toMatch(/\.replay\.json$/);
  const archive = JSON.parse(await readFile(await replay.path(), "utf8"));
  expect(replayGrade(archive)).toMatchObject({ matches: true, observed: { score: 2, maxScore: 2 } });
  await testInfo.attach("forge-classroom-verified-results", {
    body: await page.getByRole("region", { name: "Classroom", exact: true }).screenshot(),
    contentType: "image/png",
  });
  await studentContext.close();
});

/** Seed a marked assignment so the role changes below exercise actual private server data. */
async function markedAssignment(showResults = true, privateTests = false) {
  const post = async (path: string, body: unknown, owner?: string) => {
    const response = await fetch(api + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(owner && { "X-Forge-Owner": owner }) },
      body: JSON.stringify(body),
    });
    expect(response.ok).toBe(true);
    return response.json();
  };
  const { class: first, ownerToken } = await post("/api/classes", { name: "Section A" });
  const { class: second } = await post("/api/classes", { name: "Section B" }, ownerToken);
  const { main } = fixture.circuits;
  const { code } = await post(`/api/classes/${first.id}/assignments`, {
    title: "Inverter",
    showResults, privateTests,
    starter: { root: main.id, circuits: { main: { ...main, parts: main.parts.filter(p => p.locked), wires: [] } } },
    locked: ["a", "y"],
    spec: {
      v: 1,
      inputs: [{ label: "A", bits: 1 }],
      outputs: [{ label: "Y", bits: 1 }],
      tests: [{ set: { A: 0 }, expect: { Y: 1 } }, { set: { A: 1 }, expect: { Y: 0 } }],
    },
  }, ownerToken);
  const device = crypto.randomUUID();
  await post(`/api/assignments/${code}/submit`, {
    device,
    name: "Ada",
    project: { root: main.id, circuits: fixture.circuits },
  });
  return { first, second, ownerToken, code, device };
}

test("the student submission target follows the loaded code and clears on edits and class joins", async ({ page }) => {
  const { code, first, device } = await markedAssignment();
  await page.addInitScript(({ api, device }) => {
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem("forge:api", api);
    localStorage.setItem("forge:device", device);
  }, { api, device });
  await page.goto(`/?assignment=${code}#/teach`);
  const panel = page.getByRole("region", { name: "Classroom" });
  const input = panel.getByLabel("Assignment or class code");
  const load = panel.getByRole("button", { name: "Load assignment / join class" });
  const submit = panel.getByRole("button", { name: "Submit current board" });
  await panel.getByLabel("Your display name").fill("Ada");
  await load.click();
  await expect(submit).toBeEnabled();
  await input.fill("INVALID");
  await expect(submit).toHaveCount(0);
  await input.fill(first.joinCode);
  await load.click();
  await expect(panel.getByRole("status")).toContainText("Section A");
  await expect(submit).toHaveCount(0);
  await panel.getByRole("button", { name: "Inverter" }).click();
  await expect(submit).toBeEnabled();
  await expect(input).toHaveValue(code);
  await expect(panel.getByRole("status")).toContainText("Server checked: 2/2");
  await panel.getByRole("button", { name: "Open starter as new board" }).click();
  await expect(page.locator(".canvas .kind-led")).toBeVisible();
  await expect(page.locator(".canvas .kind-not")).toHaveCount(0);
  await page.goBack();
  await expect(input).toHaveValue(code);
  await load.click();
  await panel.getByRole("button", { name: "Check current board" }).click();
  await expect(panel.getByRole("status")).toContainText("A=0 → Y should be 1, got unknown");
  await panel.getByRole("button", { name: "Open latest submission" }).click();
  await expect(page.locator(".canvas .kind-not")).toBeVisible();
});

test("switching teacher classes clears the previous roster and CSV", async ({ page }) => {
  const { first, second, ownerToken } = await markedAssignment();
  await page.addInitScript(({ api, ownerToken }) => {
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem("forge:api", api);
    localStorage.setItem("forge:classroom-owner", ownerToken);
  }, { api, ownerToken });
  await page.goto("/#/teach");
  const panel = page.getByRole("region", { name: "Classroom" });
  await panel.getByRole("button", { name: "Refresh my classes" }).click();
  const classes = panel.getByRole("combobox", { name: "Class", exact: true });
  await classes.selectOption(first.id);
  await panel.getByRole("button", { name: "View results" }).click();
  const row = panel.getByRole("row").filter({ hasText: "Ada" });
  await expect(row).toContainText("2/2");
  await classes.selectOption(second.id);
  await expect(panel.getByRole("heading", { name: "Section B" })).toBeVisible();
  await expect(row).toHaveCount(0);
  await expect(panel.getByRole("button", { name: "Download CSV" })).toHaveCount(0);
});

test("a teacher can restore a backed up key on a fresh browser without losing it on a failed restore", async ({ page }) => {
  const { ownerToken, first } = await markedAssignment();
  await page.addInitScript(base => {
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem("forge:api", base);
  }, api);
  await page.goto("/#/teach");
  const panel = page.getByRole("region", { name: "Classroom" });
  await panel.getByText("Teacher key backup", { exact: true }).click();
  const key = panel.getByLabel("Backup key", { exact: true });
  const restore = panel.getByRole("button", { name: "Restore classes" });
  await key.fill(ownerToken);
  await restore.click();
  await panel.getByRole("combobox", { name: "Class", exact: true }).selectOption(first.id);
  await expect(panel.getByRole("heading", { name: "Section A" })).toBeVisible();
  await key.fill("A".repeat(32));
  await restore.click();
  await expect(panel.getByRole("status")).toContainText("No classes found");
  const active = panel.getByLabel("Teacher key", { exact: true });
  await expect(active).toHaveAttribute("type", "password");
  await panel.getByLabel("Show key to copy").check();
  await expect(active).toHaveAttribute("type", "text");
  await expect(active).toHaveValue(ownerToken);
  await panel.getByText("Teacher key backup", { exact: true }).click();
  await expect(active).toHaveAttribute("type", "password");
  await page.reload();
  await expect(panel.getByRole("button", { name: "Refresh my classes" })).toBeVisible();
});

test("a teacher can release a withheld submission score without a due date", async ({ page }) => {
  const { first, ownerToken, code, device } = await markedAssignment(false);
  await page.addInitScript(({ api, ownerToken, device }) => {
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem("forge:api", api);
    localStorage.setItem("forge:classroom-owner", ownerToken);
    localStorage.setItem("forge:device", device);
  }, { api, ownerToken, device });
  await page.goto(`/?assignment=${code}#/teach`);
  const panel = page.getByRole("region", { name: "Classroom" });
  const load = panel.getByRole("button", { name: "Load assignment / join class" });
  const status = panel.getByRole("status");
  await load.click();
  await expect(status).toContainText("Your teacher will release results later.");
  await expect(status).not.toContainText("2/2");
  await panel.getByRole("button", { name: "Teach a class" }).click();
  await panel.getByRole("button", { name: "Refresh my classes" }).click();
  await panel.getByRole("combobox", { name: "Class", exact: true }).selectOption(first.id);
  await panel.getByRole("button", { name: "View results" }).click();
  await panel.getByRole("button", { name: "Release scores" }).click();
  await expect(status).toContainText("Scores released");
  await panel.getByRole("button", { name: "Join an assignment" }).click();
  await load.click();
  await expect(status).toContainText("Server checked: 2/2");
});

test("a French student sees a private grade without local tests and a teacher can replace a key", async ({ page }) => {
  const { code, ownerToken, device } = await markedAssignment(true, true);
  await page.addInitScript(({ api, ownerToken, device }) => {
    localStorage.setItem("forge:locale", "fr");
    localStorage.setItem("forge:api", api);
    localStorage.setItem("forge:device", device);
    localStorage.setItem("forge:classroom-owner", ownerToken);
  }, { api, ownerToken, device });
  await page.goto(`/?assignment=${code}#/teach`);
  const panel = page.getByRole("region", { name: "Classe", exact: true });
  await panel.getByRole("button", { name: "Ouvrir le devoir ou rejoindre la classe" }).click();
  await expect(panel.getByRole("status")).toContainText("Vérifié par le serveur: 2/2");
  await expect(panel.getByText("Ces tests sont privés.", { exact: false })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Vérifier la carte actuelle" })).toHaveCount(0);
  await panel.getByRole("button", { name: "Enseigner" }).click();
  await panel.getByText("Sauvegarde de la clé enseignant", { exact: true }).click();
  const replace = panel.getByRole("button", { name: "Remplacer la clé enseignant" });
  await expect(replace).toBeDisabled();
  await panel.getByLabel("Révoquer ma clé", { exact: false }).check();
  await replace.click();
  await expect(panel.getByRole("status")).toContainText("Clé remplacée");
  expect((await fetch(api + "/api/classes", { headers: { "X-Forge-Owner": ownerToken } })).status).toBe(401);
  await panel.getByRole("button", { name: "Actualiser mes classes" }).click();
  await expect(panel.getByRole("combobox", { name: "Classe", exact: true })).toBeVisible();
});
