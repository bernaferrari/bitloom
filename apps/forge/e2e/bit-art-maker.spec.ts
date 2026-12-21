import { test, expect, type Page } from "@playwright/test";

async function openMaker(page: Page) {
  await page.goto("/#/machine/art");
  await page.locator("[data-make-art]").click();
  await expect(page.locator("[data-maker]")).toBeVisible();
}

async function solve(page: Page, depth: number) {
  const studio = page.locator("[data-art-studio]");
  for (let i = 0; i < depth; i++) {
    await expect(studio).toHaveAttribute("data-won", "false");
    const hint = studio.locator("[data-art-actions] button").last();
    await hint.click();
    await expect(hint).toContainText("→");
    const name = (await hint.innerText()).split("→")[1]!.trim();
    await studio.locator("[data-art-ops]").getByText(name, { exact: true }).click();
  }
  await expect(studio).toHaveAttribute("data-won", "true");
}

test("draw one continuous stroke, mirror edits and restore the draft after a reload", async ({
  page,
  hasTouch,
}) => {
  await openMaker(page);
  const maker = page.locator("[data-maker]");
  const ink = maker.locator("[data-ink]");
  const lit = ink.locator("[aria-pressed=true]");
  await maker.getByRole("button", { name: "Clear" }).click();
  await expect(lit).toHaveCount(0);
  await expect(maker.locator("[data-go]")).toBeDisabled();
  const box = (await ink.boundingBox())!;
  const start = { x: box.x + box.width / 16, y: box.y + box.height / 16 };
  const end = { x: box.x + (box.width * 15) / 16, y: start.y };
  if (hasTouch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [end] });
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y);
    await page.mouse.up();
  }
  await expect(lit).toHaveCount(8);
  await maker.getByRole("button", { name: "Undo" }).click();
  await expect(lit).toHaveCount(0);
  await maker.getByRole("button", { name: "Redo" }).click();
  await expect(lit).toHaveCount(8);
  await maker.getByRole("button", { name: "Mirror" }).click();
  const a1 = ink.getByRole("button", { name: "A1" });
  await a1.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(lit).toHaveCount(10);
  await expect(ink.getByRole("button", { name: "H2" })).toHaveAttribute("aria-pressed", "true");
  await maker.locator("[data-depth] button").last().click();
  const code = await maker.locator("[data-share-art] input").inputValue();
  await maker.getByRole("button", { name: "Shuffle" }).click();
  await expect(maker.locator("[data-share-art] input")).not.toHaveValue(code);
  await maker.getByRole("button", { name: "Undo" }).click();
  await page.reload();
  await page.locator("[data-make-art]").click();
  await expect(maker.locator("[data-share-art] input")).toHaveValue(code);
  await expect(lit).toHaveCount(10);
});

test("send a code to a fresh browser, finish the puzzle, replay and keep campaign progress", async ({
  page,
  browser,
  baseURL,
}) => {
  await openMaker(page);
  const maker = page.locator("[data-maker]");
  await maker.locator("[data-depth] button").last().click();
  await maker.getByRole("button", { name: "A1", exact: true }).click();
  await page.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  await maker.getByRole("button", { name: "Copy code" }).click();
  await expect(maker.getByText("Copied", { exact: true })).toBeVisible();
  const code = await maker.locator("[data-share-art] input").inputValue();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  const original = await maker
    .locator("[data-pieces] svg")
    .evaluateAll((svgs) =>
      svgs.map((svg) => [...svg.querySelectorAll("rect")].map((cell) => cell.getAttribute("fill"))),
    );
  const friend = await browser.newPage({ baseURL });
  try {
    await friend.goto("/#/machine/art");
    await friend.locator("[data-art-ops] button").first().click();
    await friend.locator("[data-go]").click();
    await friend.getByRole("button", { name: "Enter code" }).click();
    const input = friend.locator("[data-enter-art] input");
    await input.fill("BA1-BROKEN");
    await input.press("Enter");
    await expect(friend.getByRole("alert")).toBeVisible();
    await input.fill(code.toLowerCase());
    await input.press("Enter");
    await expect(friend.locator("[data-sockets] button")).toHaveCount(4);
    const layers = await friend
      .locator("[data-picture=a] svg,[data-picture=b] svg")
      .evaluateAll((svgs) =>
        svgs.map((svg) =>
          [...svg.querySelectorAll("rect")].map((cell) => cell.getAttribute("fill")),
        ),
      );
    expect(layers).toEqual(original.slice(0, 2));
    await friend.getByText("Find a mismatch").click();
    await expect(friend.locator("[data-step-equation]").filter({ hasText: "=" })).toHaveCount(4);
    await solve(friend, 4);
    await friend.reload();
    await expect(friend.locator("[data-match]")).toContainText("64/64");
    await friend.getByRole("button", { name: "Replay" }).click();
    await expect(friend.locator("[data-art-studio]")).toHaveAttribute("data-won", "false");
    await friend.getByRole("button", { name: "12 pictures" }).click();
    await expect(friend.locator("[data-art-top] small")).toContainText("2 / 12");
    await expect(friend.locator("[data-art-gallery] svg")).toHaveCount(1);
    await friend.locator("[data-make-art]").click();
    await friend.locator("[data-art-recent] button").first().click();
    await expect(friend.locator("[data-share-art] input")).toHaveValue(code);
  } finally {
    await friend.close();
  }
});

