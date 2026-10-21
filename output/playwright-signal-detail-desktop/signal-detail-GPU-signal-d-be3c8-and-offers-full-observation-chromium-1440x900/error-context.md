# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-detail.spec.ts >> GPU signal detail keeps overview readable, reveals exact context and offers full observation
- Location: e2e/signal-detail.spec.ts:52:1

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
      - button "2.5D" [pressed] [ref=e19] [cursor=pointer]
      - button "3D" [ref=e25] [cursor=pointer]
      - button "Board preview" [ref=e30] [cursor=pointer]
      - 'button "Signal detail: Contextual" [ref=e38] [cursor=pointer]':
        - generic [ref=e39]: "01"
        - generic [ref=e40]: Signals Auto
      - button "Circuit navigator" [ref=e41] [cursor=pointer]
    - generic [ref=e45]:
      - button "Hide panels" [expanded] [ref=e46] [cursor=pointer]:
        - generic [ref=e49]: Panels
      - group "Simulation" [ref=e50]:
        - button "Pause" [active] [ref=e51] [cursor=pointer]: Pause ⇧Space
        - button "Step" [ref=e56] [cursor=pointer]
        - 'button "Slow motion: one gate delay at a time" [ref=e59] [cursor=pointer]'
      - button "Project options" [ref=e66] [cursor=pointer]:
        - generic [ref=e71]: Project
  - generic [ref=e72]:
    - complementary "Parts" [ref=e74]:
      - tablist "Parts" [ref=e75]:
        - tab "Parts" [selected] [ref=e76] [cursor=pointer]
        - tab "Layers" [ref=e77] [cursor=pointer]
      - tabpanel "Parts" [ref=e78]:
        - generic [ref=e79]:
          - generic [ref=e80]:
            - searchbox "Search parts…" [ref=e85]
            - combobox "Filter parts by category" [ref=e86]:
              - option "All categories" [selected]
              - option "Input & output"
              - option "Gates"
              - option "Wiring"
              - option "Plexers"
              - option "Arithmetic"
              - option "Memory"
              - option "Your chips"
            - paragraph [ref=e87]: 32 parts
          - generic [ref=e88]:
            - generic [ref=e89]:
              - generic [ref=e90]: Input & output
              - generic [ref=e91]: "10"
            - generic [ref=e92]:
              - button "Switch" [ref=e94] [cursor=pointer]:
                - img [ref=e95]:
                  - generic [ref=e96]: "1"
                - generic [ref=e100]:
                  - generic [ref=e101]: Switch
                  - generic [ref=e102]: Click to flip between 0 and 1.
              - button "Light" [ref=e104] [cursor=pointer]:
                - generic [ref=e109]:
                  - generic [ref=e110]: Light
                  - generic [ref=e111]: Glows when its input is 1.
              - button "Clock" [ref=e113] [cursor=pointer]:
                - generic [ref=e119]:
                  - generic [ref=e120]: Clock
                  - generic [ref=e121]: Ticks between 0 and 1 while the simulation runs.
              - button "Display" [ref=e123] [cursor=pointer]:
                - img [ref=e124]:
                  - generic [ref=e125]: —
                - generic [ref=e128]:
                  - generic [ref=e129]: Display
                  - generic [ref=e130]: Shows the value on a wire or bus.
              - button "Button" [ref=e132] [cursor=pointer]:
                - generic [ref=e137]:
                  - generic [ref=e138]: Button
                  - generic [ref=e139]: Outputs 1 only while held down.
              - button "Number In" [ref=e141] [cursor=pointer]:
                - img [ref=e142]:
                  - generic [ref=e143]: "0"
                - generic [ref=e149]:
                  - generic [ref=e150]: Number In
                  - generic [ref=e151]: A multi-bit input. Use the ▲ / ▼ controls to count. Click the value to select, or type an exact value in the inspector.
              - button "Constant" [ref=e153] [cursor=pointer]:
                - img [ref=e154]:
                  - generic [ref=e155]: "1"
                - generic [ref=e157]:
                  - generic [ref=e158]: Constant
                  - generic [ref=e159]: A fixed value, like tying a pin to power or ground.
              - button "7-Segment" [ref=e161] [cursor=pointer]:
                - img [ref=e162]:
                  - generic [ref=e163]:
                    - generic [ref=e174]: a
                    - generic [ref=e175]: b
                    - generic [ref=e176]: c
                    - generic [ref=e177]: d
                    - generic [ref=e178]: e
                    - generic [ref=e179]: f
                    - generic [ref=e180]: g
                - generic [ref=e181]:
                  - generic [ref=e182]: 7-Segment
                  - generic [ref=e183]: Seven separate segment inputs, a to g. Build your own decoder!
              - button "Hex Digit" [ref=e185] [cursor=pointer]:
                - generic [ref=e198]:
                  - generic [ref=e199]: Hex Digit
                  - generic [ref=e200]: Shows a 4-bit value as a glowing hex digit.
              - button "Screen" [ref=e202] [cursor=pointer]:
                - img [ref=e203]:
                  - generic [ref=e204]:
                    - generic [ref=e207]: X
                    - generic [ref=e208]: "Y"
                    - generic [ref=e209]: C
                    - generic [ref=e210]: WE
                - generic [ref=e212]:
                  - generic [ref=e213]: Screen
                  - generic [ref=e214]: A pixel framebuffer. On each clock edge with WE=1, paints colour C at (X, Y). The start of a GPU.
          - generic [ref=e215]:
            - generic [ref=e216]:
              - generic [ref=e217]: Gates
              - generic [ref=e218]: "8"
            - generic [ref=e219]:
              - button "AND" [ref=e221] [cursor=pointer]:
                - img [ref=e222]:
                  - generic [ref=e223]: AND
                - generic [ref=e227]:
                  - generic [ref=e228]: AND
                  - generic [ref=e229]: 1 only when every input is 1.
              - button "OR" [ref=e231] [cursor=pointer]:
                - img [ref=e232]:
                  - generic [ref=e233]: OR
                - generic [ref=e237]:
                  - generic [ref=e238]: OR
                  - generic [ref=e239]: 1 when any input is 1.
              - button "NOT" [ref=e241] [cursor=pointer]:
                - generic [ref=e247]:
                  - generic [ref=e248]: NOT
                  - generic [ref=e249]: Flips 0 to 1 and 1 to 0.
              - button "XOR" [ref=e251] [cursor=pointer]:
                - img [ref=e252]:
                  - generic [ref=e253]: XOR
                - generic [ref=e258]:
                  - generic [ref=e259]: XOR
                  - generic [ref=e260]: 1 when an odd number of inputs are 1.
              - button "NAND" [ref=e262] [cursor=pointer]:
                - img [ref=e263]:
                  - generic [ref=e264]: NAND
                - generic [ref=e269]:
                  - generic [ref=e270]: NAND
                  - generic [ref=e271]: The universal gate. 0 only when every input is 1.
              - button "Buffer" [ref=e273] [cursor=pointer]:
                - generic [ref=e278]:
                  - generic [ref=e279]: Buffer
                  - generic [ref=e280]: Passes its input straight through.
              - button "NOR" [ref=e282] [cursor=pointer]:
                - img [ref=e283]:
                  - generic [ref=e284]: NOR
                - generic [ref=e289]:
                  - generic [ref=e290]: NOR
                  - generic [ref=e291]: 1 only when every input is 0.
              - button "XNOR" [ref=e293] [cursor=pointer]:
                - img [ref=e294]:
                  - generic [ref=e295]: XNOR
                - generic [ref=e301]:
                  - generic [ref=e302]: XNOR
                  - generic [ref=e303]: 1 when an even number of inputs are 1.
          - generic [ref=e304]:
            - generic [ref=e305]:
              - generic [ref=e306]: Wiring
              - generic [ref=e307]: "4"
            - generic [ref=e308]:
              - button "Send tag" [ref=e310] [cursor=pointer]:
                - img [ref=e311]:
                  - generic [ref=e312]: "?"
                - generic [ref=e315]:
                  - generic [ref=e316]: Send tag
                  - generic [ref=e317]: Sends this signal to every Receive tag with the same name, without a wire.
              - button "Receive tag" [ref=e319] [cursor=pointer]:
                - img [ref=e320]:
                  - generic [ref=e321]: "?"
                - generic [ref=e324]:
                  - generic [ref=e325]: Receive tag
                  - generic [ref=e326]: Gives you the signal sent to the Send tag with the same name.
              - button "Splitter" [ref=e328] [cursor=pointer]:
                - img [ref=e329]:
                  - generic [ref=e330]:
                    - generic [ref=e332]: "0"
                    - generic [ref=e334]: "1"
                    - generic [ref=e336]: "2"
                    - generic [ref=e338]: "3"
                - generic [ref=e340]:
                  - generic [ref=e341]: Splitter
                  - generic [ref=e342]: Fans a bus out into individual bits.
              - button "Merger" [ref=e344] [cursor=pointer]:
                - img [ref=e345]:
                  - generic [ref=e346]:
                    - generic [ref=e348]: "0"
                    - generic [ref=e350]: "1"
                    - generic [ref=e352]: "2"
                    - generic [ref=e354]: "3"
                - generic [ref=e356]:
                  - generic [ref=e357]: Merger
                  - generic [ref=e358]: Bundles individual bits into one bus.
          - generic [ref=e359]:
            - generic [ref=e360]:
              - generic [ref=e361]: Plexers
              - generic [ref=e362]: "3"
            - generic [ref=e363]:
              - button "Multiplexer" [ref=e365] [cursor=pointer]:
                - img [ref=e366]:
                  - generic [ref=e367]:
                    - generic [ref=e369]: "0"
                    - generic [ref=e370]: "1"
                    - generic [ref=e371]: S
                - generic [ref=e372]:
                  - generic [ref=e373]: Multiplexer
                  - generic [ref=e374]: Picks one of its inputs using the select lines.
              - button "Demultiplexer" [ref=e376] [cursor=pointer]:
                - img [ref=e377]:
                  - generic [ref=e378]:
                    - generic [ref=e380]: S
                    - generic [ref=e381]: "0"
                    - generic [ref=e382]: "1"
                - generic [ref=e383]:
                  - generic [ref=e384]: Demultiplexer
                  - generic [ref=e385]: Routes one input to the output chosen by select.
              - button "Decoder" [ref=e387] [cursor=pointer]:
                - img [ref=e388]:
                  - generic [ref=e389]:
                    - generic [ref=e391]: DEC
                    - generic [ref=e392]: S
                    - generic [ref=e393]: "0"
                    - generic [ref=e394]: "1"
                    - generic [ref=e395]: "2"
                    - generic [ref=e396]: "3"
                - generic [ref=e397]:
                  - generic [ref=e398]: Decoder
                  - generic [ref=e399]: Turns a binary number into one active line.
          - generic [ref=e400]:
            - generic [ref=e401]:
              - generic [ref=e402]: Arithmetic
              - generic [ref=e403]: "2"
            - generic [ref=e404]:
              - button "Adder" [ref=e406] [cursor=pointer]:
                - img [ref=e407]:
                  - generic [ref=e408]:
                    - generic [ref=e410]: +
                    - generic [ref=e411]: A
                    - generic [ref=e412]: B
                    - generic [ref=e413]: Cin
                    - generic [ref=e414]: S
                    - generic [ref=e415]: Cout
                - generic [ref=e416]:
                  - generic [ref=e417]: Adder
                  - generic [ref=e418]: Adds A + B + carry-in.
              - button "Comparator" [ref=e420] [cursor=pointer]:
                - img [ref=e421]:
                  - generic [ref=e422]:
                    - generic [ref=e424]: =?
                    - generic [ref=e425]: A
                    - generic [ref=e426]: B
                    - generic [ref=e427]: <
                    - generic [ref=e428]: =
                    - generic [ref=e429]: ">"
                - generic [ref=e430]:
                  - generic [ref=e431]: Comparator
                  - generic [ref=e432]: Tells you whether A is less than, equal to, or greater than B.
          - generic [ref=e433]:
            - generic [ref=e434]:
              - generic [ref=e435]: Memory
              - generic [ref=e436]: "5"
            - generic [ref=e437]:
              - button "D Flip-Flop" [ref=e439] [cursor=pointer]:
                - img [ref=e440]:
                  - generic [ref=e441]:
                    - generic [ref=e443]: D
                    - generic [ref=e444]: D
                    - generic [ref=e446]: Q
                    - generic [ref=e447]: Q̅
                - generic [ref=e448]:
                  - generic [ref=e449]: D Flip-Flop
                  - generic [ref=e450]: Remembers D on every rising clock edge.
              - button "Register" [ref=e452] [cursor=pointer]:
                - img [ref=e453]:
                  - generic [ref=e454]:
                    - generic [ref=e456]: REG
                    - generic [ref=e457]: D
                    - generic [ref=e458]: en
                    - generic [ref=e460]: clr
                    - generic [ref=e461]: Q
                - generic [ref=e462]:
                  - generic [ref=e463]: Register
                  - generic [ref=e464]: Stores a whole word on each rising clock edge.
              - button "Counter" [ref=e466] [cursor=pointer]:
                - img [ref=e467]:
                  - generic [ref=e468]:
                    - generic [ref=e470]: CTR
                    - generic [ref=e471]: en
                    - generic [ref=e473]: clr
                    - generic [ref=e474]: Q
                    - generic [ref=e475]: max
                - generic [ref=e476]:
                  - generic [ref=e477]: Counter
                  - generic [ref=e478]: Counts up by one on each rising clock edge.
              - button "RAM" [ref=e480] [cursor=pointer]:
                - img [ref=e481]:
                  - generic [ref=e482]:
                    - generic [ref=e484]: RAM
                    - generic [ref=e485]: A
                    - generic [ref=e486]: D
                    - generic [ref=e487]: WE
                    - generic [ref=e489]: Q
                - generic [ref=e490]:
                  - generic [ref=e491]: RAM
                  - generic [ref=e492]: Read and write words by address. Writes on the clock edge when WE is 1.
              - button "ROM" [ref=e494] [cursor=pointer]:
                - img [ref=e495]:
                  - generic [ref=e496]:
                    - generic [ref=e498]: ROM
                    - generic [ref=e499]: A
                    - generic [ref=e500]: Q
                - generic [ref=e501]:
                  - generic [ref=e502]: ROM
                  - generic [ref=e503]: A lookup table. Type hex words in the inspector.
          - generic [ref=e504]:
            - generic [ref=e505]: Your chips
            - generic [ref=e507]: Select parts and press ⌘G to make your first chip.
    - complementary [ref=e510]:
      - generic [ref=e511]:
        - generic [ref=e517]:
          - 'heading "GPU: XOR shader" [level=3] [ref=e518]'
          - paragraph [ref=e519]: Circuit
        - group [ref=e520]:
          - generic "Circuit statistics" [ref=e521] [cursor=pointer]
        - generic [ref=e522]:
          - button "Save as chip" [ref=e523] [cursor=pointer]
          - paragraph [ref=e527]: Switches become input pins, lights and displays become output pins.
        - paragraph [ref=e528]: Nothing selected. Double-click the canvas or press / to add a part.
  - main [ref=e529]:
    - generic [ref=e530]:
      - group "Camera" [ref=e533]:
        - button "Fit circuit" [ref=e534] [cursor=pointer]:
          - generic [ref=e537]: Fit
        - button "Fit selection" [disabled] [ref=e538]
        - button "Zoom out" [ref=e542] [cursor=pointer]
        - button "Zoom in" [ref=e544] [cursor=pointer]
        - button "Reset view angle" [ref=e548] [cursor=pointer]
      - status: Select a component or wire for nearby signal values.
      - status:
        - generic: 2.5D
        - generic: drag a pin to wire
        - generic: ·drag parts to move
        - generic:
          - text: ·
          - generic: ⇧
          - text: drag box-select
        - generic: ·drag floor to pan
        - generic: ·right-drag orbit
  - generic [ref=e553]:
    - button "Timeline" [ref=e554] [cursor=pointer]
    - button "Truth table" [ref=e557] [cursor=pointer]
    - button "Verilog" [ref=e561] [cursor=pointer]
