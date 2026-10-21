# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-selection-scope.spec.ts >> source selection shows immediate real consequences and wire selection only its exact endpoints
- Location: e2e/signal-selection-scope.spec.ts:125:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 1

- Array [
-   "word",
- ]
+ Array []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: One thing at a time
    - generic [ref=e12]:
      - 'button "View: 3D" [ref=e14] [cursor=pointer]':
        - generic [ref=e15]: View
        - strong [ref=e16]: 3D
      - button "Signals Auto · Contextual" [ref=e20] [cursor=pointer]:
        - generic [ref=e21]: "01"
        - generic [ref=e22]: Signals Auto
      - button "Analyze" [ref=e24] [cursor=pointer]
    - generic [ref=e28]:
      - group "Simulation" [ref=e29]:
        - generic "Switches update immediately" [ref=e30]: Live
      - button "Project options" [ref=e34] [cursor=pointer]:
        - generic [ref=e39]: Project
  - main [ref=e40]:
    - generic [ref=e41]:
      - generic [ref=e42]:
        - group "Signal values":
          - generic:
            - generic: "0"
            - generic: "0"
            - generic: X
            - generic: X
            - generic: X
            - generic: "0000"
            - generic: "0000"
            - generic: "0"
            - generic: "0"
            - generic: "0"
            - generic: "0"
          - img "Signal · Y · 1b · 0"
          - img "Either input · A · 1b · 0"
          - img "Either input · B · 1b · X"
          - img "Either input · Y · 1b · X"
          - img "Either input · 0 OR X → X"
          - img "Result · i · 1b · X"
          - img "Word · Y · 4b · 0000"
          - img "Bits · i · 4b · 0000"
          - img "Bits · 0 · 1b · 0"
          - img "Bits · 1 · 1b · 0"
          - img "Bits · 2 · 1b · 0"
          - img "Bits · 3 · 1b · 0"
        - group "Lanes show observed inputs meeting a logic rule. The output shows the actual signal value.":
          - img "Either input · i0 0, i1 X → Any → o X"
      - generic [ref=e44]:
        - group "Commands" [ref=e45]:
          - button "Add part" [ref=e46] [cursor=pointer]
          - button "Undo" [disabled] [ref=e51]
          - button "Redo" [disabled] [ref=e56]
        - group "Camera" [ref=e61]:
          - button "Fit circuit" [ref=e62] [cursor=pointer]:
            - generic [ref=e65]: Fit
          - button "Camera" [ref=e67] [cursor=pointer]
