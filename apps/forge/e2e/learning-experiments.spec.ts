import { selectView, setPartsOpen } from "./editor-controls";
import { chooseSignalMode, expectNoSignalTraffic } from "./signal-modes";
import { openProjectOptions, closeProjectOptions } from "./project-options";
import AxeBuilder from "@axe-core/playwright";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test as base, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";

const test = base.extend<{ runtimeErrors: string[] }>({
  runtimeErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await use(errors);
      expect(errors, "Learning and experiments must run without browser errors").toEqual([]);
    },
    { auto: true },
  ],
});

test.beforeEach(async ({ page }) => {
  // These native journeys own disposable contexts, never the user's local designs.
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
  await expect(page.getByRole("heading", { name: "FORGE", exact: true })).toBeVisible();
});

async function stored(page: Page, key: string) {
  return page.evaluate((storageKey) => localStorage.getItem(storageKey), key);
}

async function openHomeRoute(page: Page, name: string | RegExp) {
  const button = page.getByRole("button", { name, exact: typeof name === "string" });
  if (!(await button.isVisible())) {
    await page.locator(".cs-home-more > summary").click();
  }
  await expect(button).toBeVisible();
  await button.click();
}

async function expectFreshSignalsOn(page: Page) {
  const signals = page.getByRole("button", { name: "Signals · On selection", exact: true });
  await expect(signals).toHaveAttribute("aria-expanded", "false");
  await expect(signals).toHaveText("Signals");
  await expect(signals).not.toHaveClass(/\bon\b/);
  // A default is not an explicit preference: turning it off remains the user's choice.
  expect(await stored(page, "forge:signal-view")).toBeNull();
}

async function savedProject(page: Page, id: string): Promise<Project | null> {
  const raw = await stored(page, `forge:project:${id}`);
  return raw ? (JSON.parse(raw) as Project) : null;
}

async function savedCopies(page: Page, prefix: string): Promise<Project[]> {
  return page.evaluate((idPrefix) => {
    const index = JSON.parse(localStorage.getItem("forge:projects") ?? "[]") as { id: string }[];
    return index
      .filter((entry) => entry.id.startsWith(idPrefix))
      .map((entry) => JSON.parse(localStorage.getItem(`forge:project:${entry.id}`) ?? "null"))
      .filter(Boolean) as Project[];
  }, prefix);
}

