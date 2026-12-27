import { expect, test, type Locator, type Page } from "@playwright/test";

async function center(locator: Locator) {
  await expect(locator).toBeVisible();
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  return { x: bounds!.x + bounds!.width / 2, y: bounds!.y + bounds!.height / 2 };
}

async function connect(page: Page, source: string, target: string, touch: boolean) {
  const from = await center(page.locator(source));
  const to = await center(page.locator(target));
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...from, id: 1 }],
    });
    for (let step = 1; step <= 12; step++) {
      const progress = step / 12;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress, id: 1 },
        ],
      });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
}

test("repair the console, build its power circuit and exercise the saved chip after reload", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const press = async (locator: Locator) =>
    info.project.use.hasTouch ? locator.tap() : locator.click();
  const bench = page.locator("[data-result] code");
  const lcd = page.locator("[data-lcd]");
  const power = page.locator("[data-handheld-power]");
  await page.goto("/#/machine");
  await expect(page.locator("[data-equation]")).toHaveText("1+1=3");
  await press(button("Start repair"));
  await expect(page).toHaveURL(/#\/machine\/repair$/);
  await press(button("XOR"));
  await expect(page.locator("[data-repair]")).toHaveAttribute("data-solved", "true");
  await press(page.locator("[data-repair] footer").getByRole("button", { name: "My console" }));
  await expect(page).toHaveURL(/#\/machine$/);
  await expect(page.locator("[data-equation]")).toHaveText("1+1=2");
  await expect(page.getByRole("heading", { name: "Make the light turn on" })).toBeVisible();
  await press(button("Open circuit"));
  await expect(page).toHaveURL(/#\/machine\/wire$/);
  await connect(
    page,
    '.pin-hit[data-part-of="io_A"][data-pin="o"]',
    '.pin-hit[data-part-of="io_Y"][data-pin="i"]',
    !!info.project.use.hasTouch,
  );
  await expect(page.locator('[data-wire-guide="flip"]')).toBeVisible();
  await press(page.locator('.canvas [data-part="io_A"] .interactive'));
  const result = page.getByRole("region", { name: /Make the light turn on/ }).getByRole("status");
  await expect(result).toContainText("Solved");
  await press(result.getByRole("button", { name: "My console" }));
  await expect(page).toHaveURL(/#\/machine$/);
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "2");
  await press(button("Test bench"));
  await expect(page).toHaveURL(/#\/machine\/test$/);
  const selector = page.getByRole("combobox", { name: "Choose a circuit" });
  await expect(selector).toHaveValue("wire");
  await expect(bench).toHaveText(["A=0", "Y=0", "Y=0"]);
  await press(page.locator('[data-handheld-key="right"]'));
  await expect(bench).toHaveText(["A=1", "Y=1", "Y=1"]);
  await expect(lcd).toContainText("Y=1");
  await press(power);
  await expect(power).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(selector).toHaveValue("wire");
  await expect(power).toHaveAttribute("aria-pressed", "false");
  await expect(lcd).toContainText("Press power");
  await press(power);
  await expect(bench).toHaveText(["A=0", "Y=0", "Y=0"]);
  await expect(lcd).toContainText("Y=0");
  await press(button("Next"));
  await expect(lcd).toContainText("Y=1");
  await press(button("Learn"));
  await expect(page).toHaveURL(/#\/path\/not$/);
  await page.goto("/#/machine");
  await expect(page.locator("[data-equation]")).toHaveText("1+1=2");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "2");
  expect(errors).toEqual([]);
});
