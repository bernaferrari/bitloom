import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServerRuntime } from "../../collab-server/src/runtime";
import type { CollaborationServerEnvironment } from "../../collab-server/src/config";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

const ORIGIN = "http://127.0.0.1:4173";
let dataDirectory = "";
let runtime: Awaited<ReturnType<typeof createServerRuntime>>;
let serverUrl = "";
let serverNow = Date.now();

test.beforeAll(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), "signal-foundry-studio-collab-"));
  const config: CollaborationServerEnvironment = {
    port: 0,
    secret: "e2e-room-secret-with-at-least-thirty-two-characters",
    identitySecret: "e2e-identity-secret-with-at-least-thirty-two-characters",
    dataDirectory,
    allowedOrigins: [ORIGIN],
    allowGuestIdentity: true,
    bootstrapRoomId: null,
    bootstrapOwnerUserId: null,
  };
  runtime = await createServerRuntime(config, { now: () => serverNow });
  await runtime.server.listen();
  serverUrl = `http://127.0.0.1:${runtime.server.address.port}`;
});

test.afterAll(async () => {
  await runtime.server.destroy();
  await rm(dataDirectory, { recursive: true, force: true });
});

async function injectIdentity(page: Page, credential: string, displayName: string) {
  await page.addInitScript(({ credential: token, displayName: name }) => {
    (window as unknown as {
      signalFoundryCollaborationIdentity: { credential: string; displayName: string };
    }).signalFoundryCollaborationIdentity = { credential: token, displayName: name };
  }, { credential, displayName });
}

async function openCollaborationPanel(page: Page) {
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-collaboration-panel]")).toBeVisible();
}

async function fillServer(page: Page) {
  await page.getByLabel("Server", { exact: true }).fill(serverUrl);
}

async function joinWithInvite(page: Page, invite: string, initialize = true) {
  if (initialize) await openBlankProject(page);
  await openCollaborationPanel(page);
  await fillServer(page);
  await page.getByLabel("Invite token", { exact: true }).fill(invite);
  await page.locator("[data-collaboration-join]").click();
  await expect(page.locator("[data-collaboration-state=connected]")).toBeVisible();
}

async function createIdentityContext(
  browser: Browser,
  userId: string,
  displayName: string,
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ baseURL: ORIGIN });
  const page = await context.newPage();
  await injectIdentity(page, runtime.identities.issue(userId, displayName, 60 * 60 * 1_000), displayName);
  return { context, page };
}

