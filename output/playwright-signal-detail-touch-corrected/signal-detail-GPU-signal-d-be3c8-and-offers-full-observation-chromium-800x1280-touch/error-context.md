# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-detail.spec.ts >> GPU signal detail keeps overview readable, reveals exact context and offers full observation
- Location: e2e/signal-detail.spec.ts:54:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0

Call Log:
- Timeout 20000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: "GPU: XOR shader"
    - group "View" [ref=e13]:
      - button "Schematic" [ref=e14] [cursor=pointer]
      - button "2.5D" [pressed] [ref=e18] [cursor=pointer]
      - button "3D" [ref=e23] [cursor=pointer]
      - button "Board preview" [ref=e27] [cursor=pointer]
      - 'button "Signal detail: Contextual" [ref=e34] [cursor=pointer]':
        - generic [ref=e35]: "01"
        - generic [ref=e36]: Signals Auto
      - button "Circuit navigator" [ref=e37] [cursor=pointer]
    - generic [ref=e41]:
      - button "Show panels" [ref=e42] [cursor=pointer]:
        - generic [ref=e45]: Panels
      - group "Simulation" [ref=e46]:
        - button "Pause" [ref=e47] [cursor=pointer]
        - button "Step" [ref=e51] [cursor=pointer]
        - 'button "Slow motion: one gate delay at a time" [ref=e54] [cursor=pointer]'
      - button "Project options" [ref=e61] [cursor=pointer]:
        - generic [ref=e66]: Project
  - main [ref=e67]:
    - generic [ref=e68]:
      - group "Camera" [ref=e71]:
        - button "Fit circuit" [ref=e72] [cursor=pointer]:
          - generic [ref=e75]: Fit
        - button "Fit selection" [disabled] [ref=e76]
        - button "Zoom out" [ref=e80] [cursor=pointer]
        - button "Zoom in" [active] [ref=e82] [cursor=pointer]
        - button "Reset view angle" [ref=e86] [cursor=pointer]
      - status: Select a component or wire for nearby signal values.
      - status:
        - generic: 2.5D
        - generic: drag a pin to wire · drag floor to pan
        - generic: ·two fingers rotate · pinch to zoom
  - generic [ref=e91]:
    - button "Timeline" [ref=e92] [cursor=pointer]
    - button "Truth table" [ref=e95] [cursor=pointer]
    - button "Verilog" [ref=e99] [cursor=pointer]
