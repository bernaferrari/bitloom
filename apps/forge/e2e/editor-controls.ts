import { expect, type Locator, type Page } from "@playwright/test";
import "../src/i18n-fr";
import "../src/i18n-hi";
import "../src/i18n-zh-TW";
import "../src/i18n-zh-CN";

async function activate(target: Locator, touch = false) {
  await expect(target).toBeEnabled();
  if (touch) await target.tap();
  else { await target.focus(); await target.press("Enter"); }
}

/** Use the public View disclosure; Workshop retains its direct view choices. */
export async function selectView(page: Page, name: string, touch = false) {
  await expect(page.locator(".editor")).toBeVisible();
  const trigger = page.locator(".cs-view-trigger");
  if (await trigger.isVisible() && await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
  const choice = page.getByRole("button", { name, exact: true });
  if (!await choice.isVisible()) {
    const legacy = page.getByRole("button", { name: "View", exact: true });
    await activate(await legacy.isVisible() ? legacy : page.getByRole("button", { name: "More", exact: true }), touch);
  }
  await activate(choice, touch);
}

/** Parts is a catalog, separate from the contextual component Inspector. */
export async function setPartsOpen(page: Page, open: boolean, touch = false) {
  const view = page.locator(".cs-view-trigger");
  if (await view.getAttribute("aria-expanded") !== "true") await activate(view, touch);
  const parts = page.locator(".cs-pro-panels-toggle");
  if ((await parts.getAttribute("aria-expanded") === "true") !== open) await activate(parts, touch);
  else await activate(view, touch);
}

export async function openAnalyze(page: Page, touch = false) {
  const trigger = page.locator(".cs-analyze-trigger, .cs-learning-tools");
  if (await trigger.count()) {
    if (await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
    await expect(page.locator(".cs-chrome-panel")).toBeVisible();
  } else {
    const more = page.getByRole("button", { name: "More", exact: true });
    if (await more.getAttribute("aria-expanded") !== "true") await activate(more, touch);
    await expect(page.getByRole("dialog", { name: "More", exact: true })).toBeVisible();
  }
}

export async function openCircuitNavigator(page: Page, touch = false) {
  const action = page.getByRole("button", { name: "Circuit navigator", exact: true });
  if (!await action.isVisible()) await openAnalyze(page, touch);
  await activate(action, touch);
  await expect(page.getByRole("dialog", { name: "Circuit navigator", exact: true })).toBeVisible();
}

export async function cameraAction(page: Page, name: string, touch = false) {
  const camera = page.getByRole("group", { name: "Camera", exact: true });
  const action = camera.getByRole("button", { name, exact: true });
  if (!await action.isVisible()) await activate(camera.locator(".cs-camera-trigger"), touch);
  await activate(action, touch);
}

export async function openCamera(page: Page, touch = false) {
  const trigger = page.locator(".cs-camera-trigger");
  if (await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
}