function signalLesson(): Project {
  return {
    id: "signal-lesson",
    name: "Signal lesson",
    main: "main",
    updatedAt: 1,
    circuits: {
      main: {
        id: "main",
        name: "Signal lesson",
        parts: [
          { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
          { id: "gate", kind: "nand", x: 16, y: 0, rot: 0, props: {} },
          { id: "y", kind: "led", x: 36, y: 0, rot: 0, props: {}, label: "Y" },
          { id: "floating", kind: "nand", x: 16, y: 14, rot: 0, props: {} },
        ],
        wires: [
          {
            id: "a-to-first-input",
            from: { part: "a", pin: "o" },
            to: { part: "gate", pin: "i0" },
          },
          {
            id: "a-to-second-input",
            from: { part: "a", pin: "o" },
            to: { part: "gate", pin: "i1" },
          },
        ],
        notes: [],
      },
    },
  };
}

function junctionLesson(): Project {
  const gates = ["and", "or", "xor", "nand"] as const;
  return {
    id: "junction-lesson",
    name: "Gate junctions",
    main: "main",
    updatedAt: 1,
    circuits: {
      main: {
        id: "main",
        name: "Gate junctions",
        parts: [
          { id: "a", kind: "switch", x: 0, y: 1, rot: 0, props: {}, label: "A" },
          { id: "b", kind: "switch", x: 0, y: 11, rot: 0, props: {}, label: "B" },
          ...gates.map((kind, index) => ({
            id: kind,
            kind,
            x: 10,
            y: index * 5,
            rot: 0 as const,
            props: {},
          })),
        ],
        wires: gates.flatMap((gate) => [
          { id: `a-${gate}`, from: { part: "a", pin: "o" }, to: { part: gate, pin: "i0" } },
          { id: `b-${gate}`, from: { part: "b", pin: "o" }, to: { part: gate, pin: "i1" } },
        ]),
        notes: [],
      },
    },
  };
}

async function openSignalLesson(page: Page, motion = false, detail: "all" | "contextual" = "all") {
  // Exercise the actual supported file picker/import route, rather than injecting editor state.
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  const project = signalLesson();
  if (motion) {
    // Supported manual routes leave enough room to read two captured values in flight.
    project.circuits.main!.wires[0]!.via = [
      { x: 6, y: 1 },
      { x: 6, y: 8 },
      { x: 14, y: 8 },
      { x: 14, y: 1 },
    ];
    project.circuits.main!.wires[1]!.via = [
      { x: 5, y: 1 },
      { x: 5, y: 10 },
      { x: 15, y: 10 },
      { x: 15, y: 3 },
    ];
  }
  await (
    await chooser
  ).setFiles({
    name: "signal-lesson.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(
    "Signal lesson",
  );
  if (page.viewportSize()!.width <= 960) {
    const initialStage = await page.locator(".stage").boundingBox();
    expect(initialStage!.width).toBeGreaterThan(page.viewportSize()!.width * 0.8);
    const source = await center(page.locator('.canvas [data-part="a"] .interactive'));
    await setPartsOpen(page, true);
    await expect(page.getByRole("searchbox", { name: "Search parts…", exact: true })).toBeVisible();
    await setPartsOpen(page, false);
    await expect(page.getByRole("searchbox", { name: "Search parts…", exact: true })).toBeHidden();
    const restoredSource = await center(page.locator('.canvas [data-part="a"] .interactive'));
    expect(restoredSource.x).toBeCloseTo(source.x, 0);
    expect(restoredSource.y).toBeCloseTo(source.y, 0);
  }
  await expectFreshSignalsOn(page);
  await expect(page.locator("[data-signal-pin], [data-signal-equation], [data-gate-junction]")).toHaveCount(0);
  await expectNoSignalTraffic(page, "Schematic");
  if (detail === "contextual") return false;
  // These lessons inspect the entire truth table/transport. Full instrumentation is deliberate.
  await chooseSignalMode(page, "All signals");
  if (!motion && page.viewportSize()!.width <= 960) {
    // Start with the usable full canvas, then deliberately exercise its low-zoom reading guidance.
    for (let step = 0; step < 4; step++)
      await page.getByRole("button", { name: "Zoom out", exact: true }).click();
  }
  const compact = (await page.locator('[data-signal-pin="a:o"]').count()) === 0;
  if (compact) {
    await expect(page.getByText("Zoom in to read signal values.", { exact: true })).toBeVisible();
    const source = await center(page.locator('.canvas [data-part="a"] .interactive'));
    const stage = await page.locator(".stage").boundingBox();
    expect(stage).not.toBeNull();
    const centreX = stage!.x + stage!.width / 2;
    for (let step = 0; step < 4; step++)
      await page.getByRole("button", { name: "Zoom in", exact: true }).click();
    const zoomedX = centreX + (source.x - centreX) * 1.25 ** 4;
    await page.mouse.move(centreX, stage!.y + stage!.height / 2);
    await page.mouse.wheel(zoomedX - (stage!.x + 45), 0);
    await expect(page.locator('[data-signal-pin="a:o"]')).toBeVisible();
  }
  return compact;
}

async function expectObserved2DPort(page: Page, key: string, value: string) {
  await expect.poll(() => page.locator(`[data-signal-pin="${key}"], [data-junction-pin="${key}"]`).evaluateAll((elements) => elements.map((element) => element.getAttribute("data-signal-value") ?? element.getAttribute("data-junction-value")))).toContain(value);
}

async function expectNand2D(page: Page, input: string, output: string) {
  for (const pin of ["i0", "i1"]) await expectObserved2DPort(page, `gate:${pin}`, input);
  await expectObserved2DPort(page, "gate:o", output);
  // A readable gate body owns its explanation; a distant body keeps the external fallback.
  await expect(page.locator('[data-gate-junction="gate"]:visible, [data-signal-equation="gate"]:visible')).toHaveCount(1);
}

async function expectNand3D(page: Page, input: string, output: string) {
  await expect.poll(() => page.evaluate(({ input, output }) => {
    const view = (window as unknown as { __forge3d: { junctions(): { id: string; visible: boolean; inputs: string[]; output: string }[] } }).__forge3d;
    const face = view.junctions().find((candidate) => candidate.id === "gate" && candidate.visible);
    if (face) return face.inputs.every((value) => value === input) && face.inputs.length === 2 && face.output === output;
    return [...document.querySelectorAll<HTMLElement>('[data-signal-part="gate"].cs-signal3d-equation')].some((element) => !element.hidden && element.textContent?.includes(`NOT (${input} AND ${input}) → ${output}`));
  }, { input, output })).toBe(true);
}

async function signalDocument(page: Page) {
  return (
    (await savedCopies(page, "p_")).find((project) => project.name === "Signal lesson") ?? null
  );
}

async function projectedPin(page: Page, part: string, pin: string) {
  return page.evaluate(
    ({ partId, pinId }) => {
      const view = (
        window as unknown as {
          __forge3d?: {
            pins(): { part: string; pin: string; x: number; y: number }[];
            screenOf(x: number, y: number, height?: number): { x: number; y: number };
          };
        }
      ).__forge3d;
      const point = view
        ?.pins()
        .find((candidate) => candidate.part === partId && candidate.pin === pinId);
      if (!point || !view) throw new Error(`No projected pin ${partId}:${pinId}`);
      return view.screenOf(point.x, point.y);
    },
    { partId: part, pinId: pin },
  );
}

const graph = (project: Project | null) =>
  project ? { main: project.main, circuits: project.circuits } : null;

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

async function lightFirstWire(page: Page, info: TestInfo) {
  await expect(page.locator(".lv-win")).toHaveCount(0);
  await expect(page.locator('[data-wire-guide="flip"]')).toBeVisible();
  const source = page.locator('.canvas [data-part="io_A"] .interactive');
  if (info.project.use.hasTouch) await source.tap();
  else await source.click();
  await expect(page.locator("[data-wire-guide]")).toHaveCount(0);
}

async function expectInitialLessonPorts(page: Page) {
  const stage = await page.locator(".stage").boundingBox();
  const card = await page.locator(".lv-card").boundingBox();
  expect(stage).not.toBeNull();
  expect(card).not.toBeNull();
  for (const selector of [
    '[data-part-of="io_A"][data-pin="o"]',
    '[data-part-of="io_Y"][data-pin="i"]',
  ]) {
    const port = page.locator(selector);
    await expect(port).toBeVisible();
    const bounds = await port.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(stage!.x + 8);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(stage!.x + stage!.width - 8);
    expect(bounds!.y).toBeGreaterThanOrEqual(card!.y + card!.height + 8);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(stage!.y + stage!.height - 8);
  }
}

async function solveFirstWire(page: Page, info: TestInfo) {
  await openHomeRoute(page, /Play.*First wire/);
  await expect(page.locator(".lv-card")).toContainText("Make the light turn on");
  await expectInitialLessonPorts(page);
  await connect(
    page,
    '[data-part-of="io_A"][data-pin="o"]',
    '[data-part-of="io_Y"][data-pin="i"]',
    !!info.project.use.hasTouch,
  );
  await lightFirstWire(page, info);
  await expect(page.locator(".lv-win")).toContainText("Your circuit works.");
  await expect(page.locator(".lv-win")).toContainText("2 checks passed.");
  await expect
    .poll(async () => (await savedProject(page, "p_level_wire"))?.circuits.c_main?.wires.length)
    .toBe(1);
  await expect.poll(() => stored(page, "forge:progress")).not.toBeNull();
}

async function continueAndBuildNot(page: Page, info: TestInfo) {
  await page.locator(".lv-win").getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator(".lv-card")).toContainText("NOT from NAND");
  await expectInitialLessonPorts(page);
  await page.getByRole("button", { name: "Place NAND", exact: true }).click();
  const source = await center(page.locator('[data-part-of="io_A"][data-pin="o"]'));
  const output = await center(page.locator('[data-part-of="io_Y"][data-pin="i"]'));
  const x = (source.x + output.x) / 2;
  const y = (source.y + output.y) / 2;
  await expect(page.locator(".gm-hotbar-wrap")).toContainText("Click to place · Shift to repeat");
  await expect(
    page.locator(".gm-hotbar-wrap").getByRole("button", { name: /Cancel.*Esc/ }),
  ).toBeVisible();
  await page.mouse.move(x, y);
  await expect(page.locator(".gm-ghost")).toBeVisible();
  await evidence(page, info, "place-nand-ready");
  if (info.project.use.hasTouch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  const gate = page.locator(".canvas [data-part].kind-nand");
  await expect(gate).toHaveCount(1);
  await expect(page.locator(".editor")).not.toHaveClass(/gm-placing|ix-placing/);
  await expect(page.locator(".gm-ghost")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Properties", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  if (info.project.use.hasTouch) await expect(page.getByRole("complementary")).toHaveCount(0);
  const id = await gate.getAttribute("data-part");
  expect(id).not.toBeNull();
  await connect(
    page,
    '[data-part-of="io_A"][data-pin="o"]',
    `[data-part-of="${id}"][data-pin="i0"]`,
    !!info.project.use.hasTouch,
  );
  await connect(
    page,
    '[data-part-of="io_A"][data-pin="o"]',
    `[data-part-of="${id}"][data-pin="i1"]`,
    !!info.project.use.hasTouch,
  );
  await connect(
    page,
    `[data-part-of="${id}"][data-pin="o"]`,
    '[data-part-of="io_Y"][data-pin="i"]',
    !!info.project.use.hasTouch,
  );
  await expect(gate).toHaveCount(1);
  await expect(page.locator(".lv-win")).toContainText("Your circuit works.");
  await expect(page.locator(".lv-win")).toContainText("2 checks passed.");
  const project = await savedProject(page, "p_level_not");
  expect(project?.circuits.c_main?.parts.filter((part) => part.kind === "nand")).toHaveLength(1);
  expect(project?.circuits.c_main?.wires).toHaveLength(3);
  await evidence(page, info, "first-nand-solved");
}

async function evidence(page: Page, info: TestInfo, name: string, scope = ".editor") {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  const viewport = page.viewportSize()!;
  const size = `${viewport.width}x${viewport.height}${info.project.use.hasTouch ? "-touch" : ""}`;
  await copyFile(
    path,
    resolve(directory, `forge-learning-${name}-${size}.png`),
  );
  const accessibility = await new AxeBuilder({ page })
    .include(scope)
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await info.attach(`${name}-accessibility`, {
    body: JSON.stringify(accessibility.violations, null, 2),
    contentType: "application/json",
  });
  expect(
    accessibility.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}

async function graphicsEvidence(page: Page, info: TestInfo, name: string) {
  const profiles = await page.evaluate(() => {
    const entries = (window as unknown as {
      __forge3dAll?: {
        interactive: boolean;
        graphics?: { name: string; software: boolean; lite: boolean };
        perf: Record<string, number>;
        renderer: {
          domElement: HTMLCanvasElement;
          getContext(): WebGL2RenderingContext;
          getPixelRatio(): number;
          shadowMap: { enabled: boolean };
          info: { render: { calls: number; triangles: number } };
        };
      }[];
    }).__forge3dAll ?? [];
    return entries.filter(({ renderer }) => renderer.domElement.isConnected).map((entry) => {
      const gl = entry.renderer.getContext();
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        interactive: entry.interactive,
        profile: entry.graphics,
        renderer: debug ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER)),
        pixelRatio: entry.renderer.getPixelRatio(),
        shadows: entry.renderer.shadowMap.enabled,
        size: [entry.renderer.domElement.width, entry.renderer.domElement.height],
        render: { ...entry.renderer.info.render },
        perf: { ...entry.perf },
      };
    });
  });
  const path = info.outputPath(`${name}.json`);
  await writeFile(path, JSON.stringify(profiles, null, 2));
  await info.attach(name, { path, contentType: "application/json" });
}

test("hints retain full completion, and optional experiments preserve the original through failure and Keep", async ({
  page,
}, info) => {
  await openHomeRoute(page, /Play.*First wire/);
  await expectInitialLessonPorts(page);
  await page.getByRole("button", { name: "Hint", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toBeVisible();
  await expect(page.locator(".lv-free")).toHaveText(
    "Hints help you learn. Your progress counts the same.",
  );
  await page.getByRole("button", { name: "More help", exact: true }).click();
  await page.getByRole("button", { name: "More help", exact: true }).click();
  const thirdHint = page.getByRole("tab", { name: "Hint 3", exact: true });
  await thirdHint.focus();
  await thirdHint.press("Home");
  await expect(page.getByRole("tab", { name: "Hint 1", exact: true })).toBeFocused();
  await page.keyboard.press("End");
  await expect(thirdHint).toBeFocused();
  await expect(thirdHint).toHaveAttribute("aria-selected", "true");
  await evidence(page, info, "hint-ladder");

  await connect(
    page,
    '[data-part-of="io_A"][data-pin="o"]',
    '[data-part-of="io_Y"][data-pin="i"]',
    !!info.project.use.hasTouch,
  );
  await lightFirstWire(page, info);
  await expect(page.locator(".lv-win")).toContainText("Your circuit works.");
  await expect(page.locator(".lv-win")).toContainText("2 checks passed.");
  await expect(
    page.locator(".lv-win").getByRole("button", { name: "Continue", exact: true }),
  ).toBeVisible();
  await expect.poll(() => stored(page, "forge:progress")).not.toBeNull();
  const progress = await stored(page, "forge:progress");
  const original = graph(await savedProject(page, "p_level_wire"));
  expect(JSON.parse((await stored(page, "forge:assisted")) ?? "{}").wire).toBe(true);
  await evidence(page, info, "hinted-completion");

  await page.getByRole("button", { name: "Explore improvements", exact: true }).click();
  await page.getByRole("button", { name: "Try a shorter path", exact: true }).click();
  const panel = page.locator("[data-experiment-panel]");
  await expect(panel).toBeVisible();
  if (info.project.use.hasTouch && (await page.locator(".topbar").count())) {
    expect((await panel.boundingBox())!.width).toBeGreaterThan(300);
  }
  await expect(panel.locator('[data-experiment-check="passed"]')).toBeVisible();
  const firstCopies = await savedCopies(page, "p_experiment_");
  expect(firstCopies).toHaveLength(1);
  expect(firstCopies[0]).toMatchObject({ sandbox: true });
  expect(firstCopies[0]?.id).not.toBe("p_level_wire");
  expect(firstCopies[0]?.levelId).toBeUndefined();
  expect(graph(await savedProject(page, "p_level_wire"))).toEqual(original);
  expect(await stored(page, "forge:progress")).toBe(progress);
  await panel.getByText("Compare measurements", { exact: true }).click();
  await expect(panel.getByRole("table")).toContainText("Whole circuit");
  await expect(panel.getByRole("row", { name: "Gates 0 0", exact: true })).toBeVisible();
  await expect(panel.getByRole("row", { name: "Gate delays 0 0", exact: true })).toBeVisible();
  await expect(
    panel.getByRole("button", { name: "Highlight critical path", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await evidence(page, info, "experiment-comparison");

  // Select the actual direct connection, then exercise the ordinary editor Delete shortcut.
  const from = await center(page.locator('[data-part-of="io_A"][data-pin="o"]'));
  const to = await center(page.locator('[data-part-of="io_Y"][data-pin="i"]'));
  await page.mouse.click(to.x - Math.sign(to.x - from.x) * 30, to.y);
  await page.keyboard.press("Delete");
  await expect(panel.locator('[data-experiment-check="unchecked"]')).toBeVisible();
  await panel.getByRole("button", { name: "Check this version", exact: true }).click();
  await expect(panel.locator('[data-experiment-check="failed"]')).toBeVisible();
  await expect(panel.getByRole("button", { name: "Keep version", exact: true })).toBeDisabled();
  await panel.getByRole("button", { name: "Return to original", exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".lv-win")).toContainText("Your circuit works.");
  expect(graph(await savedProject(page, "p_level_wire"))).toEqual(original);
  expect(await stored(page, "forge:progress")).toBe(progress);
  await expect
    .poll(async () => (await savedProject(page, firstCopies[0]!.id))?.circuits.c_main?.wires.length)
    .toBe(0);

  await page.getByRole("button", { name: "Try fewer gates", exact: true }).click();
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Check this version", exact: true }).click();
  await expect(panel.locator('[data-experiment-check="passed"]')).toBeVisible();
  await panel.getByRole("button", { name: "Keep version", exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".topbar")).toBeVisible();
  await expect(page.locator(".lv-card")).toHaveCount(0);
  const copies = await savedCopies(page, "p_experiment_");
  expect(copies).toHaveLength(2);
  const kept = copies.find((copy) => copy.id !== firstCopies[0]!.id)!;
  expect(kept.sandbox).toBe(true);
  expect(kept.levelId).toBeUndefined();
  expect(kept.workshop).toBeUndefined();
  expect(graph(kept)).toEqual(original);
  expect(await stored(page, "forge:progress")).toBe(progress);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page.getByRole("button", { name: `Open ${kept.name}`, exact: true }).click();
  await expect(page.locator(".topbar")).toBeVisible();
  await expect(page.locator(".lv-card")).toHaveCount(0);
  await expect(panel).toHaveCount(0);
  expect(await stored(page, "forge:progress")).toBe(progress);
  await evidence(page, info, "kept-standalone-version");
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await openHomeRoute(page, /Continue.*NOT from NAND/);
  await expect(page.locator(".lv-card")).toContainText("NOT from NAND");
  expect(await stored(page, "forge:progress")).toBe(progress);
});

test("Workshop checks a real paused line below quota and explores its captured completed design safely", async ({
  page,
}, info) => {
  // This journey covers two real lessons, Workshop, and seven full accessibility scans.
  test.setTimeout(150_000);
  await solveFirstWire(page, info);
  await continueAndBuildNot(page, info);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await openHomeRoute(page, "Workshop");
  const order = page.locator(".gm-order");
  await expect(order).toContainText("Pass it on");
  const orderBounds = await order.boundingBox();
  const toolbarBounds = await page.locator(".gm-top-right").boundingBox();
  expect(orderBounds).not.toBeNull();
  expect(toolbarBounds).not.toBeNull();
  const overlaysOrder =
    orderBounds!.x < toolbarBounds!.x + toolbarBounds!.width &&
    orderBounds!.x + orderBounds!.width > toolbarBounds!.x &&
    orderBounds!.y < toolbarBounds!.y + toolbarBounds!.height &&
    orderBounds!.y + orderBounds!.height > toolbarBounds!.y;
  expect(overlaysOrder, "Workshop actions must remain clear of the view toolbar").toBe(false);
  await page.locator(".gm-top-right").getByRole("button", { name: "Pause", exact: true }).click();
  await expect(
    page.locator(".gm-top-right").getByRole("button", { name: "Run", exact: true }),
  ).toBeVisible();
  const check = order.getByRole("button", { name: "Check production line", exact: true });
  await expect(check).toBeDisabled();
  await connect(
    page,
    '[data-part-of="hub_i0_A"][data-pin="o"]',
    '[data-part-of="hub_o0_Y"][data-pin="i"]',
    !!info.project.use.hasTouch,
  );
  await expect(check).toBeEnabled();
  await expect(order.getByRole("progressbar", { name: "Pass it on", exact: true })).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  await check.click();
  const completion = page.getByRole("dialog", { name: "Pass it on", exact: true });
  await expect(completion).toBeVisible();
  expect(await completion.evaluate((element) => element.matches(":modal"))).toBe(true);
  await expect(completion).toContainText("Your design works. A new production line is ready.");
  if (info.project.use.hasTouch) await expect(completion).toBeFocused();
  else
    await expect(completion.getByRole("button", { name: "Continue", exact: true })).toBeFocused();
  const completed = JSON.parse((await stored(page, "forge:hub")) ?? "{}");
  expect(completed.completed).toContain("copy");
  expect(completed.delivered.copy ?? 0).toBe(0);
  expect(completed.total).toBe(0);
  const hubProgress = await stored(page, "forge:hub");
  await evidence(page, info, "workshop-below-quota-completion", ".cs-completion-modal");

  await completion.locator(".cs-completion-explore summary").click();
  await completion.getByRole("button", { name: "Try a shorter path", exact: true }).click();
  await expect(completion).toHaveCount(0);
  const panel = page.locator("[data-experiment-panel]");
  await expect(panel).toBeVisible();
  if (info.project.use.hasTouch) {
    const bounds = await panel.boundingBox();
    expect(bounds!.width).toBeGreaterThan(280);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  await expect(panel.locator('[data-experiment-check="passed"]')).toBeVisible();
  await panel.getByText("Compare measurements", { exact: true }).click();
  await expect(panel.getByRole("table")).toContainText("Pass it on");
  if (info.project.use.hasTouch) {
    await page.getByRole("button", { name: "Show panels", exact: true }).click();
    await expect(panel.getByRole("table")).toBeVisible();
    await page.getByRole("button", { name: "Hide panels", exact: true }).click();
    await expect(panel).toHaveCount(1);
    await expect(panel.getByRole("table")).toBeVisible();
  }
  const baseline = await savedCopies(page, "p_baseline_");
  expect(baseline).toHaveLength(1);
  expect(baseline[0]?.sandbox).toBe(true);
  expect(baseline[0]?.workshop).toBeUndefined();
  expect(baseline[0]?.circuits[baseline[0].main]?.wires).toContainEqual(
    expect.objectContaining({
      from: { part: "hub_i0_A", pin: "o" },
      to: { part: "hub_o0_Y", pin: "i" },
    }),
  );
  const liveWorkshop = graph(await savedProject(page, "p_workshop"));
  expect(await stored(page, "forge:hub")).toBe(hubProgress);
  await evidence(page, info, "captured-workshop-experiment");
  await panel.getByRole("button", { name: "Return to original", exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect(
    page.locator(".gm-top-right").getByRole("button", { name: "Run", exact: true }),
  ).toBeVisible();
  expect(graph(await savedProject(page, "p_workshop"))).toEqual(liveWorkshop);
  expect(await stored(page, "forge:hub")).toBe(hubProgress);
  await expect(completion).toHaveCount(0);
  await expect(page.locator(".gm-order")).toContainText("Opposites");
  await evidence(page, info, "returned-workshop");
});

test("explicit signal modes preserve a schematic learning circuit and its undo history", async ({ page }, info) => {
  await openSignalLesson(page, false, "contextual");
  await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  await expect.poll(() => signalDocument(page)).not.toBeNull();
  const original = await signalDocument(page);
  const layer = page.locator('[data-signal-flow="2d"]');
  await expect(layer.locator("[data-signal-pin], [data-gate-junction], [data-signal-equation]")).toHaveCount(0);
  await expectNoSignalTraffic(page, "Schematic");
  for (const mode of ["All signals", "Hidden", "On selection"] as const) {
    await chooseSignalMode(page, mode, !!info.project.use.hasTouch);
    if (mode === "Hidden") {
      await expect(layer).toHaveCount(0);
      expect(await stored(page, "forge:signal-view")).toBe("off");
    } else if (mode === "All signals") {
      await expect(layer.locator('[data-signal-pin="a:o"]')).toHaveAttribute("data-signal-value", "0");
      expect(await stored(page, "forge:signal-view")).toBe("on");
      expect(await stored(page, "forge:signal-detail")).toBe("all");
    } else {
      await expect(layer).toHaveCount(1);
      await expect(layer.locator("[data-signal-pin], [data-gate-junction], [data-signal-equation]")).toHaveCount(0);
      await expectNoSignalTraffic(page, "Schematic");
      expect(await stored(page, "forge:signal-view")).toBe("on");
      expect(await stored(page, "forge:signal-detail")).toBe("contextual");
    }
    await expect(page.locator(".cs-pro-toolbar").getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
    await expect(page.locator(".cs-pro-toolbar").getByRole("button", { name: "Redo", exact: true })).toBeDisabled();
    expect(await signalDocument(page)).toEqual(original);
    await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  }
  await evidence(page, info, "signal-mode-controls-2d");
});

test("real signal values explain NAND in 2D, remain static for reduced motion, and preserve native 3D wiring", async ({
  page,
}, info) => {
  // Three editable views and three complete AX scans; keep native observations unchanged.
  test.setTimeout(150_000);
  const compact = await openSignalLesson(page);
  const layer = page.locator('[data-signal-flow="2d"]');
  await expect(layer).toBeVisible();
  await expect(layer.locator('[data-signal-pin="a:o"]')).toHaveAttribute("data-signal-value", "0");
  await expectNand2D(page, "0", "1");
  await expectObserved2DPort(page, "floating:o", "X");
  if (!compact) {
    await expect(layer.locator('[data-signal-pin="y:i"]')).toHaveAttribute(
      "data-signal-value",
      "X",
    );
    await connect(
      page,
      '[data-part-of="gate"][data-pin="o"]',
      '[data-part-of="y"][data-pin="i"]',
      false,
    );
    await expect(layer.locator('[data-signal-pin="y:i"]')).toHaveAttribute(
      "data-signal-value",
      "1",
    );
  }
  await page.locator('.canvas [data-part="a"] .interactive').click();
  await page.keyboard.press("ControlOrMeta+A");
  await expect(layer.locator('[data-signal-pin="a:o"]')).toHaveAttribute("data-signal-value", "1");
  await expectNand2D(page, "1", "0");
  if (compact) {
    // At readable zoom, move to the neighboring output instead of demanding the entire diagram fit at once.
    const stage = await page.locator(".stage").boundingBox();
    const pin = await center(page.locator('[data-part-of="gate"][data-pin="o"]'));
    await page.mouse.move(pin.x, pin.y);
    await page.mouse.wheel(pin.x - (stage!.x + stage!.width * 0.4), 0);
    await expect(layer.locator('[data-signal-pin="y:i"]')).toHaveAttribute(
      "data-signal-value",
      "X",
    );
    await connect(
      page,
      '[data-part-of="gate"][data-pin="o"]',
      '[data-part-of="y"][data-pin="i"]',
      false,
    );
  }
  await expect(layer.locator('[data-signal-pin="y:i"]')).toHaveAttribute("data-signal-value", "0");
  await expectNoSignalTraffic(page, "Schematic");
  await evidence(page, info, "signal-values-2d");

  // Remove the output using the ordinary editor shortcut, then reconnect with labels on in 2.5D.
  const gate = await center(page.locator('[data-part-of="gate"][data-pin="o"]'));
  const output = await center(page.locator('[data-part-of="y"][data-pin="i"]'));
  await page.mouse.click(output.x - Math.sign(output.x - gate.x) * 30, output.y);
  await page.keyboard.press("Delete");
  await expect.poll(async () => (await signalDocument(page))?.circuits.main?.wires.length).toBe(2);
  await selectView(page, "2.5D");
  const surface = page.locator(".scene3d-gl canvas");
  await expect(surface).toBeVisible();
  const projected = page.locator(".cs-signal3d-layer");
  await expect(projected).toBeVisible();
  await expectNand3D(page, "1", "0");
  const from = await projectedPin(page, "gate", "o");
  const to = await projectedPin(page, "y", "i");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await signalDocument(page))?.circuits.main?.wires.length).toBe(3);
  const circuit = (await signalDocument(page))!.circuits.main!;
  expect(circuit.wires).toContainEqual(
    expect.objectContaining({ from: { part: "gate", pin: "o" }, to: { part: "y", pin: "i" } }),
  );
  expect(await projected.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe(
    "none",
  );
  await evidence(page, info, "signal-values-25d");

  await selectView(page, "3D");
  await expect(page.locator(".cs-view-trigger")).toHaveAccessibleName("View 3D");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose()
            .anim,
      ),
    )
    .toBe(false);
  await expectNand3D(page, "1", "0");
  const direction = await page.evaluate(() => (window as unknown as { __forge3d: { pose(): { dir: number[] } } }).__forge3d.pose().dir);
  const area = await surface.boundingBox();
  expect(area).not.toBeNull();
  await page.mouse.move(area!.x + area!.width * 0.78, area!.y + area!.height * 0.88);
  await page.keyboard.down("Alt");
  await page.mouse.down();
  await page.mouse.move(area!.x + area!.width * 0.68, area!.y + area!.height * 0.82, { steps: 12 });
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect
    .poll(() => page.evaluate((before) => Math.hypot(...(window as unknown as { __forge3d: { pose(): { dir: number[] } } }).__forge3d.pose().dir.map((value, index) => value - before[index]!)), direction))
    .toBeGreaterThan(.001);
  await page.mouse.wheel(0, -180);
  await expectNand3D(page, "1", "0");
  await expectNoSignalTraffic(page, "3D");
  expect((await signalDocument(page))?.circuits.main?.wires).toEqual(circuit.wires);
  await graphicsEvidence(page, info, "nand-3d-graphics");
  await evidence(page, info, "signal-values-3d");
});

test.describe("signal motion is explicitly enabled", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("traveling bits retain their captured value after the source changes", async ({
    page,
  }, info) => {
    test.setTimeout(150_000);
    await openSignalLesson(page, true);
    const layer = page.locator('[data-signal-flow="2d"]');
    const source = page.locator('.canvas [data-part="a"] .interactive');
    await source.click();
    // Keep the same focused source throughout this trace; changing the observed selection starts a new trace.
    await expect(layer.locator('[data-signal-pin="a:o"]')).toHaveAttribute(
      "data-signal-value",
      "1",
    );
    const lowFrame = page.waitForFunction(
      () =>
        !!document.querySelector(
          '[data-signal-packet="a-to-first-input"][data-signal-value="0"][display="inline"]',
        ),
      undefined,
      { polling: "raf" },
    );
    await source.click();
    await (await lowFrame).dispose();
    const highFrame2D = page.waitForFunction(
      () =>
        !!document.querySelector(
          '[data-signal-packet="a-to-first-input"][data-signal-value="1"][display="inline"]',
        ),
      undefined,
      { polling: "raf" },
    );
    await source.click();
    await (await highFrame2D).dispose();
    const retainedFrame2D = page.waitForFunction(
      () => {
        const sourceValue = document
          .querySelector('[data-signal-pin="a:o"]')
          ?.getAttribute("data-signal-value");
        const high = document.querySelector(
          '[data-signal-packet="a-to-first-input"][data-signal-value="1"][display="inline"]',
        );
        const low = document.querySelector(
          '[data-signal-packet="a-to-first-input"][data-signal-value="0"][display="inline"]',
        );
        return sourceValue === "0" && high && low
          ? {
              sourceValue,
              values: [
                high.getAttribute("data-signal-value"),
                low.getAttribute("data-signal-value"),
              ],
            }
          : false;
      },
      undefined,
      { polling: "raf" },
    );
    await source.click();
    // Observe an in-flight 1 while the real source and a newer packet have already become 0.
    const observed2D = await retainedFrame2D;
    await info.attach("2d-captured-values", {
      body: JSON.stringify(await observed2D.jsonValue()),
      contentType: "application/json",
    });
    await observed2D.dispose();
    await evidence(page, info, "captured-signal-packets");
    const original = graph(await signalDocument(page));
    await selectView(page, "3D");
    await expect(page.locator(".cs-signal3d-layer")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose()
              .anim,
        ),
      )
      .toBe(false);
    // Traveling atlas text appears only when native zoom makes its 44/64 em readable.
    const stage = await page.locator(".stage").boundingBox();
    await page.mouse.move(stage!.x + stage!.width / 2, stage!.y + stage!.height / 2);
    await page.mouse.wheel(0, -600);
    await graphicsEvidence(page, info, "packet-3d-graphics");
    const switchCenter = await page.evaluate(() =>
      (
        window as unknown as {
          __forge3d: { screenOf(x: number, y: number, height?: number): { x: number; y: number } };
        }
      ).__forge3d.screenOf(2, 1, 0.075),
    );
    // Observe frames before the native action: short-lived glyphs must not depend on host polling speed.
    const highFrame = page.waitForFunction(
      () => {
        const view = (
          window as unknown as { __forge3d?: { signals(): { captured: { binary: string }[] } } }
        ).__forge3d;
        const values = view?.signals().captured.map((packet) => packet.binary) ?? [];
        const sourceValue = document.querySelector(
          '.cs-signal3d-port[data-signal-port="a:out:o"]',
        )?.textContent;
        return sourceValue?.endsWith("1") && values.includes("1") ? { sourceValue, values } : false;
      },
      undefined,
      { polling: "raf" },
    );
    await page.mouse.click(switchCenter.x, switchCenter.y);
    await (await highFrame).dispose();
    const retainedFrame = page.waitForFunction(
      () => {
        const view = (
          window as unknown as { __forge3d?: { signals(): { captured: { binary: string }[] } } }
        ).__forge3d;
        const values = view?.signals().captured.map((packet) => packet.binary) ?? [];
        const sourceValue = document.querySelector(
          '.cs-signal3d-port[data-signal-port="a:out:o"]',
        )?.textContent;
        return sourceValue?.endsWith("0") && values.includes("0") && values.includes("1")
          ? { sourceValue, values }
          : false;
      },
      undefined,
      { polling: "raf" },
    );
    await page.mouse.click(switchCenter.x, switchCenter.y);
    const observed = await retainedFrame;
    await info.attach("3d-captured-values", {
      body: JSON.stringify(await observed.jsonValue()),
      contentType: "application/json",
    });
    await observed.dispose();
    await evidence(page, info, "captured-signal-packets-3d");
    await chooseSignalMode(page, "Hidden", !!info.project.use.hasTouch);
    await expect(layer).toHaveCount(0);
    await expect(page.locator(".cs-signal3d-layer")).toBeHidden();
    await expectNoSignalTraffic(page, "3D");
    expect(graph(await signalDocument(page))).toEqual(original);
  });
});

test.describe("readable motion at overview", () => {
  test.use({ viewport: { width: 1280, height: 720 }, contextOptions: { reducedMotion: "no-preference" } });
  test("the running GPU keeps overview signals readable without a field of tiny sprites", async ({ page }, info) => {
    test.setTimeout(150_000);
    await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue("GPU: XOR shader");
    await openProjectOptions(page);
    await expect(page.getByRole("combobox", { name: "Speed", exact: true })).toHaveValue("250");
    await closeProjectOptions(page);
    await selectView(page, "3D");
    await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose().anim)).toBe(false);
    await openProjectOptions(page);
    await expect.poll(async () => Number(await page.locator('[title="Clock cycles"]').textContent()), { timeout: 20_000 }).toBeGreaterThanOrEqual(512);
    await closeProjectOptions(page);
    await expect(page.getByRole("button", { name: "Signals · On selection", exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { signals(): { labels: number } } }).__forge3d.signals().labels)).toBe(0);
    await expectNoSignalTraffic(page, "3D");
    await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { signals(): { labels: number } } }).__forge3d.signals().labels)).toBeGreaterThan(0);
    const samples = await page.evaluate(async () => {
      type Box = { x: number; y: number; w: number; h: number };
      const view = (window as unknown as { __forge3d: { signals(): { labels: number; words: (Box & { text: string; tilePx: number })[]; labelBoxes: Box[] } } }).__forge3d;
      const samples = [];
      for (let i = 0; i < 8; i++) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        samples.push(view.signals());
      }
      return samples;
    });
    const collide = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
      a.x < b.x + b.w + 7.99 && a.x + a.w + 7.99 > b.x && a.y < b.y + b.h + 7.99 && a.y + a.h + 7.99 > b.y;
    for (const sample of samples) {
      expect(sample.labels).toBeGreaterThan(0);
      for (const [i, word] of sample.words.entries()) {
        expect(word.tilePx).toBeGreaterThanOrEqual(17.99);
        expect(sample.words.slice(i + 1).some((other) => collide(word, other))).toBe(false);
        expect(sample.labelBoxes.some((label) => collide(word, label))).toBe(false);
      }
    }
    const telemetry = info.outputPath("gpu-signal-traffic.json");
    await writeFile(telemetry, JSON.stringify(samples, null, 2));
    await info.attach("gpu-signal-traffic", { path: telemetry, contentType: "application/json" });
    await graphicsEvidence(page, info, "gpu-motion-graphics");
    await evidence(page, info, "gpu-motion-overview");
  });
});