test("inspect a pixel inside the circuit, toggle inputs from the picture and return", async ({
  page,
}) => {
  await page.goto("/#/machine/art");
  await page.getByText("Find a mismatch").click();
  await page.locator("[data-art-inspect]").click();
  const monitor = page.locator("[data-art-monitor]");
  await expect(monitor).toContainText("54/64");
  await expect(monitor).toContainText("A=0 B=1 → Y=1");
  await page.locator(".canvas .kind-or").click();
  await page.keyboard.press("Delete");
  await expect(monitor).toContainText("0/64");
  await expect(monitor).toContainText("Y=X");
  await page.keyboard.press("Control+z");
  await expect(monitor).toContainText("54/64");
  await monitor
    .locator("svg[viewBox='0 0 80 80']")
    .last()
    .click({ position: { x: 3, y: 3 } });
  await expect(monitor).toContainText("A=0 B=0 → Y=0");
  await page.locator(".cs-share-goal-toggle").click();
  await expect(page.locator(".cs-share-goal tbody tr")).toHaveCount(4);
  await page.locator(".cs-share-goal tbody tr").last().click();
  await expect(monitor).toContainText("A=1 B=1 → Y=1");
  await monitor.getByRole("button", { name: "Bit Art" }).click();
  await page.locator("[data-art-ops] button").first().click();
  await page.locator("[data-art-inspect]").click();
  await expect(monitor).toContainText("64/64");
  await expect(page.locator("[data-art-goal]")).toHaveAttribute("data-solved", "true");
});

test("a custom four-gate circuit stays visible and editable above the phone dock", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMaker(page);
  await page.locator("[data-depth] button").last().click();
  await page.locator("[data-art-build] [data-go]").click();
  const initial = await page.locator("[data-match]").innerText();
  const code = await page.locator("[data-share-art] input").inputValue();
  await page.locator("[data-art-inspect]").click();
  const monitor = page.locator("[data-art-monitor]");
  const count = initial.match(/\d+\/64/)?.[0];
  expect(count).toBeDefined();
  await expect(monitor).toContainText(count!);
  await expect(page.locator(".canvas [data-part]").first()).toBeVisible();
  await expect
    .poll(async () => {
      const panel = (await monitor.boundingBox())!;
      return page
        .locator(".canvas [data-part]")
        .evaluateAll(
          (parts, bottom) => parts.every((p) => p.getBoundingClientRect().top >= bottom),
          panel.y + panel.height,
        );
    })
    .toBe(true);
  await page.locator("[data-art-fold]").click();
  await expect(page.locator("[data-art-screen]")).toBeHidden();
  await page.locator("[data-art-fold]").click();
  await expect(page.locator("[data-art-screen]")).toBeVisible();
  await page.reload();
  await expect(monitor).toBeVisible();
  await monitor.getByRole("button", { name: "Bit Art" }).click();
  await expect(page.locator("[data-share-art] input")).toHaveValue(code);
});

test("a collected picture can be remixed and copied without clipboard permission", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }),
  );
  await page.goto("/#/machine/art");
  const board = page.locator("[data-art-studio]");
  await board.locator("[data-picture=a]").focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await expect(board.locator("[data-probe-line]")).toContainText("A2 · 0 OR 1 = 1");
  await board.locator("[data-art-ops] button").first().click();
  const heart = await board.locator("[data-picture=target] rect[fill=currentColor]").count();
  await board.locator("[data-make-art]").click();
  const before = await board.locator("[data-share-art] input").inputValue();
  await board.locator("[data-art-stamps] button").first().click();
  await expect(board.locator("[data-ink] [aria-pressed=true]")).toHaveCount(heart);
  const changed = await board.locator("[data-share-art] input").inputValue();
  expect(changed).not.toBe(before);
  await board.locator("[data-share-art] button").click();
  await expect(board.locator("[data-share-art]")).toContainText("Code selected");
  await expect(board.locator("[data-share-art] input")).toBeFocused();
  await board.getByRole("button", { name: "Undo" }).click();
  await expect(board.locator("[data-share-art] input")).toHaveValue(before);
});
