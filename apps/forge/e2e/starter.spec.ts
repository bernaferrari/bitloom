import { expect, test } from "@playwright/test";
import { selectView } from "./editor-controls";

test("the starter link opens a working half adder and keeps the circuit through a 3D round trip", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#/starter");
  await expect(page).toHaveURL(/#\/starter$/);
  const canvas = page.locator("svg.canvas");
  await expect(canvas.locator("[data-part]")).toHaveCount(6);
  await expect(canvas.locator(".kind-xor")).toBeInViewport();
  await expect(canvas.locator(".kind-and")).toBeInViewport();
  const input = (name: string) =>
    canvas.locator(".kind-switch").filter({ hasText: name }).locator("[data-switch-state]");
  const output = (name: string) =>
    canvas.locator(".kind-led").filter({ hasText: name }).locator("[data-light-state]");
  const check = async (a: number, b: number) => {
    await expect(input("A")).toHaveAttribute("data-switch-state", a ? "on" : "off");
    await expect(input("B")).toHaveAttribute("data-switch-state", b ? "on" : "off");
    await expect(output("Sum")).toHaveAttribute("data-light-state", a ^ b ? "high" : "low");
    await expect(output("Carry")).toHaveAttribute("data-light-state", a & b ? "high" : "low");
  };

  await check(1, 0);
  await input("A").click();
  await check(0, 0);
  await input("B").click();
  await check(0, 1);
  await input("A").click();
  await check(1, 1);

  await selectView(page, "3D");
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
  await expect(
    page
      .getByRole("group", { name: "Camera", exact: true })
      .getByRole("button", { name: "Fit circuit", exact: true }),
  ).toBeEnabled({ timeout: 30_000 });
  await expect(canvas).toHaveCount(0, { timeout: 30_000 });
  await selectView(page, "Schematic");
  await expect(canvas).toBeVisible();
  await check(1, 1);
  await input("B").click();
  await check(1, 0);
  expect(errors).toEqual([]);
});

test("the truth table changes the circuit and leads to a playable wiring exercise", async ({
  page,
}) => {
  await page.goto("/#/starter");
  const table = page.locator("[data-live-table]");
  if ((await table.locator("button").first().getAttribute("aria-expanded")) === "false") {
    await table.locator("button").first().click();
  }
  await table.locator("tbody button").last().click();
  await expect(
    page.locator(".kind-led").filter({ hasText: "Carry" }).locator("[data-light-state]"),
  ).toHaveAttribute("data-light-state", "high");
  if (
    (await table.locator("button").first().getAttribute("aria-expanded")) === "true" &&
    (await page.locator(".cs-compact-table").count())
  ) {
    await table.locator("button").first().click();
  }
  await expect(page.getByRole("button", { name: "Try a wiring puzzle" })).toBeHidden();
  await page.locator("[data-processor-menu] summary").click();
  await page.getByRole("button", { name: "Try a wiring puzzle" }).click();
  await expect(page).toHaveURL(/#\/level\/wire$/);
  await expect(page.locator("svg.canvas .kind-switch")).toBeVisible();
});

test("explain Carry from the keyboard, try the closest case and restore", async ({ page }) => {
  await page.goto("/#/starter");
  const table = page.locator("[data-live-table]");
  const toggle = table.locator("button").first();
  if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
  await table.getByRole("button", { name: "Explain Carry" }).press("Enter");
  const trace = page.locator("[data-output-trace]");
  await expect(trace.locator("h4")).toBeFocused();
  await expect(trace).toContainText("1 AND 0 → 0");
  await expect(page.locator("[data-output-path] path")).toHaveCount(3);
  const carry = page.locator(".kind-led").filter({ hasText: "Carry" }).locator("[data-light-state]");
  await trace.getByText("Try B = 1 → Carry = 1").press("Enter");
  await expect(carry).toHaveAttribute("data-light-state", "high");
  await expect(trace.getByText("Restore inputs")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(carry).toHaveAttribute("data-light-state", "low");
});
