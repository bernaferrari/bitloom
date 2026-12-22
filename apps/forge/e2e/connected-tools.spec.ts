import { expect, test } from "@playwright/test";

test("go from the console to an editable pixel and keep its evidence while tracing", async ({
  page,
}) => {
  await page.goto("/#/machine");
  const nav = page.getByRole("navigation", { name: "Bitloom" });
  await expect(nav.getByRole("button")).toHaveText(["Play", "Learn", "Build", "Teach"]);
  await expect(page.getByRole("button", { name: "Open file", exact: true })).toBeVisible();
  await page.locator("[data-cart-cover=art]").click();
  await page.getByText("Find a mismatch").click();
  await page.locator("[data-art-ops] button").first().click();
  const inspect = page.getByRole("button", { name: "Inspect circuit", exact: true });
  await expect(inspect).toBeInViewport({ ratio: 1 });
  await inspect.click();
  await expect(page.locator("[data-art-monitor]")).toContainText("64/64");
  await page.locator("svg.canvas .kind-led").click();
  await expect(page.locator("[data-output-trace]")).toContainText("0 AND 1 → 0");
  const table = page.locator("[data-live-table]");
  if (!(await table.locator("table").isVisible())) await table.getByRole("button").first().click();
  await table.locator("tbody button").last().click();
  await expect(page.locator("[data-output-trace]")).toContainText("1 AND 1 → 1");
  await expect(page.locator("[data-art-monitor]")).toContainText("A=1 B=1 → Y=1");
});

test("repair the picture with one forgiving wire drop", async ({ page }) => {
  await page.goto("/#/machine/art");
  await page.locator("[data-art-ops] button").first().click();
  await page.getByRole("button", { name: "Wire the picture" }).click();
  const monitor = page.locator("[data-art-monitor]");
  await expect(monitor).toContainText("0/64");
  const endpoint = async (kind: string, pin: string) => {
    const id = await page.locator("svg.canvas .kind-" + kind).getAttribute("data-part");
    const box = (await page
      .locator('.pin-hit[data-part-of="' + id + '"][data-pin="' + pin + '"]')
      .boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const gate = await endpoint("and", "o"),
    lamp = await endpoint("led", "i");
  await page.mouse.move(gate.x, gate.y);
  await page.mouse.down();
  await page.mouse.move(lamp.x - 26, lamp.y, { steps: 12 });
  await page.mouse.up();
  await expect(monitor).toContainText("✓ 64/64");
  await monitor.getByRole("button", { name: "Bit Art" }).click();
  await expect(page.locator("[data-art-studio]")).toHaveAttribute("data-won", "true");
});

test("explain the exact nested output of the second copy of a chip", async ({ page }) => {
  const part = (id: string, kind: string, x: number, y: number, props = {}) => ({
    id,
    kind,
    x,
    y,
    label: id,
    rot: 0,
    props,
  });
  const wire = (id: string, from: string, to: string, pin = "i", out = "o") => ({
    id,
    from: { part: from, pin: out },
    to: { part: to, pin },
  });
  const fixture = {
    id: "follow",
    name: "Two chips",
    main: "main",
    updatedAt: 1,
    circuits: {
      main: {
        id: "main",
        name: "Two chips",
        notes: [],
        parts: [
          part("A", "switch", 0, 0),
          part("B", "switch", 0, 12),
          part("first", "chip", 14, 0, { circuit: "flip" }),
          part("second", "chip", 14, 12, { circuit: "flip" }),
          part("Y", "led", 35, 12),
        ],
        wires: [
          wire("a", "A", "first", "input"),
          wire("b", "B", "second", "input"),
          wire("y", "second", "Y", "i", "result"),
        ],
      },
      flip: {
        id: "flip",
        name: "Flip",
        isChip: true,
        notes: [],
        parts: [
          part("input", "switch", 0, 0),
          part("invert", "not", 14, 0),
          part("result", "led", 28, 0),
        ],
        wires: [wire("in", "input", "invert", "i0"), wire("out", "invert", "result")],
      },
    },
  };
  await page.goto("/#/machine");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: "two.forge.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await page.locator('[data-part="B"] .interactive').click();
  await page.locator('[data-part="Y"] [data-light-state]').click({ force: true });
  const trace = page.locator("[data-output-trace]");
  await trace.getByRole("button", { name: /second\.result/ }).click();
  await expect(trace).toContainText("NOT 1 → 0");
  await expect(trace.locator("h4")).toBeFocused();
});

test("take the teacher's half adder inputs into the editor", async ({ page }) => {
  await page.goto("/#/teach");
  await page.getByRole("switch", { name: "B", exact: true }).click();
  await page.getByRole("button", { name: "Edit this circuit" }).click();
  await expect(page).toHaveURL(/#\/starter$/);
  await expect(page.locator(".cs-starter-lab output")).toContainText("1 + 1 = 2");
  await expect(
    page.locator(".kind-led").filter({ hasText: "Carry" }).locator("[data-light-state]"),
  ).toHaveAttribute("data-light-state", "high");
});
