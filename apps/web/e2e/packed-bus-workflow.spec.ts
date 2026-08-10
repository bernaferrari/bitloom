import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { connectPins, openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

type Observed = { id: string; typeId: string; value: string };

async function observed(page: import("@playwright/test").Page): Promise<Observed[]> {
  return JSON.parse(await page.locator("[data-observed-values]").getAttribute("data-observed-values") ?? "[]") as Observed[];
}

test("builds, simulates, edits, undoes, and reloads an exact-width packed bus", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "packed behavior is viewport independent");
  const { studio } = await openBlankProject(page);

  await placePartAtWorld(page, "C-BUS8-OUTPUT", 660, 300);
  await placePartAtWorld(page, "C-BUS8-NOT", 460, 300);
  await placePartAtWorld(page, "C-BUS8-INPUT", 260, 300);
  const parts = await observed(page);
  const input = parts.findIndex(({ typeId }) => typeId === "C-BUS8-INPUT");
  const inverter = parts.findIndex(({ typeId }) => typeId === "C-BUS8-NOT");
  const output = parts.findIndex(({ typeId }) => typeId === "C-BUS8-OUTPUT");
  expect([input, inverter, output].every((index) => index >= 0)).toBe(true);

  await connectPins(page, { componentIndex: input, pinId: "y" }, { componentIndex: inverter, pinId: "a" });
  await connectPins(page, { componentIndex: inverter, pinId: "y" }, { componentIndex: output, pinId: "a" });
  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-simulation-backend", "wasm");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-OUTPUT")?.value)
    .toBe("11111111");

  await page.evaluate(() => window.dispatchEvent(new CustomEvent("cs:export-vhdl")));
  const packedVhdl = page.locator("[data-vhdl-output]");
  await expect(packedVhdl).toContainText("flat-packed-netlist-v2");
  await expect(packedVhdl).toContainText("std_logic_vector(7 downto 0)");
  await expect(packedVhdl).toContainText(/not net_/);
  await page.locator("[data-vhdl-dialog]").getByRole("button", { name: "Close" }).click();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("cs:export-verilog")));
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("flat-packed-netlist-v2");
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("input wire [7:0] port_input");

  const inputId = (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")!.id;
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${inputId}"]`).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const packedValue = page.getByLabel("Packed value");
  await packedValue.fill("0xA5");
  await packedValue.press("Enter");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")?.value)
    .toBe("10100101");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-OUTPUT")?.value)
    .toBe("01011010");

  await page.evaluate(() => window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")));
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")?.value)
    .toBe("10100110");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-OUTPUT")?.value)
    .toBe("01011001");
  const accessibility = await new AxeBuilder({ page }).include(".cs-studio").analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await page.evaluate(() => (window as unknown as { __csFit?: (padding?: number) => void }).__csFit?.(96));
  await expect.poll(() => page.getByTitle(/Reset zoom/).textContent()).not.toBe("400%");
  await expect(page.locator("[data-board-surface]")).toHaveScreenshot("packed-bus-workflow.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.01,
  });

  await studio.focus();
  await expect(studio).toBeFocused();
  await primaryShortcut(page, "z");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")?.value)
    .toBe("10100101");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await primaryShortcut(page, "Shift+z");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")?.value)
    .toBe("10100110");

  const revision = await studio.getAttribute("data-document-revision");
  expect(revision).not.toBeNull();
  await expect(studio).toHaveAttribute("data-persisted-revision", revision!);
  await page.reload();
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await page.locator("[data-dock-run]").click();
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-INPUT")?.value)
    .toBe("10100110");
  await expect.poll(async () => (await observed(page)).find(({ typeId }) => typeId === "C-BUS8-OUTPUT")?.value)
    .toBe("01011001");
});