test("renews authorization, converges offline edits, and enforces room lifecycle", async ({ browser, page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "collaboration semantics are viewport independent");
  await injectIdentity(page, runtime.identities.issue("owner", "Owner", 60 * 60 * 1_000), "Owner");
  const { studio: ownerStudio } = await openBlankProject(page);
  await placePartAtWorld(page, "C-INPUT", 120, 120);
  await openCollaborationPanel(page);
  await fillServer(page);
  await page.locator("[data-collaboration-create]").click();
  await expect(page.locator("[data-collaboration-state=connected]")).toBeVisible();
  await expect(page.locator("[data-collaboration-identity-kind]")).toHaveText("Organization");
  const roomId = await page.locator("[data-collaboration-room]").textContent();
  expect(roomId).toBeTruthy();

  await page.locator("[data-collaboration-invite-editor]").click();
  const editorInvite = await page.locator("[data-collaboration-generated-invite]").textContent();
  expect(editorInvite).toBeTruthy();
  const editor = await createIdentityContext(browser, "editor", "Ada Editor");
  try {
    const { studio: editorStudio, canvas: editorCanvas } = await openBlankProject(editor.page);
    await placePartAtWorld(editor.page, "C-AND", 500, 400);
    const unrelatedIds = await editorStudio.getAttribute("data-component-ids");
    await editorCanvas.focus();
    await primaryShortcut(editor.page, "a");
    await joinWithInvite(editor.page, editorInvite!, false);
    await expect(editorStudio).toHaveAttribute("data-component-count", "1");
    await expect(editorStudio).not.toHaveAttribute("data-component-ids", unrelatedIds!);
    await expect(editorStudio).toHaveAttribute("data-selection-count", "0");
    await expect(page.locator("[data-collaboration-peer-list]")).toContainText("Ada Editor");
    const peerDot = page.locator("[data-collaboration-peer-list] span[aria-hidden=true]").first();
    await expect(peerDot).toHaveCSS("background-color", /rgb\(/);

    await placePartAtWorld(editor.page, "C-NOT", 240, 120);
    await expect(ownerStudio).toHaveAttribute("data-component-count", "2");

    await editor.page.locator("[data-collaboration-work-offline]").click();
    await expect(editor.page.locator("[data-collaboration-state=reconnecting]")).toBeVisible();
    await placePartAtWorld(editor.page, "C-OUTPUT", 360, 120);
    await expect(editorStudio).toHaveAttribute("data-component-count", "3");
    await expect(ownerStudio).toHaveAttribute("data-component-count", "2");
    await editor.page.locator("[data-collaboration-reconnect]").click();
    await expect(editor.page.locator("[data-collaboration-state=connected]")).toBeVisible();
    await expect(ownerStudio).toHaveAttribute("data-component-count", "3");

    // Expire the current room credential and demote the member. Reconnect must obtain a fresh
    // session and update both the visible role and local mutation policy.
    serverNow += 16 * 60 * 1_000;
    await runtime.memberships.setMembership(roomId!, "editor", "viewer");
    await editor.page.locator("[data-collaboration-work-offline]").click();
    await editor.page.locator("[data-collaboration-reconnect]").click();
    await expect(editor.page.locator("[data-collaboration-state=connected]")).toBeVisible();
    await expect(editor.page.locator("[data-collaboration-role]")).toHaveText("Viewer");
    await expect(editor.page.locator("[data-workspace-readonly]")).toBeVisible();
    await editor.page.evaluate(() => window.dispatchEvent(new CustomEvent("circuit-studio:place-component", {
      detail: { typeId: "C-AND", position: { x: 480, y: 120 } },
    })));
    await expect(editorStudio).toHaveAttribute("data-component-count", "3");

    await editor.page.locator("[data-collaboration-leave]").click();
    await expect(editor.page.locator("[data-collaboration-state=local]")).toBeVisible();
    await expect.poll(async () => (await runtime.memberships.getMembership(roomId!, "editor"))?.revokedAt)
      .not.toBeNull();
    await expect(page.locator("[data-collaboration-peer-list]")).not.toContainText("Ada Editor");
  } finally {
    await editor.context.close();
  }

  // A revoked invitation cannot establish a room session.
  await page.locator("[data-collaboration-invite-viewer]").click();
  const revokedInvite = await page.locator("[data-collaboration-generated-invite]").textContent();
  await page.locator("[data-collaboration-revoke-invite]").click();
  const rejected = await createIdentityContext(browser, "rejected", "Rejected Guest");
  try {
    await openBlankProject(rejected.page);
    await openCollaborationPanel(rejected.page);
    await fillServer(rejected.page);
    await rejected.page.getByLabel("Invite token", { exact: true }).fill(revokedInvite!);
    await rejected.page.locator("[data-collaboration-join]").click();
    await expect(rejected.page.locator("[data-collaboration-error]")).toBeVisible();
  } finally {
    await rejected.context.close();
  }

  // The only owner cannot leave and lose the durable room.
  await page.locator("[data-collaboration-leave]").click();
  await expect(page.locator("[data-collaboration-error]")).toBeVisible();
  await expect(page.locator("[data-collaboration-room]")).toHaveText(roomId!);
});

test("guest collaboration panel is accessible and contained at every viewport", async ({ page }, testInfo) => {
  await openBlankProject(page);
  await openCollaborationPanel(page);
  await fillServer(page);
  await page.getByLabel("Display name", { exact: true }).fill("Guest Designer");
  if (testInfo.project.name === "chromium-1440x900") {
    await page.locator("[data-collaboration-create]").click();
    await expect(page.locator("[data-collaboration-state=connected]")).toBeVisible();
    await expect(page.locator("[data-collaboration-identity-kind]")).toHaveText("Guest");
  }
  expect((await new AxeBuilder({ page }).include("[data-collaboration-panel]").analyze()).violations).toEqual([]);
  const panel = await page.locator("[data-collaboration-panel]").boundingBox();
  const viewport = page.viewportSize();
  expect(panel).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(panel!.x).toBeGreaterThanOrEqual(0);
  expect(panel!.y).toBeGreaterThanOrEqual(0);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(viewport!.width);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(viewport!.height);
  await page.locator("[data-collaboration-panel]").screenshot({
    path: testInfo.outputPath(`collaboration-panel-${testInfo.project.name}.png`),
  });
});
