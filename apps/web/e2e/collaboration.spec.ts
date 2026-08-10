import { expect, test, type BrowserContext, type Page } from "@playwright/test";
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

test.beforeAll(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), "signal-foundry-studio-collab-"));
  const config: CollaborationServerEnvironment = {
    port: 0,
    secret: "e2e-room-secret-with-at-least-thirty-two-characters",
    identitySecret: "e2e-identity-secret-with-at-least-thirty-two-characters",
    dataDirectory,
    allowedOrigins: [ORIGIN],
    bootstrapRoomId: null,
    bootstrapOwnerUserId: null,
  };
  runtime = await createServerRuntime(config);
  await runtime.server.listen();
  serverUrl = `http://127.0.0.1:${runtime.server.address.port}`;
});

test.afterAll(async () => {
  await runtime.server.destroy();
  await rm(dataDirectory, { recursive: true, force: true });
});

async function openCollaborationPanel(page: Page) {
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-collaboration-panel]")).toBeVisible();
}

async function fillIdentity(page: Page, credential: string) {
  await page.getByLabel("Server", { exact: true }).fill(serverUrl);
  await page.getByLabel("Signed identity credential", { exact: true }).fill(credential);
}

async function joinWithInvite(page: Page, credential: string, invite: string, initialize = true) {
  if (initialize) await openBlankProject(page);
  await openCollaborationPanel(page);
  await fillIdentity(page, credential);
  await page.getByLabel("Invite token", { exact: true }).fill(invite);
  await page.locator("[data-collaboration-join]").click();
  await expect(page.locator("[data-collaboration-state=connected]")).toBeVisible();
}

test("independent Studio contexts converge and preserve offline editor changes", async ({ browser, page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "collaboration semantics are viewport independent");
  const ownerIdentity = runtime.identities.issue("owner", "Owner");
  const editorIdentity = runtime.identities.issue("editor", "Editor");
  const viewerIdentity = runtime.identities.issue("viewer", "Viewer");
  const { studio: ownerStudio } = await openBlankProject(page);
  await placePartAtWorld(page, "C-INPUT", 120, 120);
  await openCollaborationPanel(page);
  await fillIdentity(page, ownerIdentity);
  await page.locator("[data-collaboration-create]").click();
  await expect(page.locator("[data-collaboration-state=connected]")).toBeVisible();
  await expect(page.locator("[data-workspace-collaboration=connected]")).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).include("[data-collaboration-panel]").analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await page.locator("[data-collaboration-invite-editor]").click();
  const invite = await page.locator("[data-collaboration-generated-invite]").textContent();
  expect(invite).toBeTruthy();

  const editorContext: BrowserContext = await browser.newContext({ baseURL: ORIGIN });
  const editorPage = await editorContext.newPage();
  try {
    const { studio: editorStudio, canvas: editorCanvas } = await openBlankProject(editorPage);
    await placePartAtWorld(editorPage, "C-AND", 500, 400);
    const unrelatedIds = await editorStudio.getAttribute("data-component-ids");
    await editorCanvas.focus();
    await primaryShortcut(editorPage, "a");
    await expect(editorStudio).toHaveAttribute("data-selection-count", "1");
    await joinWithInvite(editorPage, editorIdentity, invite!, false);
    await expect(editorStudio).toHaveAttribute("data-component-count", "1");
    await expect(editorStudio).not.toHaveAttribute("data-component-ids", unrelatedIds!);
    await expect(editorStudio).toHaveAttribute("data-selection-count", "0");
    await placePartAtWorld(editorPage, "C-NOT", 240, 120);
    await expect(ownerStudio).toHaveAttribute("data-component-count", "2");

    await editorContext.setOffline(true);
    await expect(editorPage.locator("[data-workspace-collaboration=reconnecting]")).toBeVisible();
    await placePartAtWorld(editorPage, "C-OUTPUT", 360, 120);
    await expect(editorStudio).toHaveAttribute("data-component-count", "3");
    await expect(ownerStudio).toHaveAttribute("data-component-count", "2");
    await editorContext.setOffline(false);
    await expect(editorPage.locator("[data-workspace-collaboration=connected]")).toBeVisible();
    await expect(ownerStudio).toHaveAttribute("data-component-count", "3");

    const generatedInvite = page.locator("[data-collaboration-generated-invite]");
    await page.locator("[data-collaboration-invite-viewer]").click();
    await expect(generatedInvite).not.toHaveText(invite!);
    const viewerInvite = await generatedInvite.textContent();
    expect(viewerInvite).toBeTruthy();
    const viewerContext = await browser.newContext({ baseURL: ORIGIN });
    const viewerPage = await viewerContext.newPage();
    try {
      await joinWithInvite(viewerPage, viewerIdentity, viewerInvite!);
      const viewerStudio = viewerPage.locator("[data-component-count]");
      await expect(viewerStudio).toHaveAttribute("data-component-count", "3");
      await expect(viewerPage.locator("[data-workspace-readonly]")).toBeVisible();
      await viewerPage.evaluate(() => window.dispatchEvent(new CustomEvent("circuit-studio:place-component", {
        detail: { typeId: "C-AND", position: { x: 480, y: 120 } },
      })));
      await expect(viewerStudio).toHaveAttribute("data-component-count", "3");
      await expect(ownerStudio).toHaveAttribute("data-component-count", "3");
      await expect(page.locator("[data-collaboration-presence]")).toHaveText("3");
    } finally {
      await viewerContext.close();
    }
  } finally {
    await editorContext.close();
  }
});