test("gate junction roads show actual AND OR XOR truth and unknown values in every editable view", async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: "gate-junctions.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(junctionLesson())),
  });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(
    "Gate junctions",
  );
  await expectFreshSignalsOn(page);
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);

  const gates = ["and", "or", "xor", "nand"] as const;
  const rules = { and: "both", or: "any", xor: "different", nand: "both" };
  const source = (part: string) => page.locator(`.canvas [data-part="${part}"] .interactive`);
  const observe2D = async (a: string, b: string, outputs: readonly string[]) => {
    // Explicit All mode keeps all four independently observed junctions readable.
    for (const [index, gate] of gates.entries()) {
      const face = page.locator(`[data-gate-junction="${gate}"]`);
      await expect(face).toBeVisible();
      await expect(face).toHaveAttribute("data-junction-rule", rules[gate]);
      await expect(face.locator(`[data-junction-pin="${gate}:i0"]`)).toHaveAttribute(
        "data-junction-value",
        a,
      );
      await expect(face.locator(`[data-junction-pin="${gate}:i1"]`)).toHaveAttribute(
        "data-junction-value",
        b,
      );
      await expect(face.locator("[data-junction-output]")).toHaveAttribute(
        "data-junction-value",
        outputs[index]!,
      );
      await expect(face).toHaveAttribute("data-gate-output", outputs[index]!);
      await expect(face.locator("[data-junction-inversion]")).toHaveCount(gate === "nand" ? 1 : 0);
      expect(await face.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe(
        "none",
      );
    }
  };

  await observe2D("0", "0", ["0", "0", "0", "1"]);
  await source("b").click();
  await observe2D("0", "1", ["0", "1", "1", "1"]);
  await source("a").click();
  await observe2D("1", "1", ["1", "1", "0", "0"]);
  await evidence(page, info, "junction-truth-2d");
  await source("b").click();
  await observe2D("1", "0", ["0", "1", "1", "1"]);

  // Deleting the selected B source removes its actual four connections; no synthetic X is injected.
  await page.keyboard.press("Escape");
  await source("b").click();
  await page.keyboard.press("Delete");
  await expect(page.locator('.canvas [data-part="b"]')).toHaveCount(0);
  await observe2D("1", "X", ["X", "1", "X", "X"]);
  await source("a").click();
  await observe2D("0", "X", ["0", "X", "X", "1"]);
  await evidence(page, info, "junction-unknown-2d");
  const document = () =>
    savedCopies(page, "p_").then((projects) => projects.find((p) => p.name === "Gate junctions"));
  await expect.poll(async () => (await document())?.circuits.main?.wires.length).toBe(4);
  const original = graph((await document())!);

  const observe3D = async (
    a: string,
    outputs: readonly string[],
    b: readonly string[] = gates.map(() => "X"),
  ) => {
    await expect
      .poll(() =>
        page.evaluate(() => {
          const view = (
            window as unknown as {
              __forge3d?: {
                junctions(): {
                  id: string;
                  rule: string;
                  inverted: boolean;
                  inputs: string[];
                  output: string;
                  visible: boolean;
                }[];
              };
            }
          ).__forge3d;
          return view?.junctions().map(({ id, rule, inverted, inputs, output, visible }) => ({
            id,
            rule,
            inverted,
            inputs,
            output,
            visible,
          }));
        }),
      )
      .toEqual(
        gates.map((id, index) => ({
          id,
          rule: rules[id],
          inverted: id === "nand",
          inputs: [a, b[index]!],
          output: outputs[index],
          visible: true,
        })),
      );
    for (const [index, gate] of gates.entries()) {
      await expect(page.locator(`[data-junction-part="${gate}"]`)).toHaveAttribute(
        "aria-label",
        new RegExp(`i0 ${a}, i1 ${b[index]}.*→ o ${outputs[index]}`),
      );
      if (gate === "nand")
        await expect(page.locator(`[data-junction-part="${gate}"]`)).toHaveAttribute(
          "aria-label",
          /Then invert/,
        );
    }
  };

  await selectView(page, "2.5D");
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible();
  if (page.viewportSize()!.width === 1024) {
    // The narrower desktop rail intentionally fits below the close-detail threshold; zoom to read.
    const stage = await page.locator(".stage").boundingBox();
    await page.mouse.move(stage!.x + stage!.width / 2, stage!.y + stage!.height / 2);
    await page.mouse.wheel(0, -400);
  }
  await observe3D("0", ["0", "X", "X", "1"]);
  await evidence(page, info, "junction-unknown-25d");
  await selectView(page, "3D");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose()
            .anim,
      ),
    )
    .toBe(false);
  // The ordinary source-click regression stays On selection, independent of the global truth proof.
  await chooseSignalMode(page, "On selection", !!info.project.use.hasTouch);
  const switchCenter = await page.evaluate(() =>
    (
      window as unknown as {
        __forge3d: {
          screenOf(x: number, y: number, height?: number): { x: number; y: number };
        };
      }
    ).__forge3d.screenOf(2, 2, 0.075),
  );
  await page.mouse.click(switchCenter.x, switchCenter.y);
  // Source selection shows only the receiving inputs and real results. Full road
  // explanations belong to an explicitly selected gate or deliberate All mode.
  await expect(page.locator("[data-junction-part]:not([hidden])")).toHaveCount(0);
  for (const [index, gate] of gates.entries()) {
    await expect(page.locator(`[data-signal-port="${gate}:in:i0"]:visible`)).toHaveText("A 1");
    await expect(page.locator(`[data-signal-port="${gate}:out:o"]:visible`)).toHaveText(`Y ${["X", "1", "X", "X"][index]}`);
    await expect(page.locator(`[data-signal-port="${gate}:in:i1"]:visible`)).toHaveCount(0);
  }
  await evidence(page, info, "junction-unknown-3d");
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
  await observe3D("1", ["X", "1", "X", "X"]);
  // The inset roads do not intercept the renderer's real pin raycast and wiring gesture.
  const from = await projectedPin(page, "a", "o");
  const to = await projectedPin(page, "and", "i1");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await document())?.circuits.main?.wires.length).toBe(5);
  await observe3D("1", ["1", "1", "X", "X"], ["1", "X", "X", "X"]);
  await page.keyboard.press("ControlOrMeta+Z");
  await expect.poll(async () => (await document())?.circuits.main?.wires.length).toBe(4);
  await observe3D("1", ["X", "1", "X", "X"]);
  expect(graph((await document())!)).toEqual(original);
  await chooseSignalMode(page, "Hidden", !!info.project.use.hasTouch);
  await expect(page.locator(".cs-junction3d-semantics")).toBeHidden();
  await expectNoSignalTraffic(page, "3D");
  expect(graph((await document())!)).toEqual(original);
});