```

# Test source

```ts
  17  |     const browser = window as Window & { signalDetailModule?: string };
  18  |     const source = browser.signalDetailModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
  19  |     const { editor, engine } = await import(source);
  20  |     const state = editor.get(), project = state.project as Project;
  21  |     const shader = project.circuits[state.active]!.parts.find((part) => part.label === "shader")!;
  22  |     return { project, past: state.past.length, future: state.future.length, selection: state.selection as string[], camera: state.camera,
  23  |       shader: { id: shader.id, ...engine.value(engine.netAt(shader.id, "o", "out"), 4) },
  24  |       runtime: { ticks: engine.ticks, version: engine.version, v: [...engine.v], u: [...engine.u], history: engine.history,
  25  |         states: engine.nodes.map((node: { key: string; state: Record<string, unknown> }) => ({ key: node.key, state: node.state })) } };
  26  |   });
  27  | }
  28  | const settle3D = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
  29  | const pose = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  30  | const trigger = (page: Page) => page.getByRole("button", { name: /^Signal detail:/ });
  31  | const count = (page: Page, mode: string) => page.locator(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:visible").count();
  32  | async function activate(page: Page, touch: boolean, control: ReturnType<Page["getByRole"]>) {
  33  |   if (touch) await control.tap(); else await control.click();
  34  | }
  35  | const choose = (page: Page, touch: boolean, mode: SignalMode) => chooseSignalMode(page, mode, touch);
  36  | async function evidence(page: Page, info: TestInfo, name: string) {
  37  |   await page.mouse.move(0, 0);
  38  |   const path = info.outputPath(`${name}.png`);
  39  |   await page.screenshot({ path }); await info.attach(name, { path, contentType: "image/png" });
  40  |   const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  41  |   await mkdir(directory, { recursive: true });
  42  |   await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
  43  | }
  44  | 
  45  | test("GPU signal detail keeps overview readable, reveals exact context and offers full observation", async ({ page }, info) => {
  46  |   test.setTimeout(240_000);
  47  |   const touch = !!info.project.use.hasTouch, errors: string[] = [];
  48  |   page.on("pageerror", (error) => errors.push(error.message));
  49  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  50  |   await page.goto("/");
  51  |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  52  |   await expect(trigger(page)).toHaveAttribute("aria-label", "Signal detail: Contextual");
  53  |   await page.getByRole("button", { name: "Pause", exact: true }).click();
  54  |   for (const mode of ["Schematic", "2.5D", "3D"]) {
  55  |     await activate(page, touch, page.getByRole("button", { name: mode, exact: true }));
  56  |     await choose(page, touch, "Contextual");
  57  |     if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
  58  |     else {
  59  |       const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
  60  |       await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click(); await settle3D(page);
  61  |     }
  62  |     const canvas = page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas");
  63  |     const box = (await canvas.boundingBox())!;
  64  |     await page.mouse.click(box.x + 12, box.y + 12);
  65  |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  66  |     await expect.poll(() => count(page, mode)).toBe(0);
  67  |     const original = await observe(page), camera = mode === "Schematic" ? null : await pose(page);
  68  |     const key = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
  69  |     await evidence(page, info, `signal-detail-${key}-contextual`);
  70  |     await choose(page, touch, "All available values");
  71  |     await expect.poll(() => count(page, mode)).toBeGreaterThan(6);
  72  |     await evidence(page, info, `signal-detail-${key}-all`);
  73  |     const all = await observe(page);
  74  |     expect(all.runtime).toEqual(original.runtime); expect(all.project).toEqual(original.project);
  75  |     expect(all.past).toBe(original.past); expect(all.future).toBe(original.future); expect(all.camera).toEqual(original.camera);
  76  |     if (camera) {
  77  |       const after = await pose(page);
  78  |       expect(after.vh).toBeCloseTo(camera.vh, 8);
  79  |       after.t.forEach((value, index) => expect(value).toBeCloseTo(camera.t[index]!, 8));
  80  |       after.dir.forEach((value, index) => expect(value).toBeCloseTo(camera.dir[index]!, 8));
  81  |     }
  82  |     await choose(page, touch, "Contextual");
  83  |     const shader = original.project.circuits[original.project.main]!.parts.find((part) => part.id === original.shader.id)!;
  84  |     const bounds = partBounds(shader, original.project);
  85  |     const center = mode === "Schematic" ? await page.locator(`.canvas [data-part="${shader.id}"] .cv-lift`).boundingBox() : null;
  86  |     const at = center ? { x: center.x + center.width / 2, y: center.y + center.height / 2 }
  87  |       : await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  88  |     if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  89  |     await expect.poll(async () => (await observe(page)).selection).toContain(shader.id);
  90  |     const binary = Array.from({ length: 4 }, (_, index) => original.shader.u >>> (3 - index) & 1 ? "X" : String(original.shader.v >>> (3 - index) & 1)).join("");
  91  |     if (mode === "Schematic") await expect(page.locator(`[data-signal-pin="${shader.id}:o"]`)).toHaveAttribute("data-signal-value", binary);
  92  |     else await expect(page.locator(`[data-signal-port="${shader.id}:out:o"]:visible`)).toHaveText(`Y ${binary}`);
  93  |     await evidence(page, info, `signal-detail-${key}-selected`);
  94  |     expect((await observe(page)).runtime).toEqual(original.runtime);
  95  |     // Resume the unselected Contextual overview: this must remain a live machine.
  96  |     await page.mouse.click(box.x + 12, box.y + 12);
  97  |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  98  |     await page.emulateMedia({ reducedMotion: "no-preference" });
  99  |     await page.getByRole("button", { name: "Run", exact: true }).click();
  100 |     await expect.poll(async () => (await observe(page)).runtime.ticks, { timeout: 20_000 }).toBeGreaterThan(original.runtime.ticks);
  101 |     // Physical3D words retain the existing18px tile floor. The fitted GPU is below
  102 |     // that readable scale; keep the guard and inspect transport after a real zoom.
  103 |     if (mode !== "Schematic") for (let step = 0; step < 3; step++) {
  104 |       await page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Zoom in", exact: true }).click();
  105 |       await settle3D(page);
  106 |     }
  107 |     await expect.poll(async () => mode === "Schematic" ? page.locator('[data-signal-packet][display="inline"]').count()
  108 |       : page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().words.length), { timeout: 20_000 }).toBeGreaterThan(0);
  109 |     const liveWords = mode === "Schematic" ? await page.locator('[data-signal-packet][display="inline"]').count()
  110 |       : await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().words.length);
  111 |     expect(liveWords).toBeLessThanOrEqual(12);
  112 |     await evidence(page, info, `signal-detail-${key}-live`);
  113 |     await page.getByRole("button", { name: "Pause", exact: true }).click();
  114 |     await page.emulateMedia({ reducedMotion: "reduce" });
  115 |     const after = await observe(page);
  116 |     expect(after.project).toEqual(original.project); expect(after.past).toBe(original.past); expect(after.future).toBe(original.future);
> 117 |   }
      |                                                                                                                                  ^ Error: expect(received).toBeGreaterThan(expected)
  118 |   // Compact inspector is deliberately open below the header; the disclosure must stay above it.
  119 |   await page.setViewportSize({ width: 320, height: 740 });
  120 |   const panels = page.getByRole("button", { name: "Show panels", exact: true });
  121 |   if (await panels.isVisible()) await panels.click();
  122 |   await trigger(page).click();
  123 |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  124 |   await expect(dialog).toBeVisible();
  125 |   const rect = (await dialog.boundingBox())!;
  126 |   expect(rect.x).toBeGreaterThanOrEqual(8); expect(rect.x + rect.width).toBeLessThanOrEqual(312);
  127 |   expect(await dialog.getByRole("radio", { name: "All available values", exact: true }).evaluate((input) => {
  128 |     const label = input.closest("label")!, r = label.getBoundingClientRect();
  129 |     return label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  130 |   })).toBe(true);
  131 |   await evidence(page, info, "signal-detail-320-overlay");
  132 |   await page.keyboard.press("Escape"); await expect(trigger(page)).toBeFocused();
  133 |   expect(errors).toEqual([]);
  134 | });
  135 | 
  136 | test("a legacy explicit off preference remains Hidden until the user chooses detail", async ({ page }) => {
  137 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:signal-view", "off"); });
  138 |   await page.goto("/");
  139 |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  140 |   await expect(trigger(page)).toHaveAttribute("aria-label", "Signal detail: Hidden");
  141 |   await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(0);
  142 |   await choose(page, false, "Contextual");
  143 |   await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(1);
  144 | });
  145 | 
  146 | test("compact Workshop closes Factory before opening signal detail", async ({ page }, info) => {
  147 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  148 |   await page.goto("/");
  149 |   const workshop: Project = { id: "signal-workshop", name: "Signal Workshop", main: "main", updatedAt: 1, workshop: true,
  150 |     circuits: { main: { id: "main", name: "Main", notes: [], parts: [], wires: [] } } };
  151 |   const chooser = page.waitForEvent("filechooser");
  152 |   await page.getByRole("button", { name: "Open file", exact: true }).click();
  153 |   await (await chooser).setFiles({ name: "workshop.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshop)) });
  154 |   await page.setViewportSize({ width: 800, height: 900 });
  155 |   const factory = page.getByRole("button", { name: "Factory", exact: true });
  156 |   await factory.click(); await expect(factory).toHaveAttribute("aria-expanded", "true");
  157 |   await trigger(page).click();
  158 |   await expect(factory).toHaveAttribute("aria-expanded", "false");
  159 |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  160 |   await expect(dialog).toBeVisible();
  161 |   expect(await dialog.getByRole("radio", { name: "All available values", exact: true }).evaluate((input) => {
  162 |     const label = input.closest("label")!, r = label.getBoundingClientRect();
  163 |     return label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  164 |   })).toBe(true);
  165 |   await evidence(page, info, "signal-detail-workshop-popover");
  166 | });
  167 | 
  168 | test("All keeps a far-end gate visible after deselection in a paused large circuit", async ({ page }, info) => {
  169 |   test.setTimeout(90_000);
  170 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  171 |   await page.goto("/");
  172 |   const project: Project = { id: "signal-far-end", name: "Far-end observation", main: "main", updatedAt: 1,
  173 |     circuits: { main: { id: "main", name: "Main", wires: [], notes: [], parts: Array.from({ length: 100 }, (_, index) => ({ id: `gate${index}`, kind: "not", x: index * 10, y: 0, rot: 0, props: {}, label: index === 99 ? "shader" : `Gate ${index}` })) } } };
  174 |   const chooser = page.waitForEvent("filechooser");
  175 |   await page.getByRole("button", { name: "Open file", exact: true }).click();
  176 |   await (await chooser).setFiles({ name: "far-end.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  177 |   await page.getByRole("button", { name: "Circuit navigator", exact: true }).click();
  178 |   const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  179 |   await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption("gate99");
  180 |   await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
  181 |   await page.getByRole("button", { name: "3D", exact: true }).click();
  182 |   const focus = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit selection", exact: true });
  183 |   await expect(focus).toBeEnabled({ timeout: 30_000 }); await focus.click(); await settle3D(page);
  184 |   await choose(page, !!info.project.use.hasTouch, "All available values");
  185 |   const port = page.locator('[data-signal-port="gate99:out:o"]:visible');
  186 |   await expect(port).toBeVisible();
  187 |   const before = await observe(page), camera = await pose(page);
  188 |   const box = (await page.locator(".scene3d-gl canvas").boundingBox())!;
  189 |   if (info.project.use.hasTouch) await page.touchscreen.tap(box.x + 12, box.y + 12); else await page.mouse.click(box.x + 12, box.y + 12);
  190 |   await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  191 |   await expect(port).toBeVisible(); await expect(port).toHaveText("X");
  192 |   expect((await observe(page)).runtime).toEqual(before.runtime);
  193 |   expect((await observe(page)).project).toEqual(before.project);
  194 |   expect((await pose(page)).vh).toBeCloseTo(camera.vh, 8);
  195 |   await evidence(page, info, "signal-detail-far-end-all");
  196 | });
  197 | 
```