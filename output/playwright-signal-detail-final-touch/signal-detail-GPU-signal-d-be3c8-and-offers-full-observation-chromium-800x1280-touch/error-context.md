# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-detail.spec.ts >> GPU signal detail keeps overview readable, reveals exact context and offers full observation
- Location: e2e/signal-detail.spec.ts:52:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: locator.tap: Test timeout of 240000ms exceeded.
Call log:
  - waiting for getByRole('dialog', { name: 'Signal detail', exact: true }).locator('label').filter({ has: getByRole('dialog', { name: 'Signal detail', exact: true }).getByRole('radio', { name: 'Contextual', exact: true }) })

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: "GPU: XOR shader"
    - group "View" [ref=e13]:
      - button "Schematic" [pressed] [ref=e14] [cursor=pointer]: Schematic 1
      - button "2.5D" [ref=e18] [cursor=pointer]
      - button "3D" [ref=e23] [cursor=pointer]
      - button "Board preview" [ref=e27] [cursor=pointer]
      - generic [ref=e33]:
        - 'button "Signal detail: Contextual" [expanded] [ref=e34] [cursor=pointer]':
          - generic [ref=e35]: "01"
          - generic [ref=e36]: Signals Auto
        - dialog [ref=e37]:
          - generic [ref=e38]:
            - strong [ref=e39]: Signal detail
            - button "Close signal detail" [ref=e40] [cursor=pointer]
          - group "Signal detail" [ref=e43]:
            - generic [ref=e44] [cursor=pointer]:
              - radio "Contextual" [checked] [active] [ref=e45]
              - generic [ref=e46]:
                - strong [ref=e47]: Contextual
                - generic [ref=e48]: Nearby values when you select. Small circuits stay fully explained.
            - generic [ref=e49] [cursor=pointer]:
              - radio "All available values" [ref=e50]
              - generic [ref=e51]:
                - strong [ref=e52]: All available values
                - generic [ref=e53]: Values across the view, arranged for readability. Selection gets priority.
            - generic [ref=e54] [cursor=pointer]:
              - radio "Hidden" [ref=e55]
              - generic [ref=e56]:
                - strong [ref=e57]: Hidden
                - generic [ref=e58]: Keep circuit colours; hide extra values and signal tokens.
      - button "Circuit navigator" [ref=e59] [cursor=pointer]
    - generic [ref=e63]:
      - button "Show panels" [ref=e64] [cursor=pointer]:
        - generic [ref=e67]: Panels
      - group "Simulation" [ref=e68]:
        - button "Run" [ref=e69] [cursor=pointer]
        - button "Step" [ref=e72] [cursor=pointer]
        - 'button "Slow motion: one gate delay at a time" [ref=e75] [cursor=pointer]'
      - button "Project options" [ref=e82] [cursor=pointer]:
        - generic [ref=e87]: Project
  - main [ref=e88]:
    - img [ref=e90]:
      - generic [ref=e91]:
        - generic [ref=e92]: 1 · Scan positions
        - generic [ref=e95]: 2 · Compute colour
        - generic [ref=e98]: 3 · Store pixels
        - generic [ref=e101]: Try AND instead of XOR.
        - generic [ref=e104]: clk
        - generic [ref=e111]:
          - generic [ref=e114]:
            - generic [ref=e116]:
              - generic: CTR
              - generic: "0x25"
            - generic [ref=e117]: en
            - generic [ref=e119]: clr
            - generic [ref=e120]: Q
            - generic [ref=e121]: max
          - generic: raster
        - generic [ref=e125]:
          - generic [ref=e127]: "0"
          - generic [ref=e129]: "1"
          - generic [ref=e131]: "2"
          - generic [ref=e133]: "3"
          - generic [ref=e135]: "4"
          - generic [ref=e137]: "5"
          - generic [ref=e139]: "6"
          - generic [ref=e141]: "7"
        - generic [ref=e143]:
          - generic [ref=e146]:
            - generic [ref=e148]: "0"
            - generic [ref=e150]: "1"
            - generic [ref=e152]: "2"
            - generic [ref=e154]: "3"
          - generic: X
        - generic [ref=e156]:
          - generic [ref=e159]:
            - generic [ref=e161]: "0"
            - generic [ref=e163]: "1"
            - generic [ref=e165]: "2"
            - generic [ref=e167]: "3"
          - generic: "Y"
        - generic [ref=e169]:
          - generic [ref=e170]: XOR4
          - generic: shader
        - generic [ref=e180]:
          - generic [ref=e182]: "0"
          - generic [ref=e184]: "1"
          - generic [ref=e186]: "2"
          - generic [ref=e188]: "3"
        - generic [ref=e190]:
          - generic [ref=e193]:
            - generic [ref=e195]: "0"
            - generic [ref=e197]: "1"
            - generic [ref=e199]: "2"
          - generic: RGB
        - generic [ref=e204]:
          - generic [ref=e239]: X
          - generic [ref=e240]: "Y"
          - generic [ref=e241]: C
          - generic [ref=e242]: WE
        - group "Signal values":
          - generic: Select a component or wire for nearby signal values.
    - group "Commands" [ref=e329]:
      - button "Select" [pressed] [ref=e330] [cursor=pointer]
      - button "Hand" [ref=e334] [cursor=pointer]
      - button "Wire" [ref=e341] [cursor=pointer]
      - button "Add part" [ref=e348] [cursor=pointer]
      - button "Undo" [disabled] [ref=e353]
      - button "Redo" [disabled] [ref=e357]
      - button "Zoom out" [ref=e362] [cursor=pointer]
      - button "Zoom to fit" [ref=e364] [cursor=pointer]: 63%
      - button "Zoom in" [ref=e365] [cursor=pointer]
    - button "🎯 1" [ref=e368] [cursor=pointer]
  - generic [ref=e370]:
    - button "Timeline" [ref=e371] [cursor=pointer]
    - button "Truth table" [ref=e374] [cursor=pointer]
    - button "Verilog" [ref=e378] [cursor=pointer]
