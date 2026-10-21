# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-selection-scope.spec.ts >> selected GPU gate shows only its own three values and one Inspector explanation across views
- Location: e2e/signal-selection-scope.spec.ts:56:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Array [
    "n_9xsoi6j:i0",
    "n_9xsoi6j:i1",
-   "n_9xsoi6j:o",
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: "GPU: XOR shader"
    - generic [ref=e12]:
      - 'button "View: 2D" [ref=e14] [cursor=pointer]':
        - generic [ref=e15]: View
        - strong [ref=e16]: 2D
      - 'button "Signal detail: Contextual" [ref=e20] [cursor=pointer]':
        - generic [ref=e21]: "01"
        - generic [ref=e22]: Signals Auto
      - button "Analyze" [ref=e24] [cursor=pointer]
    - generic [ref=e28]:
      - group "Simulation" [ref=e29]:
        - button "Run" [ref=e30] [cursor=pointer]: Run ⇧Space
      - button "Project options" [ref=e35] [cursor=pointer]:
        - generic [ref=e40]: Project
  - main [ref=e41]:
    - generic [ref=e42]:
      - generic [ref=e43]:
        - tablist "Workbench panel" [ref=e44]:
          - tab "Parts" [ref=e45] [cursor=pointer]
          - tab "Inspect" [selected] [ref=e46] [cursor=pointer]
        - button "Close panel" [ref=e47] [cursor=pointer]
      - tabpanel "Inspect" [ref=e51]:
        - complementary [ref=e52]:
          - generic [ref=e53]:
            - generic [ref=e54]:
              - img [ref=e56]:
                - generic [ref=e57]: XOR
              - generic [ref=e62]:
                - heading "shader" [level=3] [ref=e63]
                - paragraph [ref=e64]: XOR
            - region [ref=e65]:
              - generic [ref=e66]:
                - heading "Live signals" [level=4] [ref=e67]
                - combobox "Signal value format" [ref=e68]:
                  - option "Auto" [selected]
                  - option "Binary"
                  - option "Hex"
                  - option "Decimal"
              - paragraph [ref=e69]: Outputs 1 when the two inputs differ. Applies separately to each bit position.
              - code [ref=e70]: 0100 XOR 0001 → 0101
              - list [ref=e71]:
                - listitem [ref=e72]:
                  - generic [ref=e73]:
                    - generic [ref=e74]:
                      - strong [ref=e75]: A
                      - generic [ref=e76]: Input · 4 bits
                    - status "shader A value" [ref=e77]: "0100"
                - listitem [ref=e78]:
                  - generic [ref=e79]:
                    - generic [ref=e80]:
                      - strong [ref=e81]: B
                      - generic [ref=e82]: Input · 4 bits
                    - status "shader B value" [ref=e83]: "0001"
                - listitem [ref=e84]:
                  - generic [ref=e85]:
                    - generic [ref=e86]:
                      - strong [ref=e87]: "Y"
                      - generic [ref=e88]: Output · 4 bits
                    - status "shader Y value" [ref=e89]: "0101"
              - group [ref=e90]:
                - generic "Trace connections" [ref=e91] [cursor=pointer]
            - group [ref=e92]:
              - generic "Component settings" [ref=e93] [cursor=pointer]
              - option "NOT"
              - option "Buffer"
              - option "AND"
              - option "OR"
              - option "NAND"
              - option "NOR"
              - option "XOR" [selected]
              - option "XNOR"
              - option "Splitter"
              - option "Merger"
              - option "Multiplexer"
              - option "Demultiplexer"
              - option "Decoder"
              - option "Adder"
              - option "Comparator"
              - option "D Flip-Flop"
              - option "Register"
              - option "Counter"
              - option "RAM"
              - option "ROM"
    - img [ref=e95]:
      - generic [ref=e96]:
        - generic [ref=e97]: 1 · Scan positions
        - generic [ref=e100]: 2 · Compute colour
        - generic [ref=e103]: 3 · Store pixels
        - generic [ref=e106]: Try AND instead of XOR.
        - generic [ref=e109]: clk
        - generic [ref=e116]:
          - generic [ref=e119]:
            - generic [ref=e121]:
              - generic: CTR
              - generic: "0x14"
            - generic [ref=e122]: en
            - generic [ref=e124]: clr
            - generic [ref=e125]: Q
            - generic [ref=e126]: max
          - generic: raster
        - generic [ref=e130]:
          - generic [ref=e132]: "0"
          - generic [ref=e134]: "1"
          - generic [ref=e136]: "2"
          - generic [ref=e138]: "3"
          - generic [ref=e140]: "4"
          - generic [ref=e142]: "5"
          - generic [ref=e144]: "6"
          - generic [ref=e146]: "7"
        - generic [ref=e148]:
          - generic [ref=e151]:
            - generic [ref=e153]: "0"
            - generic [ref=e155]: "1"
            - generic [ref=e157]: "2"
            - generic [ref=e159]: "3"
          - generic: X
        - generic [ref=e161]:
          - generic [ref=e164]:
            - generic [ref=e166]: "0"
            - generic [ref=e168]: "1"
            - generic [ref=e170]: "2"
            - generic [ref=e172]: "3"
          - generic: "Y"
        - generic [ref=e174]:
          - generic [ref=e175]: XOR4
          - generic: shader
        - generic [ref=e185]:
          - generic [ref=e187]: "0"
          - generic [ref=e189]: "1"
          - generic [ref=e191]: "2"
          - generic [ref=e193]: "3"
        - generic [ref=e195]:
          - generic [ref=e198]:
            - generic [ref=e200]: "0"
            - generic [ref=e202]: "1"
            - generic [ref=e204]: "2"
          - generic: RGB
        - generic [ref=e209]:
          - generic [ref=e229]: X
          - generic [ref=e230]: "Y"
          - generic [ref=e231]: C
          - generic [ref=e232]: WE
        - group "Signal values":
          - generic:
            - 'img "shader i0: 0100"':
              - generic: "0100"
            - 'img "shader i1: 0001"':
              - generic: "0001"
    - group "Commands" [ref=e319]:
      - button "Select" [pressed] [ref=e320] [cursor=pointer]
      - button "Hand" [ref=e324] [cursor=pointer]
      - button "Wire" [ref=e331] [cursor=pointer]
      - button "Add part" [ref=e338] [cursor=pointer]
      - button "Undo" [disabled] [ref=e343]
      - button "Redo" [disabled] [ref=e348]
      - button "Zoom out" [ref=e354] [cursor=pointer]
      - button "Zoom to fit" [ref=e356] [cursor=pointer]: 63%
      - button "Zoom in" [ref=e357] [cursor=pointer]
    - button "🎯 1" [ref=e360] [cursor=pointer]
```

# Test source

```ts
  1   | import { copyFile, mkdir } from "node:fs/promises";
  2   | import { resolve } from "node:path";
  3   | import { expect, test, type Page, type TestInfo } from "@playwright/test";
  4   | import { partBounds } from "../src/model/geometry";
  5   | import type { Project } from "../src/model/types";
  6   | import { buildScene } from "../src/canvas/scene";
  7   | import { cameraAction, selectView } from "./editor-controls";
  8   | import { chooseSignalMode } from "./signal-modes";
  9   | 
  10  | test.use({ actionTimeout: 20_000 });
  11  | 
  12  | interface View3D { screenOf(x: number, y: number, height?: number): { x: number; y: number }; pose(): { anim: boolean; t: number[]; dir: number[]; vh: number } }
  13  | async function observe(page: Page) {
  14  |   return page.evaluate(async () => {
  15  |     const browser = window as Window & { signalScopeModule?: string };
  16  |     const source = browser.signalScopeModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
  17  |     const { editor, engine } = await import(source);
  18  |     const state = editor.get();
  19  |     return { project: state.project as Project, selection: state.selection as string[], past: state.past.length, future: state.future.length, camera: state.camera,
  20  |       runtime: { ticks: engine.ticks, v: [...engine.v], u: [...engine.u], version: engine.version, history: engine.history, states: engine.nodes.map((node: { state: Record<string, unknown> }) => node.state) },
  21  |       input: engine.getInput("a"), result: engine.value(engine.netAt("gate", "o", "out"), 1) };
  22  |   });
  23  | }
  24  | const settle = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
  25  | async function tap(page: Page, info: TestInfo, at: { x: number; y: number }) {
  26  |   if (info.project.use.hasTouch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  27  | }
  28  | async function fit(page: Page, info: TestInfo, mode: string) {
  29  |   if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
  30  |   else { await cameraAction(page, "Fit circuit", !!info.project.use.hasTouch); await settle(page); }
  31  | }
  32  | async function partPoint(page: Page, mode: string, project: Project, id: string) {
  33  |   if (mode === "Schematic") {
  34  |     const body = (await page.locator(`.canvas [data-part="${id}"] .cv-lift`).boundingBox())!;
  35  |     return { x: body.x + body.width / 2, y: body.y + body.height / 2 };
  36  |   }
  37  |   const part = project.circuits[project.main]!.parts.find((candidate) => candidate.id === id)!;
  38  |   const bounds = partBounds(part, project);
  39  |   return page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  40  | }
  41  | async function keys(page: Page, mode: string) {
  42  |   const attribute = mode === "Schematic" ? "data-signal-pin" : "data-signal-port";
  43  |   return page.locator(`${mode === "Schematic" ? "" : ".cs-signal3d-port"}[${attribute}]:visible`).evaluateAll((elements, name) => elements.map((element) => element.getAttribute(name)!).sort(), attribute);
  44  | }
  45  | const portKey = (mode: string, part: string, dir: string, pin: string) => mode === "Schematic" ? `${part}:${pin}` : `${part}:${dir}:${pin}`;
  46  | const value = (page: Page, mode: string, part: string, dir: string, pin: string) => page.locator(`[${mode === "Schematic" ? "data-signal-pin" : "data-signal-port"}="${portKey(mode, part, dir, pin)}"]:visible`);
  47  | async function capture(page: Page, info: TestInfo, name: string) {
  48  |   await page.mouse.move(0, 0);
  49  |   const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  50  |   await info.attach(name, { path, contentType: "image/png" });
  51  |   const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  52  |   await mkdir(directory, { recursive: true });
  53  |   await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
  54  | }
  55  | 
  56  | test("selected GPU gate shows only its own three values and one Inspector explanation across views", async ({ page }, info) => {
  57  |   test.setTimeout(150_000);
  58  |   const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  59  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  60  |   await page.goto("/");
  61  |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  62  |   await page.getByRole("button", { name: "Pause", exact: true }).click();
  63  |   const baseline = await observe(page), shader = baseline.project.circuits[baseline.project.main]!.parts.find((part) => part.label === "shader")!;
  64  |   for (const mode of ["Schematic", "2.5D", "3D"] as const) {
  65  |     await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
  66  |     await tap(page, info, await partPoint(page, mode, baseline.project, shader.id));
  67  |     await expect.poll(async () => (await observe(page)).selection).toEqual([shader.id]);
  68  |     await expect(page.locator(".editor")).toHaveAttribute("data-inspected-parts", shader.id);
> 69  |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, shader.id, "in", "i0"), portKey(mode, shader.id, "in", "i1"), portKey(mode, shader.id, "out", "o")].sort());
      |                                               ^ Error: expect(received).toEqual(expected) // deep equality
  70  |     await expect(page.locator("[data-signal-observed-equation]:visible")).toHaveCount(1);
  71  |     await expect(page.locator(mode === "Schematic" ? "[data-signal-equation]" : ".cs-signal3d-equation:visible")).toHaveCount(0);
  72  |     const state = await observe(page);
  73  |     expect(state.runtime).toEqual(baseline.runtime); expect(state.project).toEqual(baseline.project);
  74  |     expect(state.past).toBe(baseline.past); expect(state.future).toBe(baseline.future);
  75  |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-gate`);
  76  |     if (mode === "3D") {
  77  |       const pose = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  78  |       await page.getByRole("button", { name: "Close panel", exact: true }).click();
  79  |       await expect(page.locator(".editor")).not.toHaveAttribute("data-inspected-parts");
  80  |       await expect(page.locator(".cs-signal3d-equation:visible")).toHaveCount(1);
  81  |       await expect.poll(() => keys(page, mode)).toHaveLength(3);
  82  |       const after = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  83  |       expect(after.vh).toBeCloseTo(pose.vh, 8);
  84  |       after.t.forEach((value, index) => expect(value).toBeCloseTo(pose.t[index]!, 8));
  85  |       after.dir.forEach((value, index) => expect(value).toBeCloseTo(pose.dir[index]!, 8));
  86  |       await chooseSignalMode(page, "All available values", !!info.project.use.hasTouch);
  87  |       await expect.poll(() => keys(page, mode).then((visible) => visible.length)).toBeGreaterThan(3);
  88  |       expect((await observe(page)).runtime).toEqual(baseline.runtime);
  89  |     }
  90  |   }
  91  |   expect(errors).toEqual([]);
  92  | });
  93  | 
  94  | const fixture: Project = { id: "signal-scope-effects", name: "One thing at a time", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
  95  |   { id: "a", kind: "switch", label: "Signal", x: 0, y: 9, rot: 0, props: {} },
  96  |   { id: "gate", kind: "or", label: "Either input", x: 17, y: 8, rot: 0, props: {} },
  97  |   { id: "lamp", kind: "led", label: "Result", x: 36, y: 9, rot: 0, props: {} },
  98  |   { id: "number", kind: "number", label: "Word", x: 0, y: -5, rot: 0, props: { bits: 4 } },
  99  |   { id: "split", kind: "split", label: "Bits", x: 21, y: -7, rot: 0, props: { bits: 4 } },
  100 | ], wires: [
  101 |   { id: "input", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
  102 |   { id: "result", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
  103 |   { id: "word", from: { part: "number", pin: "o" }, to: { part: "split", pin: "i" } },
  104 | ] } } };
  105 | 
  106 | test("source selection shows immediate real consequences and wire selection only its exact endpoints", async ({ page }, info) => {
  107 |   test.setTimeout(150_000);
  108 |   const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  109 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  110 |   await page.goto("/");
  111 |   const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).click();
  112 |   await (await chooser).setFiles({ name: "signal-scope.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  113 |   const baseline = await observe(page);
  114 |   const route = buildScene(fixture.circuits.main!, fixture).wireById.get("word")!;
  115 |   const segment = route.pts.slice(1).map((point, index) => ({ a: route.pts[index]!, b: point })).sort((a, b) => Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y) - Math.hypot(a.b.x - a.a.x, a.b.y - a.a.y))[0]!;
  116 |   const midpoint = { x: (segment.a.x + segment.b.x) / 2, y: (segment.a.y + segment.b.y) / 2 };
  117 |   for (const mode of ["Schematic", "2.5D", "3D"] as const) {
  118 |     await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
  119 |     // Ordinary switch use selects and changes the real input immediately.
  120 |     await tap(page, info, await partPoint(page, mode, fixture, "a"));
  121 |     await expect.poll(async () => (await observe(page)).input).toBe(1);
  122 |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "a", "out", "o"), portKey(mode, "gate", "in", "i0"), portKey(mode, "gate", "out", "o")].sort());
  123 |     if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "1");
  124 |     else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y 1");
  125 |     expect((await observe(page)).result).toEqual({ v: 1, u: 0 });
  126 |     await expect(page.locator("[data-gate-junction], [data-junction-part]")).toHaveCount(0);
  127 |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-source`);
  128 |     await tap(page, info, await partPoint(page, mode, fixture, "a"));
  129 |     await expect.poll(async () => (await observe(page)).input).toBe(0);
  130 |     expect((await observe(page)).result.u).toBe(1);
  131 |     if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "X");
  132 |     else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y X");
  133 |     // This wire reaches a splitter: none of its four unrelated outputs may appear.
  134 |     const at = mode === "Schematic" ? await page.locator(".canvas.cv-top").evaluate((canvas, point) => {
  135 |       const rect = canvas.getBoundingClientRect();
  136 |       return { x: rect.x + (point.x * 10 - point.camera.x) * point.camera.zoom, y: rect.y + (point.y * 10 - point.camera.y) * point.camera.zoom };
  137 |     }, { ...midpoint, camera: (await observe(page)).camera }) : await page.evaluate((point) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(point.x, point.y, .028), midpoint);
  138 |     await tap(page, info, at);
  139 |     await expect.poll(async () => (await observe(page)).selection).toEqual(["word"]);
  140 |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "number", "out", "o"), portKey(mode, "split", "in", "i")].sort());
  141 |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-wire`);
  142 |     const after = await observe(page);
  143 |     expect(after.project).toEqual(baseline.project); expect(after.past).toBe(baseline.past); expect(after.future).toBe(baseline.future);
  144 |   }
  145 |   expect(errors).toEqual([]);
  146 | });
  147 | 
```