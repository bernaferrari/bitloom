import { expect, type Page } from "@playwright/test";

/** Open the actual project disclosure before interacting with its secondary controls. */
export async function openProjectOptions(page: Page) {
  const trigger = page.locator(".cs-project-options-trigger");
  if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click();
  await expect(page.locator(".cs-project-options-panel")).toBeVisible();
}

export async function closeProjectOptions(page: Page) {
  const trigger = page.locator(".cs-project-options-trigger");
  if ((await trigger.getAttribute("aria-expanded")) === "true") await trigger.click();
  await expect(page.locator(".cs-project-options-panel")).toHaveCount(0);
}