```

# Test source

```ts
  1   | import { copyFile, mkdir } from "node:fs/promises";
  2   | import { resolve } from "node:path";
  3   | import { expect, test, type Page, type TestInfo } from "@playwright/test";
  4   | import { partBounds } from "../src/model/geometry";
  5   | import type { Project } from "../src/model/types";
  6   | 
  7   | test.use({ actionTimeout: 20_000 });
  8   | 
  9   | interface View3D {
  10  |   screenOf(x: number, y: number, height?: number): { x: number; y: number };
  11  |   pose(): { anim: boolean; t: number[]; dir: number[]; vh: number };
  12  |   signals(): { words: unknown[]; enabled: boolean };
  13  | }
  14  | async function observe(page: Page) {
  15  |   return page.evaluate(async () => {
  16  |     const browser = window as Window & { signalDetailModule?: string };
  17  |     const source = browser.signalDetailModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
  18  |     const { editor, engine } = await import(source);
  19  |     const state = editor.get(), project = state.project as Project;
  20  |     const shader = project.circuits[state.active]!.parts.find((part) => part.label === "shader")!;
  21  |     return { project, past: state.past.length, future: state.future.length, selection: state.selection as string[], camera: state.camera,
  22  |       shader: { id: shader.id, ...engine.value(engine.netAt(shader.id, "o", "out"), 4) },
  23  |       runtime: { ticks: engine.ticks, version: engine.version, v: [...engine.v], u: [...engine.u], history: engine.history,
  24  |         states: engine.nodes.map((node: { key: string; state: Record<string, unknown> }) => ({ key: node.key, state: node.state })) } };
  25  |   });
  26  | }
  27  | const settle3D = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
  28  | const pose = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  29  | const trigger = (page: Page) => page.getByRole("button", { name: /^Signal detail:/ });
  30  | const count = (page: Page, mode: string) => page.locator(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:visible").count();
  31  | async function activate(page: Page, touch: boolean, control: ReturnType<Page["getByRole"]>) {
  32  |   if (touch) await control.tap(); else await control.click();
  33  | }
  34  | async function choose(page: Page, touch: boolean, mode: string) {
  35  |   await activate(page, touch, trigger(page));
  36  |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
> 37  |   await expect(dialog).toBeVisible();
      |                                                                   ^ Error: locator.tap: Test timeout of 240000ms exceeded.
  38  |   const radio = dialog.getByRole("radio", { name: mode, exact: true });
  39  |   if (touch) await dialog.locator("label").filter({ has: radio }).tap(); else await radio.check();
  40  |   await expect(radio).toBeChecked();
  41  |   if (touch) await dialog.getByRole("button", { name: "Close signal detail", exact: true }).tap();
  42  |   else { await radio.focus(); await page.keyboard.press("Escape"); await expect(trigger(page)).toBeFocused(); }
  43  |   await expect(dialog).toBeHidden();
  44  | }
  45  | async function evidence(page: Page, info: TestInfo, name: string) {
  46  |   await page.mouse.move(0, 0);
  47  |   const path = info.outputPath(`${name}.png`);
  48  |   await page.screenshot({ path }); await info.attach(name, { path, contentType: "image/png" });
  49  |   const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  50  |   await mkdir(directory, { recursive: true });
  51  |   await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
  52  | }
  53  | 
  54  | test("GPU signal detail keeps overview readable, reveals exact context and offers full observation", async ({ page }, info) => {
  55  |   test.setTimeout(240_000);
  56  |   const touch = !!info.project.use.hasTouch, errors: string[] = [];
  57  |   page.on("pageerror", (error) => errors.push(error.message));
  58  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  59  |   await page.goto("/");
  60  |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  61  |   await expect(trigger(page)).toHaveAttribute("aria-label", "Signal detail: Contextual");
  62  |   await page.getByRole("button", { name: "Pause", exact: true }).click();
  63  |   for (const mode of ["Schematic", "2.5D", "3D"]) {
  64  |     await page.getByRole("button", { name: mode, exact: true }).click();
  65  |     await choose(page, touch, "Contextual");
  66  |     if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
  67  |     else {
  68  |       const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
  69  |       await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click(); await settle3D(page);
  70  |     }
  71  |     const canvas = page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas");
  72  |     const box = (await canvas.boundingBox())!;
  73  |     await page.mouse.click(box.x + 12, box.y + 12);
  74  |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  75  |     await expect.poll(() => count(page, mode)).toBe(0);
  76  |     const original = await observe(page), camera = mode === "Schematic" ? null : await pose(page);
  77  |     const key = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
  78  |     await evidence(page, info, `signal-detail-${key}-contextual`);
  79  |     await choose(page, touch, "All available values");
  80  |     await expect.poll(() => count(page, mode)).toBeGreaterThan(6);
  81  |     await evidence(page, info, `signal-detail-${key}-all`);
  82  |     const all = await observe(page);
  83  |     expect(all.runtime).toEqual(original.runtime); expect(all.project).toEqual(original.project);
  84  |     expect(all.past).toBe(original.past); expect(all.future).toBe(original.future); expect(all.camera).toEqual(original.camera);
  85  |     if (camera) {
  86  |       const after = await pose(page);
  87  |       expect(after.vh).toBeCloseTo(camera.vh, 8);
  88  |       after.t.forEach((value, index) => expect(value).toBeCloseTo(camera.t[index]!, 8));
  89  |       after.dir.forEach((value, index) => expect(value).toBeCloseTo(camera.dir[index]!, 8));
  90  |     }
  91  |     await choose(page, touch, "Contextual");
  92  |     const shader = original.project.circuits[original.project.main]!.parts.find((part) => part.id === original.shader.id)!;
  93  |     const bounds = partBounds(shader, original.project);
  94  |     const center = mode === "Schematic" ? await page.locator(`.canvas [data-part="${shader.id}"] .cv-lift`).boundingBox() : null;
  95  |     const at = center ? { x: center.x + center.width / 2, y: center.y + center.height / 2 }
  96  |       : await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  97  |     if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  98  |     await expect.poll(async () => (await observe(page)).selection).toContain(shader.id);
  99  |     const binary = Array.from({ length: 4 }, (_, index) => original.shader.u >>> (3 - index) & 1 ? "X" : String(original.shader.v >>> (3 - index) & 1)).join("");
  100 |     if (mode === "Schematic") await expect(page.locator(`[data-signal-pin="${shader.id}:o"]`)).toHaveAttribute("data-signal-value", binary);
  101 |     else await expect(page.locator(`[data-signal-port="${shader.id}:out:o"]:visible`)).toHaveText(`Y ${binary}`);
  102 |     await evidence(page, info, `signal-detail-${key}-selected`);
  103 |     expect((await observe(page)).runtime).toEqual(original.runtime);
  104 |     // Resume the unselected Contextual overview: this must remain a live machine.
  105 |     await page.mouse.click(box.x + 12, box.y + 12);
  106 |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  107 |     await page.emulateMedia({ reducedMotion: "no-preference" });
  108 |     await page.getByRole("button", { name: "Run", exact: true }).click();
  109 |     await expect.poll(async () => (await observe(page)).runtime.ticks, { timeout: 20_000 }).toBeGreaterThan(original.runtime.ticks);
  110 |     // Physical3D words retain the existing18px tile floor. The fitted GPU is below
  111 |     // that readable scale; keep the guard and inspect transport after a real zoom.
  112 |     if (mode !== "Schematic") for (let step = 0; step < 3; step++) {
  113 |       await page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Zoom in", exact: true }).click();
  114 |       await settle3D(page);
  115 |     }
  116 |     await expect.poll(async () => mode === "Schematic" ? page.locator('[data-signal-packet][display="inline"]').count()
  117 |       : page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().words.length), { timeout: 20_000 }).toBeGreaterThan(0);
  118 |     const liveWords = mode === "Schematic" ? await page.locator('[data-signal-packet][display="inline"]').count()
  119 |       : await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().words.length);
  120 |     expect(liveWords).toBeLessThanOrEqual(12);
  121 |     await evidence(page, info, `signal-detail-${key}-live`);
  122 |     await page.getByRole("button", { name: "Pause", exact: true }).click();
  123 |     await page.emulateMedia({ reducedMotion: "reduce" });
  124 |     const after = await observe(page);
  125 |     expect(after.project).toEqual(original.project); expect(after.past).toBe(original.past); expect(after.future).toBe(original.future);
  126 |   }
  127 |   // Compact inspector is deliberately open below the header; the disclosure must stay above it.
  128 |   await page.setViewportSize({ width: 320, height: 740 });
  129 |   const panels = page.getByRole("button", { name: "Show panels", exact: true });
  130 |   if (await panels.isVisible()) await panels.click();
  131 |   await trigger(page).click();
  132 |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  133 |   await expect(dialog).toBeVisible();
  134 |   const rect = (await dialog.boundingBox())!;
  135 |   expect(rect.x).toBeGreaterThanOrEqual(8); expect(rect.x + rect.width).toBeLessThanOrEqual(312);
  136 |   expect(await dialog.getByRole("radio", { name: "All available values", exact: true }).evaluate((input) => {
  137 |     const label = input.closest("label")!, r = label.getBoundingClientRect();
```