import { selectView, setPartsOpen } from "./editor-controls";
import { openInspectorDetails } from "./inspector-details";
import { openProjectOptions } from "./project-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";
import { readFile } from "node:fs/promises";

const test = base.extend<{ runtimeErrors: string[] }>({
  runtimeErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await use(errors);
      expect(errors, "The real editor should not report runtime errors").toEqual([]);
    },
    { auto: true },
  ],
});

test.beforeEach(async ({ page }) => {
  // Every Playwright test owns a disposable browser context; never alter a user's saves.
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
  await expect(page.getByRole("heading", { name: "FORGE", exact: true })).toBeVisible();
});

async function savedProject(page: Page, nameOrId: string): Promise<Project | null> {
  return page.evaluate((needle) => {
    const index = JSON.parse(localStorage.getItem("forge:projects") ?? "[]") as {
      id: string;
      name: string;
    }[];
    const meta = index.find((entry) => entry.id === needle || entry.name === needle);
    if (!meta) return null;
    return JSON.parse(localStorage.getItem(`forge:project:${meta.id}`) ?? "null") as Project | null;
  }, nameOrId);
}

const graphOf = (project: Project | null) =>
  project ? { main: project.main, circuits: project.circuits } : null;

async function currentDocument(page: Page): Promise<Project> {
  const waiting = page.waitForEvent("download");
  await openProjectOptions(page);
  await page.locator(".topbar").getByRole("button", { name: "Export", exact: true }).click();
  const download = await waiting;
  const path = await download.path();
  expect(path).not.toBeNull();
  return JSON.parse(await readFile(path!, "utf8")) as Project;
}

async function wireGesture(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  touch: boolean,
) {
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
    return async () => {
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    };
  }
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  return () => page.mouse.up();
}

async function center(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
}

async function screenshot(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
}

