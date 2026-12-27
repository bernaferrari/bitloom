import { savedProjects } from "./project-records";
import { expect, test, type Locator } from "@playwright/test";
import { openCircuitNavigator } from "./editor-controls";

test("an independent prediction leads to an editable machine and a real complete frame", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  const guide = page.getByRole("region", { name: "Make a picture", exact: true });
  await expect(guide).toBeVisible();
  await guide.getByRole("button", { name: "Open picture guide", exact: true }).click();
  await expect(guide.getByRole("radio", { checked: true })).toHaveCount(0);
  await guide.getByRole("radio", { name: "More", exact: true }).check();
  await guide.getByRole("button", { name: "Keep my guess · explore", exact: true }).click();
  await guide.getByRole("button", { name: "Open colour machine", exact: true }).click();
  await guide.getByRole("combobox", { name: "Colour rule · actual gate", exact: true }).selectOption("and");
  await guide.getByRole("button", { name: "Draw a fresh frame", exact: true }).click();
  await expect(guide).toHaveAttribute("data-picture-stage", "create", { timeout: 20_000 });
  await expect(guide).toHaveAttribute("data-picture-written", "256");
  const observed = await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType("resource").map((entry) => entry.name).find((url) => /\/src\/state\/editor\.ts(?:\?|$)/.test(url))!;
    const { editor, engine } = await import(moduleUrl);
    const project = editor.get().project;
    const activity = project.pictureActivity;
    const pixels: number[] = [...engine.nodeByKey.get(activity.display).state.fb];
    return { prediction: activity.prediction, allMatch: pixels.every((value, i) => value === ((i % 16) & Math.floor(i / 16)) >>> 1), baseline: activity.baseline };
  });
  expect(observed).toMatchObject({ prediction: "more", allMatch: true });
  await expect.poll(async () => (await savedProjects(page)).some(p => p.id === observed.baseline)).toBe(true);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const image = info.outputPath("picture-activity.png");
  await page.screenshot({ path: image });
  await info.attach("picture-activity", { path: image, contentType: "image/png" });
});

test("picture guidance tucks away, keeps a draft and returns after reopening the same machine", async ({ page }, info) => {
  const activate = (target: Locator) => info.project.use.hasTouch ? target.tap() : target.click();
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("picture-guide-visit")) { localStorage.clear(); sessionStorage.setItem("picture-guide-visit", "yes"); }
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }));
  await activate(page.getByRole("button", { name: "Pause", exact: true }));
  const guide = page.getByRole("region", { name: "Make a picture", exact: true });
  await expect(guide).toHaveAttribute("data-picture-guide", "compact");
  const compact = await guide.boundingBox();
  expect(compact!.height).toBeLessThanOrEqual(80);
  expect(compact!.width).toBeLessThanOrEqual(300);
  const observe = () => page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType("resource").map((entry) => entry.name).find((url) => /\/src\/state\/editor\.ts(?:\?|$)/.test(url))!;
    const { editor, engine } = await import(moduleUrl);
    const state = editor.get();
    return { id: state.project.id as string, project: JSON.stringify(state.project), past: state.past.length, ticks: engine.ticks, framebuffer: [...engine.nodeByKey.get(state.project.pictureActivity.display).state.fb] };
  });
  const before = await observe();
  await activate(guide.getByRole("button", { name: "Open picture guide", exact: true }));
  const minimize = guide.getByRole("button", { name: "Tuck away guide", exact: true });
  expect((await minimize.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const expanded = info.outputPath("picture-guide-expanded.png");
  await page.screenshot({ path: expanded });
  await info.attach("picture-guide-expanded", { path: expanded, contentType: "image/png" });
  await activate(guide.getByText("More", { exact: true }));
  await activate(minimize);
  await expect(guide).toHaveAttribute("data-picture-guide", "compact");
  await expect(guide.getByRole("button", { name: "Open picture guide", exact: true })).toBeFocused();
  expect(await observe()).toEqual(before);
  await expect.poll(async () => (await savedProjects(page)).some(p => p.id === before.id)).toBe(true);
  await expect(page).toHaveURL(/#\/build$/);
  await page.reload();
  await expect(guide).toHaveAttribute("data-picture-guide", "compact");
  await activate(page.getByRole("button", { name: "Home", exact: true }));
  await activate(page.getByRole("button", { name: "Resume GPU: XOR shader", exact: true }));
  await expect(guide).toHaveAttribute("data-picture-guide", "compact");
  await activate(guide.getByRole("button", { name: "Open picture guide", exact: true }));
  await expect(guide.getByRole("radio", { name: "More", exact: true })).toBeChecked();
  await expect(guide).toHaveAttribute("data-picture-stage", "predict");
  await activate(guide.getByRole("button", { name: "Explore freely", exact: true }));
  await expect(guide).toHaveAttribute("data-picture-guide", "compact");
  const image = info.outputPath("picture-guide-compact.png");
  await page.screenshot({ path: image });
  await info.attach("picture-guide-compact", { path: image, contentType: "image/png" });
});

test("a selected pixel captures its real write and pauses on request", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const display = await page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType("resource").map((entry) => entry.name).find((url) => /\/src\/state\/editor\.ts(?:\?|$)/.test(url))!;
    const { editor } = await import(moduleUrl);
    return editor.get().project.pictureActivity.display as string;
  });
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  const navigator = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption(display);
  await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
  const pixels = page.locator(".cs-pixel-inspector");
  await pixels.getByText("Why this pixel?", { exact: true }).click();
  await pixels.getByRole("button", { name: "Capture next write · pause", exact: true }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(pixels.locator("[data-pixel-write]")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeVisible();
  await expect(pixels.getByText("Recorded write · historical", { exact: true })).toBeVisible();
  await expect(pixels.locator("[data-captured-evaluation]")).toBeVisible();
  const path = info.outputPath("pixel-explanation.png");
  await page.screenshot({ path });
  await info.attach("pixel-explanation", { path, contentType: "image/png" });
});

test("the phone inspector changes the colour gate without opening a lesson", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/example/gpu");
  const inspector = page.locator('[data-machine-popup="pixels"]');
  const guide = page.getByRole("button", { name: "Open picture guide" });
  await expect(guide).toBeVisible();
  await inspector.getByRole("button", { name: "Pixel inspector" }).click();
  const gates = inspector.getByRole("group", { name: "Colour gate" });
  await expect(gates.getByRole("button", { name: "XOR" })).toHaveAttribute("aria-pressed", "true");
  await gates.getByRole("button", { name: "AND", exact: true }).click();
  await expect(inspector).toContainText("256 / 256 written");
  await expect(gates.getByRole("button", { name: "AND", exact: true })).toHaveAttribute("aria-pressed", "true");
  await gates.getByRole("button", { name: "XOR" }).click();
  await inspector.getByRole("button", { name: "Close", exact: true }).click();
  await expect(guide).toBeVisible();
});