```

# Test source

```ts
  9   |   pose(): { anim: boolean; t: number[]; dir: number[]; vh: number };
  10  |   signals(): { words: unknown[]; enabled: boolean };
  11  | }
  12  | async function observe(page: Page) {
  13  |   return page.evaluate(async () => {
  14  |     const browser = window as Window & { signalDetailModule?: string };
  15  |     const source = browser.signalDetailModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
  16  |     const { editor, engine } = await import(source);
  17  |     const state = editor.get(), project = state.project as Project;
  18  |     const shader = project.circuits[state.active]!.parts.find((part) => part.label === "shader")!;
  19  |     return { project, past: state.past.length, future: state.future.length, selection: state.selection as string[], camera: state.camera,
  20  |       shader: { id: shader.id, ...engine.value(engine.netAt(shader.id, "o", "out"), 4) },
  21  |       runtime: { ticks: engine.ticks, version: engine.version, v: [...engine.v], u: [...engine.u], history: engine.history,
  22  |         states: engine.nodes.map((node: { key: string; state: Record<string, unknown> }) => ({ key: node.key, state: node.state })) } };
  23  |   });
  24  | }
  25  | const settle3D = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
  26  | const pose = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
  27  | const trigger = (page: Page) => page.getByRole("button", { name: /^Signal detail:/ });
  28  | const count = (page: Page, mode: string) => page.locator(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:visible").count();
  29  | async function activate(page: Page, touch: boolean, control: ReturnType<Page["getByRole"]>) {
  30  |   if (touch) await control.tap(); else await control.click();
  31  | }
  32  | async function choose(page: Page, touch: boolean, mode: string) {
  33  |   await activate(page, touch, trigger(page));
  34  |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  35  |   await expect(dialog).toBeVisible();
  36  |   const radio = dialog.getByRole("radio", { name: mode, exact: true });
  37  |   if (touch) await dialog.locator("label").filter({ has: radio }).tap(); else await radio.check();
  38  |   await expect(radio).toBeChecked();
  39  |   if (touch) await dialog.getByRole("button", { name: "Close signal detail", exact: true }).tap();
  40  |   else { await radio.focus(); await page.keyboard.press("Escape"); await expect(trigger(page)).toBeFocused(); }
  41  |   await expect(dialog).toBeHidden();
  42  | }
  43  | async function evidence(page: Page, info: TestInfo, name: string) {
  44  |   await page.mouse.move(0, 0);
  45  |   const path = info.outputPath(`${name}.png`);
  46  |   await page.screenshot({ path }); await info.attach(name, { path, contentType: "image/png" });
  47  |   const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  48  |   await mkdir(directory, { recursive: true });
  49  |   await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
  50  | }
  51  | 
  52  | test("GPU signal detail keeps overview readable, reveals exact context and offers full observation", async ({ page }, info) => {
  53  |   test.setTimeout(240_000);
  54  |   const touch = !!info.project.use.hasTouch, errors: string[] = [];
  55  |   page.on("pageerror", (error) => errors.push(error.message));
  56  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  57  |   await page.goto("/");
  58  |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  59  |   await expect(trigger(page)).toHaveAttribute("aria-label", "Signal detail: Contextual");
  60  |   await page.getByRole("button", { name: "Pause", exact: true }).click();
  61  |   for (const mode of ["Schematic", "2.5D", "3D"]) {
  62  |     await page.getByRole("button", { name: mode, exact: true }).click();
  63  |     await choose(page, touch, "Contextual");
  64  |     if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
  65  |     else {
  66  |       const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
  67  |       await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click(); await settle3D(page);
  68  |     }
  69  |     const canvas = page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas");
  70  |     const box = (await canvas.boundingBox())!;
  71  |     await page.mouse.click(box.x + 12, box.y + 12);
  72  |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  73  |     await expect.poll(() => count(page, mode)).toBe(0);
  74  |     const original = await observe(page), camera = mode === "Schematic" ? null : await pose(page);
  75  |     const key = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
  76  |     await evidence(page, info, `signal-detail-${key}-contextual`);
  77  |     await choose(page, touch, "All available values");
  78  |     await expect.poll(() => count(page, mode)).toBeGreaterThan(6);
  79  |     await evidence(page, info, `signal-detail-${key}-all`);
  80  |     const all = await observe(page);
  81  |     expect(all.runtime).toEqual(original.runtime); expect(all.project).toEqual(original.project);
  82  |     expect(all.past).toBe(original.past); expect(all.future).toBe(original.future); expect(all.camera).toEqual(original.camera);
  83  |     if (camera) {
  84  |       const after = await pose(page);
  85  |       expect(after.vh).toBeCloseTo(camera.vh, 8);
  86  |       after.t.forEach((value, index) => expect(value).toBeCloseTo(camera.t[index]!, 8));
  87  |       after.dir.forEach((value, index) => expect(value).toBeCloseTo(camera.dir[index]!, 8));
  88  |     }
  89  |     await choose(page, touch, "Contextual");
  90  |     const shader = original.project.circuits[original.project.main]!.parts.find((part) => part.id === original.shader.id)!;
  91  |     const bounds = partBounds(shader, original.project);
  92  |     const center = mode === "Schematic" ? await page.locator(`.canvas [data-part="${shader.id}"] .cv-lift`).boundingBox() : null;
  93  |     const at = center ? { x: center.x + center.width / 2, y: center.y + center.height / 2 }
  94  |       : await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  95  |     if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  96  |     await expect.poll(async () => (await observe(page)).selection).toContain(shader.id);
  97  |     const binary = Array.from({ length: 4 }, (_, index) => original.shader.u >>> (3 - index) & 1 ? "X" : String(original.shader.v >>> (3 - index) & 1)).join("");
  98  |     if (mode === "Schematic") await expect(page.locator(`[data-signal-pin="${shader.id}:o"]`)).toHaveAttribute("data-signal-value", binary);
  99  |     else await expect(page.locator(`[data-signal-port="${shader.id}:out:o"]:visible`)).toHaveText(`Y ${binary}`);
  100 |     await evidence(page, info, `signal-detail-${key}-selected`);
  101 |     expect((await observe(page)).runtime).toEqual(original.runtime);
  102 |     // Resume the unselected Contextual overview: this must remain a live machine.
  103 |     await page.mouse.click(box.x + 12, box.y + 12);
  104 |     await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  105 |     await page.emulateMedia({ reducedMotion: "no-preference" });
  106 |     await page.getByRole("button", { name: "Run", exact: true }).click();
  107 |     await expect.poll(async () => (await observe(page)).runtime.ticks, { timeout: 20_000 }).toBeGreaterThan(original.runtime.ticks);
  108 |     await expect.poll(async () => mode === "Schematic" ? page.locator('[data-signal-packet][display="inline"]').count()
> 109 |       : page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().words.length), { timeout: 20_000 }).toBeGreaterThan(0);
      |                                                                                                                                  ^ Error: expect(received).toBeGreaterThan(expected)
  110 |     await page.getByRole("button", { name: "Pause", exact: true }).click();
  111 |     await page.emulateMedia({ reducedMotion: "reduce" });
  112 |     const after = await observe(page);
  113 |     expect(after.project).toEqual(original.project); expect(after.past).toBe(original.past); expect(after.future).toBe(original.future);
  114 |   }
  115 |   // Compact inspector is deliberately open below the header; the disclosure must stay above it.
  116 |   await page.setViewportSize({ width: 320, height: 740 });
  117 |   const panels = page.getByRole("button", { name: "Show panels", exact: true });
  118 |   if (await panels.isVisible()) await panels.click();
  119 |   await trigger(page).click();
  120 |   const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  121 |   await expect(dialog).toBeVisible();
  122 |   const rect = (await dialog.boundingBox())!;
  123 |   expect(rect.x).toBeGreaterThanOrEqual(8); expect(rect.x + rect.width).toBeLessThanOrEqual(312);
  124 |   expect(await dialog.getByRole("radio", { name: "All available values", exact: true }).evaluate((input) => {
  125 |     const label = input.closest("label")!, r = label.getBoundingClientRect();
  126 |     return label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  127 |   })).toBe(true);
  128 |   await evidence(page, info, "signal-detail-320-overlay");
  129 |   await page.keyboard.press("Escape"); await expect(trigger(page)).toBeFocused();
  130 |   expect(errors).toEqual([]);
  131 | });
  132 | 
  133 | test("a legacy explicit off preference remains Hidden until the user chooses detail", async ({ page }) => {
  134 |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:signal-view", "off"); });
  135 |   await page.goto("/");
  136 |   await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  137 |   await expect(trigger(page)).toHaveAttribute("aria-label", "Signal detail: Hidden");
  138 |   await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(0);
  139 |   await choose(page, false, "Contextual");
  140 |   await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(1);
  141 | });
  142 | 
```