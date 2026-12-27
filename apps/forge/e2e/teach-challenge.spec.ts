import { savedProjects } from "./project-records";
import { expect, test } from "@playwright/test";

test("a teacher can preview the exact four-row exercise without handing out the gates", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#/teach");
  const share = page.getByRole("button", { name: "Share half-adder challenge" });
  await share.click();
  const dialog = page.getByRole("dialog", { name: "Share half-adder challenge" });
  const field = dialog.getByRole("textbox", { name: "Link" });
  await expect(field).toHaveValue(/#\/s\//);
  await field.press("Escape");
  await expect(share).toBeFocused();
  await share.press("Enter");
  const preview = dialog.getByRole("link", { name: "Preview as student" });
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute("href", await field.inputValue());
  await preview.click();

  const canvas = page.locator("svg.canvas");
  await expect(canvas.locator("[data-part]")).toHaveCount(4);
  await expect(canvas.locator(".kind-xor, .kind-and")).toHaveCount(0);
  const goal = page.locator(".cs-share-goal");
  await goal.getByRole("button", { name: "Goal table" }).click();
  await expect(goal.locator("tbody tr")).toHaveCount(4);
  await expect(goal.locator("tbody tr").last().locator("td")).toHaveText(["1", "1", "0", "1"]);
  expect(await page.evaluate(() => localStorage.getItem("forge:projects"))).toBeNull();
  expect(await savedProjects(page)).toEqual([]);

  await page.getByRole("button", { name: "Start challenge" }).click();
  await expect(goal.getByRole("status")).toHaveText("0 of 4 right");
  if (!(await goal.locator("table").isVisible())) {
    await goal.getByRole("button", { name: "Goal table" }).click();
  }
  const last = goal.getByRole("button", { name: "Set A=1, B=1" });
  // The table must leave every switch and light accessible at the initial zoom.
  await expect.poll(() => goal.evaluate((card) => {
    const panel = card.getBoundingClientRect();
    return [...document.querySelectorAll("svg.canvas [data-part]")].filter((part) => {
      const box = part.getBoundingClientRect();
      return box.left < panel.right && box.right > panel.left && box.top < panel.bottom && box.bottom > panel.top;
    }).map((part) => part.getAttribute("data-part"));
  })).toEqual([]);
  for (const part of await canvas.locator("[data-part]").all()) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
  for (const toggle of await canvas.locator("[data-switch-state]").all()) {
    await toggle.click({ trial: true });
  }
  await last.press("Enter");
  await expect(last).toHaveAttribute("aria-pressed", "true");
  await expect(canvas.locator('[data-switch-state="on"]')).toHaveCount(2);
  await expect(goal.locator("tbody tr").last()).toContainText("Carry is X, expected 1");
  await page.reload();
  await expect(goal.getByRole("status")).toHaveText("0 of 4 right");
  expect(errors).toEqual([]);
});