async function editorAccessibility(page: Page, info: TestInfo, name: string, scope = ".editor") {
  const result = await new AxeBuilder({ page })
    .include(scope)
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await info.attach(`${name}-accessibility`, {
    body: JSON.stringify(result.violations, null, 2),
    contentType: "application/json",
  });
  expect(
    result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}

test("first lesson stays clear, cancels a wire safely, and rewards a real connection", async ({
  page,
}, info) => {
  await screenshot(page, info, "home-start");
  await expect(page.getByRole("button", { name: "Build your first pixel", exact: true })).toBeVisible();
  await page.getByText("More ways to explore", { exact: true }).click();
  const play = page.getByRole("button", { name: /Play.*First wire/ });
  await play.focus();
  await play.press("Enter");
  await expect(page.locator(".lv-card")).toContainText("Make the light turn on");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);

  const goal = await page.locator(".lv-card").boundingBox();
  expect(goal).not.toBeNull();
  for (const chrome of [".gm-top-left", ".gm-top-right"]) {
    const controls = await page.locator(chrome).boundingBox();
    expect(controls).not.toBeNull();
    const overlapWidth =
      Math.min(goal!.x + goal!.width, controls!.x + controls!.width) -
      Math.max(goal!.x, controls!.x);
    const overlapHeight =
      Math.min(goal!.y + goal!.height, controls!.y + controls!.height) -
      Math.max(goal!.y, controls!.y);
    expect(overlapWidth > 0 && overlapHeight > 0, `${chrome} must not cover the lesson`).toBe(
      false,
    );
  }

  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.focus();
  await menu.press("Space");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect
    .poll(async () => (await savedProject(page, "p_level_wire"))?.circuits.c_main?.wires.length)
    .toBe(0);
  const initialGraph = graphOf(await savedProject(page, "p_level_wire"));

  const output = await center(page.locator('[data-part-of="io_A"][data-pin="o"]'));
  const input = await center(page.locator('[data-part-of="io_Y"][data-pin="i"]'));
  const releaseDraft = await wireGesture(
    page,
    output,
    { x: (output.x + input.x) / 2, y: output.y + 65 },
    !!info.project.use.hasTouch,
  );
  await expect(page.locator(".wire-draft")).toBeVisible();
  await page.keyboard.press("Escape");
  await releaseDraft();
  await expect(page.locator(".wire-draft")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Add a part…" })).toHaveCount(0);
  expect(graphOf(await savedProject(page, "p_level_wire"))).toEqual(initialGraph);
  await screenshot(page, info, "first-lesson-ready");

  const releaseConnection = await wireGesture(page, output, input, !!info.project.use.hasTouch);
  await releaseConnection();
  await expect
    .poll(async () => (await savedProject(page, "p_level_wire"))?.circuits.c_main?.wires.length)
    .toBe(1);
  await expect(page.locator('[data-wire-guide="flip"]')).toBeVisible();
  const source = page.locator('.canvas [data-part="io_A"] .interactive');
  if (info.project.use.hasTouch) await source.tap(); else await source.click();
  await expect(page.locator(".lv-win")).toContainText("Your circuit works.");
  const connected = await savedProject(page, "p_level_wire");
  expect(connected?.circuits.c_main?.wires[0]).toMatchObject({
    from: { part: "io_A", pin: "o" },
    to: { part: "io_Y", pin: "i" },
  });
  await screenshot(page, info, "first-lesson-solved");
  await editorAccessibility(page, info, "first-lesson");
});

test("keyboard editing, search, view switching, and saved circuits preserve the user's work", async ({
  page,
}, info) => {
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  const circuitName = page.getByRole("textbox", { name: "Circuit name", exact: true });
  const originalName = await circuitName.inputValue();
  await circuitName.fill("Discard this circuit name");
  await circuitName.press("Escape");
  await expect(circuitName).toHaveValue(originalName);
  await circuitName.fill("Refinement circuit");
  await circuitName.press("Enter");
  const nameBox = await circuitName.boundingBox();
  const viewsBox = await page
    .locator(".topbar")
    .locator(".cs-view-trigger")
    .boundingBox();
  expect(nameBox).not.toBeNull();
  expect(viewsBox).not.toBeNull();
  const overlapWidth =
    Math.min(nameBox!.x + nameBox!.width, viewsBox!.x + viewsBox!.width) -
    Math.max(nameBox!.x, viewsBox!.x);
  const overlapHeight =
    Math.min(nameBox!.y + nameBox!.height, viewsBox!.y + viewsBox!.height) -
    Math.max(nameBox!.y, viewsBox!.y);
  expect(
    overlapWidth > 0 && overlapHeight > 0,
    "The circuit name must not overlap the view controls",
  ).toBe(false);
  await setPartsOpen(page, true, !!info.project.use.hasTouch);
  const search = page.getByRole("searchbox", { name: "Search parts…", exact: true });
  await search.fill("there-is-no-such-part");
  await expect(page.locator(".parts-search-status")).toContainText("No parts match");
  const clearSearch = page
    .locator(".forge-left")
    .getByRole("button", { name: "Clear search", exact: true });
  await clearSearch.focus();
  await clearSearch.press("Space");
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();

  const partsTab = page.locator(".forge-left").getByRole("tab", { name: "Parts", exact: true });
  await partsTab.focus();
  await partsTab.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Layers", exact: true })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(partsTab).toBeFocused();

  await search.fill("NAND");
  await search.press("ArrowDown");
  const nand = page.locator(".forge-left").getByRole("button", { name: "NAND", exact: true });
  await expect(nand).toBeFocused();
  await nand.press("Space");
  await expect(page.locator(".cs-pro-workspace-panels")).toBeHidden();
  await expect(page.locator(".cs-placement-actions")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".cs-placement-actions")).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await setPartsOpen(page, true, !!info.project.use.hasTouch);
  await nand.press("Space");
  const canvas = page.locator(".canvas");
  const area = await canvas.boundingBox();
  expect(area).not.toBeNull();
  await page.mouse.click(area!.x + area!.width * 0.35, area!.y + area!.height * 0.48);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect
    .poll(async () => {
      const saved = await savedProject(page, "Refinement circuit");
      return saved?.circuits[saved.main]?.parts.length;
    })
    .toBe(1);
  const placedGraph = graphOf(await savedProject(page, "Refinement circuit"));

  await openInspectorDetails(page, "settings", !!info.project.use.hasTouch);
  const label = page.getByRole("textbox", { name: "Label", exact: true });
  await label.fill("Discard this draft");
  await label.press("Escape");
  await expect(label).toHaveValue("");
  expect(graphOf(await savedProject(page, "Refinement circuit"))).toEqual(placedGraph);
  await label.fill("Data path");
  await label.press("Enter");
  await expect
    .poll(async () => {
      const saved = await savedProject(page, "Refinement circuit");
      return saved?.circuits[saved.main]?.parts[0]?.label;
    })
    .toBe("Data path");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(label).toHaveValue("");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect
    .poll(async () => graphOf(await savedProject(page, "Refinement circuit")))
    .toEqual(placedGraph);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(label).toHaveValue("Data path");
  await screenshot(page, info, "editor-selected-part");
  await editorAccessibility(page, info, "selected-part");

  const add = page.getByRole("button", { name: "Add part", exact: true });
  await add.focus();
  await add.press("Space");
  const quick = page.getByRole("combobox", { name: "Add a part…", exact: true });
  await expect(quick).toBeFocused();
  await quick.fill("no-component-matches");
  await quick.press("ArrowDown");
  await quick.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(quick).not.toHaveAttribute("aria-activedescendant");
  await quick.press("Escape");
  await expect(add).toBeFocused();
  await add.press("Space");
  await quick.fill("led");
  await expect(page.getByRole("option", { name: "Light", exact: true })).toBeVisible();
  await quick.press("Enter");
  await expect(quick).toHaveCount(0);
  await expect(add).toBeFocused();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
  await expect
    .poll(async () => {
      const saved = await savedProject(page, "Refinement circuit");
      return saved?.circuits[saved.main]?.parts.length;
    })
    .toBe(2);
  const completedGraph = graphOf(await savedProject(page, "Refinement circuit"));
  expect(graphOf(await currentDocument(page))).toEqual(completedGraph);

  for (const name of ["2.5D", "3D", "Board preview"]) {
    await selectView(page, name, !!info.project.use.hasTouch);
    await expect(page.locator(".cs-view-trigger")).toContainText(name === "Board preview" ? "Board" : name);
    await expect(page.locator(".scene3d-gl canvas")).toBeVisible();
    expect(graphOf(await savedProject(page, "Refinement circuit"))).toEqual(completedGraph);
    expect(graphOf(await currentDocument(page))).toEqual(completedGraph);
  }
  await selectView(page, "Schematic", !!info.project.use.hasTouch);
  await expect(canvas).toBeVisible();
  await expect(page.locator(".scene3d")).toHaveCount(0);
  await expect(page.locator(".cs-view-trigger")).toContainText("2D");
  expect(graphOf(await savedProject(page, "Refinement circuit"))).toEqual(completedGraph);
  expect(graphOf(await currentDocument(page))).toEqual(completedGraph);

  for (const activation of ["Enter", "Space"]) {
    await page.getByRole("button", { name: "Home", exact: true }).click();
    const saved = page.getByRole("button", { name: "Open Refinement circuit", exact: true });
    await saved.scrollIntoViewIfNeeded();
    const heroBox = await page.locator(".title-screen").boundingBox();
    const homeBox = await page.locator(".home").boundingBox();
    expect(heroBox).not.toBeNull();
    expect(homeBox).not.toBeNull();
    // Tall viewports can still show the hero's footer when the saved card is visible.
    // Rendering is stopped only when the actual hero is entirely outside the scroller.
    if (heroBox!.y + heroBox!.height <= homeBox!.y || heroBox!.y >= homeBox!.y + homeBox!.height) {
      await expect(page.locator(".title-bg canvas")).toHaveCount(0);
    }
    await saved.focus();
    if (activation === "Enter") await screenshot(page, info, "home-saved-circuit");
    await saved.press(activation);
    await expect(circuitName).toHaveValue("Refinement circuit");
    await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
    expect(graphOf(await savedProject(page, "Refinement circuit"))).toEqual(completedGraph);
  }
  await screenshot(page, info, "editor-restored-circuit");
  await editorAccessibility(page, info, "restored-circuit");
});

