import { expect, test } from "@playwright/test";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

for (const mode of ["2.5d", "3d"] as const) {
  test(`${mode} pin hover reveals the measured signal without editing or selecting`, async ({
    page,
  }, testInfo) => {
    const noErrors = await captureBrowserErrors(page);
    const { studio } = await openBlankProject(page);
    await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
    await expect(studio).toHaveAttribute("data-component-count", "3");
    await page.locator(`[data-view-mode="${mode}"]`).click();
    const workspace = page.locator("[data-spatial-workspace]");
    const canvas = workspace.locator("canvas");
    await expect(workspace).toHaveAttribute("data-spatial-mode", mode);
    const observed = JSON.parse((await studio.getAttribute("data-observed-values"))!) as {
      id: string;
      typeId: string;
      value: string;
    }[];
    const input = observed.find((part) => part.typeId === "C-INPUT")!;
    expect(input.value).toBe("0");
    const revision = (await studio.getAttribute("data-document-revision"))!;
    const undo = (await studio.getAttribute("data-undo-depth"))!;
    const selection = (await studio.getAttribute("data-selection-count"))!;
    const camera = (await workspace.getAttribute("data-spatial-camera"))!;
    const pin = JSON.parse((await canvas.getAttribute("data-spatial-pin-positions"))!).find(
      (entry: { componentId: string; pinId: string }) =>
        entry.componentId === input.id && entry.pinId === "y",
    ) as { x: number; y: number };
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + pin.x, box.y + pin.y);
    const tooltip = workspace.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText("Output · 1-bit · Low (0)");
    await expect(canvas).toHaveCSS("cursor", "crosshair");
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    await expect(studio).toHaveAttribute("data-undo-depth", undo);
    await expect(studio).toHaveAttribute("data-selection-count", selection);
    await expect(studio).toHaveAttribute("data-wire-count", "2");
    await expect(workspace).toHaveAttribute("data-spatial-camera", camera);
    await page.screenshot({ path: testInfo.outputPath(`measured-pin-hover-${mode}.png`) });
    const tooltipBox = (await tooltip.boundingBox())!;
    await page.mouse.move(
      tooltipBox.x + tooltipBox.width / 2,
      tooltipBox.y + tooltipBox.height / 2,
      { steps: 6 },
    );
    await expect(tooltip).toBeVisible();
    await canvas.focus();
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(workspace).toHaveAttribute("data-spatial-mode", mode);
    await expect(workspace).toHaveAttribute("data-spatial-camera", camera);
    await page.mouse.move(box.x + pin.x, box.y + pin.y);
    await expect(tooltip).toContainText("Output · 1-bit · Low (0)");
    await page.keyboard.press("+");
    await expect(tooltip).toBeHidden();
    await expect(workspace).not.toHaveAttribute("data-spatial-camera", camera);
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    const currentCamera = (await workspace.getAttribute("data-spatial-camera"))!;
    await primaryShortcut(page, "k");
    const commands = page.getByRole("dialog", { name: "Command palette" });
    await commands.getByRole("combobox", { name: "Search commands" }).fill("Open debugger");
    await commands.getByRole("option", { name: "Open debugger", exact: true }).click();
    const debuggerPanel = page.getByRole("region", { name: "Signal debugger", exact: true });
    await expect(debuggerPanel).toBeVisible();
    await expect(debuggerPanel.locator("[data-waveform-panel]")).toContainText("Waveform");
    await expect(debuggerPanel.getByRole("button", { name: "A 0", exact: true })).toBeVisible();
    await expect(debuggerPanel.getByRole("button", { name: "Y 1", exact: true })).toBeVisible();
    const breakpoint = debuggerPanel.locator("[data-debug-breakpoint]").first();
    await breakpoint.click();
    await expect(breakpoint).toHaveAttribute("aria-pressed", "true");
    await expect(workspace).toHaveAttribute("data-spatial-mode", mode);
    await expect(workspace).toHaveAttribute("data-spatial-camera", currentCamera);
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    await expect(studio).toHaveAttribute("data-undo-depth", undo);
    await expect(studio).toHaveAttribute("data-selection-count", selection);
    await page.locator('[data-view-mode="2d"]').click();
    await expect(debuggerPanel).toBeVisible();
    await expect(breakpoint).toHaveAttribute("aria-pressed", "true");
    await page.locator(`[data-view-mode="${mode}"]`).click();
    await expect(debuggerPanel).toBeVisible();
    await expect(breakpoint).toHaveAttribute("aria-pressed", "true");
    await debuggerPanel.getByRole("button", { name: "Close", exact: true }).click();
    await expect(debuggerPanel).toBeHidden();
    await expect(workspace).toHaveAttribute("data-spatial-mode", mode);
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    await noErrors();
  });
}