```

# Test source

```ts
  60  |     const raw = root.dataset.selectionBounds;
  61  |     if (!raw || !panel) return false;
  62  |     const bounds = JSON.parse(raw) as { x: number; y: number; w: number; h: number };
  63  |     const collides = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  64  |     const card = { x: panel.x - stage.x, y: panel.y - stage.y, w: panel.width, h: panel.height };
  65  |     if (collides(bounds, card)) return false;
  66  |     return [...document.querySelectorAll<HTMLElement>(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:not([hidden])")].every((label) => {
  67  |       const box = label.getBoundingClientRect();
  68  |       return !collides({ x: box.x - stage.x, y: box.y - stage.y, w: box.width, h: box.height }, card);
  69  |     });
  70  |   }, mode)).toBe(true);
  71  | }
  72  | 
  73  | test("selected GPU gate shows only its own three values and one Inspector explanation across views", async ({ page }, info) => {
  74  |   test.setTimeout(150_000);
  75  |   const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  76  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  77  |   await page.goto("/");
  78  |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  79  |   await page.getByRole("button", { name: "Pause", exact: true }).click();
  80  |   const baseline = await observe(page), shader = baseline.project.circuits[baseline.project.main]!.parts.find((part) => part.label === "shader")!;
  81  |   for (const mode of ["Schematic", "2.5D", "3D"] as const) {
  82  |     await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
  83  |     await tap(page, info, await partPoint(page, mode, baseline.project, shader.id));
  84  |     await expect.poll(async () => (await observe(page)).selection).toEqual([shader.id]);
  85  |     await expect(page.locator(".editor")).toHaveAttribute("data-inspected-parts", shader.id);
  86  |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, shader.id, "in", "i0"), portKey(mode, shader.id, "in", "i1"), portKey(mode, shader.id, "out", "o")].sort());
  87  |     await expect(page.locator("[data-signal-observed-equation]:visible")).toHaveCount(1);
  88  |     await expect(page.locator(mode === "Schematic" ? "[data-signal-equation]" : ".cs-signal3d-equation:visible")).toHaveCount(0);
  89  |     await expectSelectionClear(page, mode);
  90  |     if (!info.project.use.hasTouch) await expect(page.locator(mode === "Schematic" ? ".hover-tip:visible" : ".v3-tip:visible")).toHaveCount(0);
  91  |     const state = await observe(page);
  92  |     expect(state.runtime).toEqual(baseline.runtime); expect(state.project).toEqual(baseline.project);
  93  |     expect(state.past).toBe(baseline.past); expect(state.future).toBe(baseline.future);
  94  |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-gate`);
  95  |     if (mode === "3D") {
  96  |       const pose = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  97  |       await page.getByRole("button", { name: "Close panel", exact: true }).click();
  98  |       await expect(page.locator(".editor")).not.toHaveAttribute("data-inspected-parts");
  99  |       await expect(page.locator(".cs-signal3d-equation:visible")).toHaveCount(1);
  100 |       await expect.poll(() => keys(page, mode)).toHaveLength(3);
  101 |       const after = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  102 |       expect(after.vh).toBeCloseTo(pose.vh, 8);
  103 |       after.t.forEach((value, index) => expect(value).toBeCloseTo(pose.t[index]!, 8));
  104 |       after.dir.forEach((value, index) => expect(value).toBeCloseTo(pose.dir[index]!, 8));
  105 |       await chooseSignalMode(page, "All available values", !!info.project.use.hasTouch);
  106 |       await expect.poll(() => keys(page, mode).then((visible) => visible.length)).toBeGreaterThan(3);
  107 |       expect((await observe(page)).runtime).toEqual(baseline.runtime);
  108 |     }
  109 |   }
  110 |   expect(errors).toEqual([]);
  111 | });
  112 | 
  113 | const fixture: Project = { id: "signal-scope-effects", name: "One thing at a time", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
  114 |   { id: "a", kind: "switch", label: "Signal", x: 0, y: 9, rot: 0, props: {} },
  115 |   { id: "gate", kind: "or", label: "Either input", x: 17, y: 8, rot: 0, props: {} },
  116 |   { id: "lamp", kind: "led", label: "Result", x: 36, y: 9, rot: 0, props: {} },
  117 |   { id: "number", kind: "number", label: "Word", x: 0, y: -5, rot: 0, props: { bits: 4 } },
  118 |   { id: "split", kind: "split", label: "Bits", x: 21, y: -7, rot: 0, props: { bits: 4 } },
  119 | ], wires: [
  120 |   { id: "input", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
  121 |   { id: "result", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
  122 |   { id: "word", from: { part: "number", pin: "o" }, to: { part: "split", pin: "i" } },
  123 | ] } } };
  124 | 
  125 | test("source selection shows immediate real consequences and wire selection only its exact endpoints", async ({ page }, info) => {
  126 |   test.setTimeout(150_000);
  127 |   const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  128 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  129 |   await page.goto("/");
  130 |   const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).click();
  131 |   await (await chooser).setFiles({ name: "signal-scope.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  132 |   await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  133 |   const baseline = await observe(page);
  134 |   const route = buildScene(fixture.circuits.main!, fixture).wireById.get("word")!;
  135 |   const segment = route.pts.slice(1).map((point, index) => ({ a: route.pts[index]!, b: point })).sort((a, b) => Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y) - Math.hypot(a.b.x - a.a.x, a.b.y - a.a.y))[0]!;
  136 |   const midpoint = { x: (segment.a.x + segment.b.x) / 2, y: (segment.a.y + segment.b.y) / 2 };
  137 |   for (const mode of ["Schematic", "2.5D", "3D"] as const) {
  138 |     await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
  139 |     // Ordinary switch use selects and changes the real input immediately.
  140 |     await tap(page, info, await partPoint(page, mode, fixture, "a"));
  141 |     await expect.poll(async () => (await observe(page)).input).toBe(1);
  142 |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "a", "out", "o"), portKey(mode, "gate", "in", "i0"), portKey(mode, "gate", "out", "o")].sort());
  143 |     if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "1");
  144 |     else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y 1");
  145 |     expect((await observe(page)).result).toEqual({ v: 1, u: 0 });
  146 |     await expect(page.locator("[data-gate-junction], [data-junction-part]")).toHaveCount(0);
  147 |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-source`);
  148 |     await tap(page, info, await partPoint(page, mode, fixture, "a"));
  149 |     await expect.poll(async () => (await observe(page)).input).toBe(0);
  150 |     expect((await observe(page)).result.u).toBe(1);
  151 |     if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "X");
  152 |     else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y X");
  153 |     // This wire reaches a splitter: none of its four unrelated outputs may appear.
  154 |     const beforeWire = await observe(page);
  155 |     const at = mode === "Schematic" ? await page.locator(".canvas.cv-top").evaluate((canvas, point) => {
  156 |       const rect = canvas.getBoundingClientRect();
  157 |       return { x: rect.x + (point.x * 10 - point.camera.x) * point.camera.zoom, y: rect.y + (point.y * 10 - point.camera.y) * point.camera.zoom };
  158 |     }, { ...midpoint, camera: (await observe(page)).camera }) : await page.evaluate((point) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(point.x, point.y, .028), midpoint);
  159 |     await tap(page, info, at);
> 160 |     await expect.poll(async () => (await observe(page)).selection).toEqual(["word"]);
      |                                                                    ^ Error: expect(received).toEqual(expected) // deep equality
  161 |     await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "number", "out", "o"), portKey(mode, "split", "in", "i")].sort());
  162 |     if (mode === "Schematic") {
  163 |       await expect(value(page, mode, "number", "out", "o")).toHaveAttribute("data-signal-value", "0000");
  164 |       await expect(value(page, mode, "split", "in", "i")).toHaveAttribute("data-signal-value", "0000");
  165 |     } else {
  166 |       await expect(value(page, mode, "number", "out", "o")).toHaveText(/0000$/);
  167 |       await expect(value(page, mode, "split", "in", "i")).toHaveText(/0000$/);
  168 |     }
  169 |     await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-wire`);
  170 |     const after = await observe(page);
  171 |     expect(after.runtime).toEqual(beforeWire.runtime);
  172 |     expect(after.project).toEqual(baseline.project); expect(after.past).toBe(baseline.past); expect(after.future).toBe(baseline.future);
  173 |   }
  174 |   expect(errors).toEqual([]);
  175 | });
  176 | 
```