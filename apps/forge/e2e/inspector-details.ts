import { expect, type Page } from "@playwright/test";

/** Open the actual secondary section before editing settings or following a signal. */
export async function openInspectorDetails(page: Page, section: "settings" | "trace", touch = false) {
  const details = page.locator(section === "settings" ? ".cs-component-settings:visible" : ".cs-inspector-trace:visible");
  await expect(details).toHaveCount(1);
  // Component settings are always expanded in the docked inspector.
  if (await details.evaluate(node => node.tagName === "SECTION")) {
    await expect(details).toBeVisible();
    return;
  }
  if (await details.getAttribute("open") === null) {
    const summary = details.locator(":scope > summary");
    if (touch) await summary.tap(); else await summary.click();
  }
  await expect(details).toHaveAttribute("open", "");
}

export async function closeInspectorPanel(page: Page, touch = false) {
  const close = page.locator('.cs-pro-workspace-panels[data-open="true"]').getByRole("button", { name: "Close panel", exact: true });
  if (touch) await close.tap(); else await close.click();
}

export async function reopenSelectionInspector(page: Page, touch = false) {
  const view = page.locator(".cs-view-trigger");
  if (await view.getAttribute("aria-expanded") !== "true") {
    if (touch) await view.tap(); else await view.click();
  }
  const parts = page.getByRole("button", { name: "Parts", exact: true });
  if (touch) await parts.tap(); else await parts.click();
  const inspect = page.locator(".cs-pro-panel-header").getByRole("tab", { name: "Inspect", exact: true });
  if (touch) await inspect.tap(); else await inspect.click();
}