test("native command dialogs keep focus, recover empty searches, and return to the menu", async ({
  page,
}, info) => {
  await page.getByText("More ways to explore", { exact: true }).click();
  await page.getByRole("button", { name: /Play.*First wire/ }).click();
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  const openCommands = async () => {
    await menu.focus();
    await menu.press("Space");
    const command = page.getByRole("button", { name: /Commands/ });
    await command.focus();
    await command.press("Enter");
  };
  await openCommands();
  const commands = page.getByRole("dialog", { name: "Commands", exact: true });
  await expect(commands).toBeVisible();
  await expect(commands).toHaveJSProperty("open", true);
  expect(await commands.evaluate((element) => element.matches(":modal"))).toBe(true);
  const query = commands.getByRole("combobox", { name: "Commands", exact: true });
  await query.fill("no-command-can-match-this");
  await expect(commands.getByRole("status")).toContainText("No commands found");
  await query.press("ArrowDown");
  await query.press("Enter");
  await expect(commands).toBeVisible();
  await expect(query).not.toHaveAttribute("aria-activedescendant");
  for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    expect(
      await commands.evaluate((element) => element.contains(document.activeElement)),
      `Focus remains in the native dialog after ${key}`,
    ).toBe(true);
  }
  await commands.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(query).toHaveValue("");
  await expect(query).toBeFocused();
  await expect(commands.getByRole("option").first()).toBeVisible();
  const panel = await commands.locator(".palette").boundingBox();
  const viewport = page.viewportSize()!;
  expect(panel).not.toBeNull();
  expect(panel!.x).toBeGreaterThanOrEqual(8);
  expect(panel!.y).toBeGreaterThanOrEqual(8);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(viewport.width - 8);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(viewport.height - 8);
  await screenshot(page, info, "commands-dialog");
  await editorAccessibility(page, info, "commands-dialog", "dialog[open]");
  await page.keyboard.press("Escape");
  await expect(commands).toHaveCount(0);
  await expect(menu).toBeFocused();

  await openCommands();
  await query.fill("Keyboard shortcuts");
  await query.press("Enter");
  const shortcuts = page.getByRole("dialog", { name: "Keyboard shortcuts", exact: true });
  await expect(commands).toHaveCount(0);
  await expect(shortcuts).toBeVisible();
  expect(await shortcuts.evaluate((element) => element.matches(":modal"))).toBe(true);
  await screenshot(page, info, "shortcuts-dialog");
  await editorAccessibility(page, info, "shortcuts-dialog", "dialog[open]");
  const close = shortcuts.getByRole("button", { name: "Close", exact: true });
  await close.focus();
  await close.press("Space");
  await expect(shortcuts).toHaveCount(0);
  await expect(menu).toBeFocused();
});
