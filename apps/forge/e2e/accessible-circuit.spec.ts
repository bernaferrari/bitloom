import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { address, kits } from "../src/campaign/hardware";
import { stages } from "../src/campaign/path";

test("a keyboard user can build, debug and run all nine chips in the wire list", async ({
  page,
  browserName,
}) => {
  test.setTimeout(210_000);
  const { keyboard } = page;
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const list = page.getByRole("region", { name: "Wire list" });
  const pack = page.locator("[data-package-chip]");
  const guidance = page.locator("#path-guidance");
  // No pointer or synthetic focus. A disappearing control must not trap the learner.
  async function tabTo(target: Locator) {
    await expect(target).toBeVisible();
    for (let i = 0; i < 45; i++) {
      if (await target.evaluate((el) => document.activeElement === el)) return;
      await keyboard.press("Tab");
    }
    await expect(target).toBeFocused();
  }
  async function press(target: Locator) {
    await tabTo(target);
    await keyboard.press("Enter");
  }
  async function wire(select: Locator, source: string) {
    await tabTo(select);
    // Native select typeahead works without the platform's popup menu.
    const text = await select.locator('option[value="' + source + '"]').innerText();
    // WebKit treats a space as opening its native popup. Cycle options by first letter there.
    await expect(async () => {
      if (browserName === "webkit") {
        const count = await select.locator("option").count();
        for (let step = 0; step < count && (await select.inputValue()) !== source; step++)
          await keyboard.press(text[0]!);
      } else await keyboard.type(text.split(" = ")[0]!);
      expect(await select.inputValue()).toBe(source);
    }).toPass({ intervals: [1300], timeout: 5000 });
    await keyboard.press("Tab");
    await expect(list.locator("fieldset button:focus")).toHaveCount(1);
    await keyboard.press("Enter");
  }

  await page.goto("/#/path/not");
  await press(button("Wire list"));
  await expect(page.locator(".cs-path-board")).toHaveCount(0);
  const nand = list.getByRole("combobox", { name: "NAND.2 · 1 bit" });
  await press(list.locator("summary"));
  await expect(list).toContainText("A = 1 → NAND.1");
  await press(page.getByRole("button", { name: /Trace failure.*Actual X Target 0/ }));
  await expect(nand).toBeFocused();
  await wire(nand, "gate.o");
  await expect(guidance).toContainText("feedback loop");
  await expect(pack).toBeDisabled();
  await wire(nand, "a.o");
  await expect(pack).toBeEnabled();
  await press(button("Disconnect · NAND.2"));
  await expect(pack).toBeDisabled();
  await keyboard.press("Control+z");
  await expect(pack).toBeEnabled();
  await keyboard.press("Control+Shift+z");
  await expect(pack).toBeDisabled();
  await keyboard.press("Control+z");
  await press(button("A = 1"));
  await expect(list).toContainText("Y = 1");
  await press(pack);

  for (const stage of stages.slice(1)) {
    await expect(page.locator('[aria-current="step"][data-stage]')).toHaveAttribute(
      "data-stage",
      stage,
    );
    if (stage === "half") await press(button("10"));
    await expect(list).toBeVisible();
    const sockets = list.getByRole("combobox");
    const leads = kits[stage].leads;
    await expect(sockets).toHaveCount(leads.length);
    for (const select of await sockets.all()) {
      const to = (await select.getAttribute("id"))!.slice("source-".length);
      const lead = leads.find((wire) => address(wire.to) === to)!;
      if (stage === "and" && to === "gate.i0") {
        await wire(select, "b.o");
        await expect(select).toHaveValue("b.o");
      }
      await wire(select, address(lead.from));
      await expect(select).toHaveValue(address(lead.from));
    }
    await expect(page.locator(".cs-path-checks [data-passed]")).toBeVisible();
    if (stage === "half") {
      await expect(pack).toBeDisabled();
      await expect(guidance).toContainText("Toggle B");
      await press(button("B = 0"));
      await expect(guidance).toContainText("rose from 0 to 1");
      await press(button("Sum = 0"));
      await expect(pack).toBeDisabled();
      await press(button("Carry = 1"));
      await expect(guidance).toContainText("1 + 1 = 10");
      await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
      await page.reload();
      await expect(list).toBeVisible();
    }
    if (stage === "alu") {
      await press(button("Overflow"));
      await tabTo(page.locator(".cs-path-transfer textarea"));
      await keyboard.type("Positive operands produced a negative result.");
    }
    if (stage === "computer") {
      await expect(pack).toBeDisabled();
      await press(button("Run program"));
      await expect(page.locator(".cs-path-clock output")).toContainText("→ 15", { timeout: 30000 });
    }
    await expect(pack).toBeEnabled({ timeout: 20000 });
    await press(pack);
  }
  await expect(page.getByRole("heading", { name: "Your computer runs!" })).toBeVisible();
});

test("wire list reflows and meets automated WCAG checks on a narrow screen", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Run axe once per Chromium viewport.");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#/path/not");
  await page.getByRole("button", { name: "Wire list" }).click();
  const list = page.getByRole("region", { name: "Wire list" });
  await list.getByRole("combobox").selectOption("a.o");
  await list.getByRole("button", { name: /^Connect/ }).click();
  await page.locator("[data-package-chip]").click();
  await expect(list.getByRole("combobox")).toHaveCount(4);
  await expect(page.locator(".cs-path")).toHaveJSProperty("scrollWidth", 360);
  const { violations } = await new AxeBuilder({ page })
    .include(".cs-path-shell")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.failureSummary)])).toEqual([]);
});
