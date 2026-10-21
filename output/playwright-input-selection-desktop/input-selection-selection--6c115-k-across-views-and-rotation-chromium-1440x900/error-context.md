# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: input-selection.spec.ts >> selection never operates inputs, while visible number steppers work across views and rotation
- Location: e2e/input-selection.spec.ts:68:1

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: "switch"
Received array: []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: Select without changing signals
    - group "View" [ref=e13]:
      - button "Schematic" [pressed] [ref=e14] [cursor=pointer]
      - button "2.5D" [ref=e19] [cursor=pointer]
      - button "3D" [ref=e25] [cursor=pointer]
      - button "Board preview" [ref=e30] [cursor=pointer]
      - button "Hide signal values" [pressed] [ref=e37] [cursor=pointer]:
        - generic [ref=e38]: "01"
        - generic [ref=e39]: Signals
      - button "Circuit navigator" [ref=e40] [cursor=pointer]
    - generic [ref=e44]:
      - button "Hide panels" [expanded] [ref=e45] [cursor=pointer]
      - group "Simulation" [ref=e48]:
        - generic "Switches update immediately" [ref=e49]: Live
        - 'button "Slow motion: one gate delay at a time" [ref=e52] [cursor=pointer]'
      - button "Project options" [ref=e59] [cursor=pointer]:
        - generic [ref=e64]: Project
  - generic [ref=e65]:
    - complementary "Parts" [ref=e67]:
      - tablist "Parts" [ref=e68]:
        - tab "Parts" [selected] [ref=e69] [cursor=pointer]
        - tab "Layers" [ref=e70] [cursor=pointer]
      - tabpanel "Parts" [ref=e71]:
        - generic [ref=e72]:
          - generic [ref=e73]:
            - searchbox "Search parts…" [ref=e78]
            - combobox "Filter parts by category" [ref=e79]:
              - option "All categories" [selected]
              - option "Input & output"
              - option "Gates"
              - option "Wiring"
              - option "Plexers"
              - option "Arithmetic"
              - option "Memory"
              - option "Your chips"
            - paragraph [ref=e80]: 32 parts
          - generic [ref=e81]:
            - generic [ref=e82]:
              - generic [ref=e83]: Input & output
              - generic [ref=e84]: "10"
            - generic [ref=e85]:
              - button "Switch" [ref=e87] [cursor=pointer]:
                - img [ref=e88]:
                  - generic [ref=e89]: "1"
                - generic [ref=e93]:
                  - generic [ref=e94]: Switch
                  - generic [ref=e95]: Click to flip between 0 and 1.
              - button "Light" [ref=e97] [cursor=pointer]:
                - generic [ref=e102]:
                  - generic [ref=e103]: Light
                  - generic [ref=e104]: Glows when its input is 1.
              - button "Clock" [ref=e106] [cursor=pointer]:
                - generic [ref=e112]:
                  - generic [ref=e113]: Clock
                  - generic [ref=e114]: Ticks between 0 and 1 while the simulation runs.
              - button "Display" [ref=e116] [cursor=pointer]:
                - img [ref=e117]:
                  - generic [ref=e118]: —
                - generic [ref=e121]:
                  - generic [ref=e122]: Display
                  - generic [ref=e123]: Shows the value on a wire or bus.
              - button "Button" [ref=e125] [cursor=pointer]:
                - generic [ref=e130]:
                  - generic [ref=e131]: Button
                  - generic [ref=e132]: Outputs 1 only while held down.
              - button "Number In" [ref=e134] [cursor=pointer]:
                - img [ref=e135]:
                  - generic [ref=e136]: "0"
                - generic [ref=e142]:
                  - generic [ref=e143]: Number In
                  - generic [ref=e144]: A multi-bit input. Use the ▲ / ▼ controls to count. Click the value to select, or type an exact value in the inspector.
              - button "Constant" [ref=e146] [cursor=pointer]:
                - img [ref=e147]:
                  - generic [ref=e148]: "1"
                - generic [ref=e150]:
                  - generic [ref=e151]: Constant
                  - generic [ref=e152]: A fixed value, like tying a pin to power or ground.
              - button "7-Segment" [ref=e154] [cursor=pointer]:
                - img [ref=e155]:
                  - generic [ref=e156]:
                    - generic [ref=e167]: a
                    - generic [ref=e168]: b
                    - generic [ref=e169]: c
                    - generic [ref=e170]: d
                    - generic [ref=e171]: e
                    - generic [ref=e172]: f
                    - generic [ref=e173]: g
                - generic [ref=e174]:
                  - generic [ref=e175]: 7-Segment
                  - generic [ref=e176]: Seven separate segment inputs, a to g. Build your own decoder!
              - button "Hex Digit" [ref=e178] [cursor=pointer]:
                - generic [ref=e191]:
                  - generic [ref=e192]: Hex Digit
                  - generic [ref=e193]: Shows a 4-bit value as a glowing hex digit.
              - button "Screen" [ref=e195] [cursor=pointer]:
                - img [ref=e196]:
                  - generic [ref=e197]:
                    - generic [ref=e200]: X
                    - generic [ref=e201]: "Y"
                    - generic [ref=e202]: C
                    - generic [ref=e203]: WE
                - generic [ref=e205]:
                  - generic [ref=e206]: Screen
                  - generic [ref=e207]: A pixel framebuffer. On each clock edge with WE=1, paints colour C at (X, Y). The start of a GPU.
          - generic [ref=e208]:
            - generic [ref=e209]:
              - generic [ref=e210]: Gates
              - generic [ref=e211]: "8"
            - generic [ref=e212]:
              - button "AND" [ref=e214] [cursor=pointer]:
                - img [ref=e215]:
                  - generic [ref=e216]: AND
                - generic [ref=e220]:
                  - generic [ref=e221]: AND
                  - generic [ref=e222]: 1 only when every input is 1.
              - button "OR" [ref=e224] [cursor=pointer]:
                - img [ref=e225]:
                  - generic [ref=e226]: OR
                - generic [ref=e230]:
                  - generic [ref=e231]: OR
                  - generic [ref=e232]: 1 when any input is 1.
              - button "NOT" [ref=e234] [cursor=pointer]:
                - generic [ref=e240]:
                  - generic [ref=e241]: NOT
                  - generic [ref=e242]: Flips 0 to 1 and 1 to 0.
              - button "XOR" [ref=e244] [cursor=pointer]:
                - img [ref=e245]:
                  - generic [ref=e246]: XOR
                - generic [ref=e251]:
                  - generic [ref=e252]: XOR
                  - generic [ref=e253]: 1 when an odd number of inputs are 1.
              - button "NAND" [ref=e255] [cursor=pointer]:
                - img [ref=e256]:
                  - generic [ref=e257]: NAND
                - generic [ref=e262]:
                  - generic [ref=e263]: NAND
                  - generic [ref=e264]: The universal gate. 0 only when every input is 1.
              - button "Buffer" [ref=e266] [cursor=pointer]:
                - generic [ref=e271]:
                  - generic [ref=e272]: Buffer
                  - generic [ref=e273]: Passes its input straight through.
              - button "NOR" [ref=e275] [cursor=pointer]:
                - img [ref=e276]:
                  - generic [ref=e277]: NOR
                - generic [ref=e282]:
                  - generic [ref=e283]: NOR
                  - generic [ref=e284]: 1 only when every input is 0.
              - button "XNOR" [ref=e286] [cursor=pointer]:
                - img [ref=e287]:
                  - generic [ref=e288]: XNOR
                - generic [ref=e294]:
                  - generic [ref=e295]: XNOR
                  - generic [ref=e296]: 1 when an even number of inputs are 1.
          - generic [ref=e297]:
            - generic [ref=e298]:
              - generic [ref=e299]: Wiring
              - generic [ref=e300]: "4"
            - generic [ref=e301]:
              - button "Send tag" [ref=e303] [cursor=pointer]:
                - img [ref=e304]:
                  - generic [ref=e305]: "?"
                - generic [ref=e308]:
                  - generic [ref=e309]: Send tag
                  - generic [ref=e310]: Sends this signal to every Receive tag with the same name, without a wire.
              - button "Receive tag" [ref=e312] [cursor=pointer]:
                - img [ref=e313]:
                  - generic [ref=e314]: "?"
                - generic [ref=e317]:
                  - generic [ref=e318]: Receive tag
                  - generic [ref=e319]: Gives you the signal sent to the Send tag with the same name.
              - button "Splitter" [ref=e321] [cursor=pointer]:
                - img [ref=e322]:
                  - generic [ref=e323]:
                    - generic [ref=e325]: "0"
                    - generic [ref=e327]: "1"
                    - generic [ref=e329]: "2"
                    - generic [ref=e331]: "3"
                - generic [ref=e333]:
                  - generic [ref=e334]: Splitter
                  - generic [ref=e335]: Fans a bus out into individual bits.
              - button "Merger" [ref=e337] [cursor=pointer]:
                - img [ref=e338]:
                  - generic [ref=e339]:
                    - generic [ref=e341]: "0"
                    - generic [ref=e343]: "1"
                    - generic [ref=e345]: "2"
                    - generic [ref=e347]: "3"
                - generic [ref=e349]:
                  - generic [ref=e350]: Merger
                  - generic [ref=e351]: Bundles individual bits into one bus.
          - generic [ref=e352]:
            - generic [ref=e353]:
              - generic [ref=e354]: Plexers
              - generic [ref=e355]: "3"
            - generic [ref=e356]:
              - button "Multiplexer" [ref=e358] [cursor=pointer]:
                - img [ref=e359]:
                  - generic [ref=e360]:
                    - generic [ref=e362]: "0"
                    - generic [ref=e363]: "1"
                    - generic [ref=e364]: S
                - generic [ref=e365]:
                  - generic [ref=e366]: Multiplexer
                  - generic [ref=e367]: Picks one of its inputs using the select lines.
              - button "Demultiplexer" [ref=e369] [cursor=pointer]:
                - img [ref=e370]:
                  - generic [ref=e371]:
                    - generic [ref=e373]: S
                    - generic [ref=e374]: "0"
                    - generic [ref=e375]: "1"
                - generic [ref=e376]:
                  - generic [ref=e377]: Demultiplexer
                  - generic [ref=e378]: Routes one input to the output chosen by select.
              - button "Decoder" [ref=e380] [cursor=pointer]:
                - img [ref=e381]:
                  - generic [ref=e382]:
                    - generic [ref=e384]: DEC
                    - generic [ref=e385]: S
                    - generic [ref=e386]: "0"
                    - generic [ref=e387]: "1"
                    - generic [ref=e388]: "2"
                    - generic [ref=e389]: "3"
                - generic [ref=e390]:
                  - generic [ref=e391]: Decoder
                  - generic [ref=e392]: Turns a binary number into one active line.
          - generic [ref=e393]:
            - generic [ref=e394]:
              - generic [ref=e395]: Arithmetic
              - generic [ref=e396]: "2"
            - generic [ref=e397]:
              - button "Adder" [ref=e399] [cursor=pointer]:
                - img [ref=e400]:
                  - generic [ref=e401]:
                    - generic [ref=e403]: +
                    - generic [ref=e404]: A
                    - generic [ref=e405]: B
                    - generic [ref=e406]: Cin
                    - generic [ref=e407]: S
                    - generic [ref=e408]: Cout
                - generic [ref=e409]:
                  - generic [ref=e410]: Adder
                  - generic [ref=e411]: Adds A + B + carry-in.
              - button "Comparator" [ref=e413] [cursor=pointer]:
                - img [ref=e414]:
                  - generic [ref=e415]:
                    - generic [ref=e417]: =?
                    - generic [ref=e418]: A
                    - generic [ref=e419]: B
                    - generic [ref=e420]: <
                    - generic [ref=e421]: =
                    - generic [ref=e422]: ">"
                - generic [ref=e423]:
                  - generic [ref=e424]: Comparator
                  - generic [ref=e425]: Tells you whether A is less than, equal to, or greater than B.
          - generic [ref=e426]:
            - generic [ref=e427]:
              - generic [ref=e428]: Memory
              - generic [ref=e429]: "5"
            - generic [ref=e430]:
              - button "D Flip-Flop" [ref=e432] [cursor=pointer]:
                - img [ref=e433]:
                  - generic [ref=e434]:
                    - generic [ref=e436]: D
                    - generic [ref=e437]: D
                    - generic [ref=e439]: Q
                    - generic [ref=e440]: Q̅
                - generic [ref=e441]:
                  - generic [ref=e442]: D Flip-Flop
                  - generic [ref=e443]: Remembers D on every rising clock edge.
              - button "Register" [ref=e445] [cursor=pointer]:
                - img [ref=e446]:
                  - generic [ref=e447]:
                    - generic [ref=e449]: REG
                    - generic [ref=e450]: D
                    - generic [ref=e451]: en
                    - generic [ref=e453]: clr
                    - generic [ref=e454]: Q
                - generic [ref=e455]:
                  - generic [ref=e456]: Register
                  - generic [ref=e457]: Stores a whole word on each rising clock edge.
              - button "Counter" [ref=e459] [cursor=pointer]:
                - img [ref=e460]:
                  - generic [ref=e461]:
                    - generic [ref=e463]: CTR
                    - generic [ref=e464]: en
                    - generic [ref=e466]: clr
                    - generic [ref=e467]: Q
                    - generic [ref=e468]: max
                - generic [ref=e469]:
                  - generic [ref=e470]: Counter
                  - generic [ref=e471]: Counts up by one on each rising clock edge.
              - button "RAM" [ref=e473] [cursor=pointer]:
                - img [ref=e474]:
                  - generic [ref=e475]:
                    - generic [ref=e477]: RAM
                    - generic [ref=e478]: A
                    - generic [ref=e479]: D
                    - generic [ref=e480]: WE
                    - generic [ref=e482]: Q
                - generic [ref=e483]:
                  - generic [ref=e484]: RAM
                  - generic [ref=e485]: Read and write words by address. Writes on the clock edge when WE is 1.
              - button "ROM" [ref=e487] [cursor=pointer]:
                - img [ref=e488]:
                  - generic [ref=e489]:
                    - generic [ref=e491]: ROM
                    - generic [ref=e492]: A
                    - generic [ref=e493]: Q
                - generic [ref=e494]:
                  - generic [ref=e495]: ROM
                  - generic [ref=e496]: A lookup table. Type hex words in the inspector.
          - generic [ref=e497]:
            - generic [ref=e498]: Your chips
            - generic [ref=e500]: Select parts and press ⌘G to make your first chip.
    - complementary [ref=e503]:
      - generic [ref=e504]:
        - generic [ref=e509]:
          - heading "2 selected" [level=3] [ref=e510]
          - paragraph [ref=e511]: 1× Switch, 1× Number In
        - generic [ref=e512]:
          - generic [ref=e513]: Align
          - generic [ref=e514]:
            - button "Align left" [ref=e515] [cursor=pointer]
            - button "Align centres" [ref=e518] [cursor=pointer]
            - button "Align top" [ref=e521] [cursor=pointer]
            - button "Align middles" [ref=e524] [cursor=pointer]
            - button "Distribute horizontally" [ref=e527] [cursor=pointer]
            - button "Distribute vertically" [ref=e530] [cursor=pointer]
        - generic [ref=e533]:
          - button "Make chip ⌘G" [ref=e534] [cursor=pointer]:
            - text: Make chip
            - generic [ref=e538]: ⌘G
          - paragraph [ref=e539]: Wires that cross the selection become the chip's pins.
        - generic [ref=e540]:
          - button "Rotate" [ref=e541] [cursor=pointer]
          - button "Delete" [ref=e545] [cursor=pointer]
  - main [ref=e549]:
    - generic [ref=e550]:
      - img [ref=e551]:
        - generic [ref=e552]:
          - generic [ref=e553]:
            - generic [ref=e554]: "0"
            - generic: Switch
          - generic [ref=e560]:
            - generic [ref=e563] [cursor=pointer]
            - generic: Button
          - generic [ref=e566]:
            - generic [ref=e569]:
              - generic: "0"
              - generic [ref=e571]:
                - generic [ref=e573] [cursor=pointer]
                - generic [ref=e574] [cursor=pointer]
            - generic: Number
          - generic [ref=e575]:
            - generic [ref=e578]:
              - generic: "0"
              - generic [ref=e580]:
                - generic [ref=e582] [cursor=pointer]
                - generic [ref=e583] [cursor=pointer]
            - generic: Rotated number
          - group "Signal values":
            - generic:
              - 'img "Switch o: 0"':
                - generic: "0"
              - 'img "Rotated number o: 0000"':
                - generic: "0000"
      - generic:
        - generic: Switch · Switch
        - generic: Click to flip between 0 and 1. → 0
    - group "Commands" [ref=e593]:
      - button "Select" [pressed] [ref=e594] [cursor=pointer]
      - button "Hand" [ref=e598] [cursor=pointer]
      - button "Wire" [ref=e605] [cursor=pointer]
      - button "Add part" [ref=e612] [cursor=pointer]
      - button "Undo" [disabled] [ref=e617]
      - button "Redo" [disabled] [ref=e621]
      - button "Zoom out" [ref=e626] [cursor=pointer]
      - button "Zoom to fit" [ref=e628] [cursor=pointer]: 163%
      - button "Zoom in" [ref=e629] [cursor=pointer]
    - button "🎯 1" [ref=e632] [cursor=pointer]
  - generic [ref=e634]:
    - button "Timeline" [ref=e635] [cursor=pointer]
    - button "Truth table" [ref=e638] [cursor=pointer]
    - button "Verilog" [ref=e642] [cursor=pointer]
```

# Test source

```ts
  1   | import { copyFile, mkdir } from "node:fs/promises";
  2   | import { resolve } from "node:path";
  3   | import { expect, test, type Page, type TestInfo } from "@playwright/test";
  4   | import { rotateLocal } from "../src/model/geometry";
  5   | import { partGeom } from "../src/model/library";
  6   | import type { Project } from "../src/model/types";
  7   | 
  8   | const fixture: Project = { id: "safe-input-selection", name: "Select without changing signals", main: "main", updatedAt: 1,
  9   |   circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [
  10  |     { id: "switch", kind: "switch", label: "Switch", x: 0, y: 0, rot: 0, props: {} },
  11  |     { id: "button", kind: "button", label: "Button", x: 0, y: 7, rot: 0, props: {} },
  12  |     { id: "number", kind: "number", label: "Number", x: 10, y: 0, rot: 0, props: { bits: 4 } },
  13  |     { id: "rotated", kind: "number", label: "Rotated number", x: 20, y: 0, rot: 1, props: { bits: 4 } },
  14  |   ] } } };
  15  | 
  16  | async function observed(page: Page) {
  17  |   return page.evaluate(async () => {
  18  |     const source = "/src/state/editor.ts";
  19  |     const { editor, engine } = await import(source);
  20  |     const state = editor.get();
  21  |     return { selection: state.selection as string[], project: state.project, past: state.past.length, future: state.future.length,
  22  |       runtime: { inputs: ["switch", "button", "number", "rotated"].map((id) => engine.getInput(id)), ticks: engine.ticks, waves: engine.waves, version: engine.version, history: engine.history, traces: engine.traces.map((trace: { key: string }) => trace.key) } };
  23  |   });
  24  | }
  25  | 
  26  | async function point(page: Page, mode: string, id: string, zone: "body" | "up" | "down" = "body") {
  27  |   const part = fixture.circuits.main!.parts.find((candidate) => candidate.id === id)!;
  28  |   const g = partGeom(part, fixture);
  29  |   const local = zone === "body" ? { x: g.w * 5, y: g.h * 5 } : { x: g.w * 10 - 10.5, y: zone === "up" ? 5 : 15 };
  30  |   if (mode === "Schematic") {
  31  |     return page.locator(`.canvas [data-part="${id}"] .cv-lift > g`).evaluate((element, at) => {
  32  |       const p = new DOMPoint(at.x, at.y).matrixTransform((element as SVGGElement).getScreenCTM()!);
  33  |       return { x: p.x, y: p.y };
  34  |     }, local);
  35  |   }
  36  |   const p = rotateLocal({ x: local.x / 10, y: local.y / 10 }, g.w, g.h, part.rot);
  37  |   return page.evaluate(({ x, y, height }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, height),
  38  |     { x: part.x + p.x, y: part.y + p.y, height: part.kind === "number" ? .1505 : .1005 });
  39  | }
  40  | 
  41  | async function click(page: Page, at: { x: number; y: number }, touch: boolean) {
  42  |   if (touch) await page.touchscreen.tap(at.x, at.y);
  43  |   else await page.mouse.click(at.x, at.y);
  44  | }
  45  | 
  46  | async function selectAndFit(page: Page, id: string, mode: string) {
  47  |   await page.getByRole("button", { name: "Circuit navigator", exact: true }).click();
  48  |   const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  49  |   await dialog.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  50  |   await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  51  |   if (mode !== "Schematic") {
  52  |     const dock = page.getByRole("group", { name: "Camera", exact: true });
  53  |     await dock.getByRole("button", { name: "Fit selection", exact: true }).click();
  54  |     await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  55  |   }
  56  | }
  57  | 
  58  | async function capture(page: Page, info: TestInfo, name: string) {
  59  |   await page.mouse.move(0, 0);
  60  |   const path = info.outputPath(`${name}.png`);
  61  |   await page.screenshot({ path });
  62  |   await info.attach(name, { path, contentType: "image/png" });
  63  |   const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  64  |   await mkdir(directory, { recursive: true });
  65  |   await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
  66  | }
  67  | 
  68  | test("selection never operates inputs, while visible number steppers work across views and rotation", async ({ page }, info) => {
  69  |   test.setTimeout(180_000);
  70  |   const touch = !!info.project.use.hasTouch;
  71  |   const errors: string[] = [];
  72  |   page.on("pageerror", (error) => errors.push(error.message));
  73  |   await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  74  |   await page.goto("/");
  75  |   const chooser = page.waitForEvent("filechooser");
  76  |   await page.getByRole("button", { name: "Open file", exact: true }).click();
  77  |   await (await chooser).setFiles({ name: "controls.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  78  |   const pause = page.getByRole("button", { name: "Pause", exact: true });
  79  |   if (await pause.isVisible() && await pause.isEnabled()) await pause.click();
  80  |   const panels = page.getByRole("button", { name: "Hide panels", exact: true });
  81  |   if (await panels.isVisible()) await panels.click();
  82  |   for (const mode of ["Schematic", "2.5D", "3D"]) {
  83  |     await page.getByRole("button", { name: mode, exact: true }).click();
  84  |     if (mode !== "Schematic") {
  85  |       const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
  86  |       await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click();
  87  |       await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  88  |     }
  89  |     await selectAndFit(page, "rotated", mode);
  90  |     // Fit the whole circuit for native multi-selection, without changing its values.
  91  |     if (mode !== "Schematic") {
  92  |       await page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true }).click();
  93  |       await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  94  |     }
  95  |     const before = await observed(page);
  96  |     await page.keyboard.down("Shift");
  97  |     for (const id of ["switch", "button", "number"]) {
  98  |       await click(page, await point(page, mode, id), touch);
> 99  |       await expect.poll(async () => (await observed(page)).selection).toContain(id);
      |                                                                       ^ Error: expect(received).toContain(expected) // indexOf
  100 |       await click(page, await point(page, mode, id), touch);
  101 |       await expect.poll(async () => (await observed(page)).selection).not.toContain(id);
  102 |     }
  103 |     await page.keyboard.up("Shift");
  104 |     const after = await observed(page);
  105 |     expect(after.runtime).toEqual(before.runtime);
  106 |     expect(after.project).toEqual(before.project);
  107 |     expect(after.past).toBe(before.past); expect(after.future).toBe(before.future);
  108 |     // Plain switch clicks remain immediate and momentary buttons still release to0.
  109 |     await click(page, await point(page, mode, "switch"), touch);
  110 |     await expect.poll(async () => (await observed(page)).runtime.inputs[0]).toBe(1);
  111 |     await click(page, await point(page, mode, "switch"), touch);
  112 |     await expect.poll(async () => (await observed(page)).runtime.inputs[0]).toBe(0);
  113 |     const buttonBefore = await observed(page);
  114 |     await click(page, await point(page, mode, "button"), touch);
  115 |     const buttonAfter = await observed(page);
  116 |     const buttonTrace = buttonAfter.runtime.traces.indexOf("button");
  117 |     expect(buttonAfter.runtime.inputs[1]).toBe(0);
  118 |     expect(buttonAfter.runtime.history.slice(buttonBefore.runtime.history.length).map((sample: { v: number[] }) => sample.v[buttonTrace])).toEqual([1, 0]);
  119 |     for (const id of ["number", "rotated"]) {
  120 |       await selectAndFit(page, id, mode);
  121 |       const index = id === "number" ? 2 : 3;
  122 |       const baseline = await observed(page);
  123 |       await click(page, await point(page, mode, id), touch);
  124 |       expect((await observed(page)).runtime).toEqual(baseline.runtime);
  125 |       for (const [zone, value] of [["up", 1], ["down", 0], ["down", 15], ["up", 0]] as const) {
  126 |         await click(page, await point(page, mode, id, zone), touch);
  127 |         await expect.poll(async () => (await observed(page)).runtime.inputs[index]).toBe(value);
  128 |       }
  129 |       await page.keyboard.down("Shift");
  130 |       const modified = await observed(page);
  131 |       await click(page, await point(page, mode, id, "down"), touch);
  132 |       await page.keyboard.up("Shift");
  133 |       expect((await observed(page)).runtime).toEqual(modified.runtime);
  134 |       await capture(page, info, `input-controls-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-${id}`);
  135 |     }
  136 |     expect((await observed(page)).project).toEqual(before.project);
  137 |     expect((await observed(page)).past).toBe(before.past);
  138 |   }
  139 |   // The board's physical DIP package has no visible ▲/▼ controls: its body selects safely.
  140 |   await page.getByRole("button", { name: "Board preview", exact: true }).click();
  141 |   await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  142 |   const boardBefore = await observed(page);
  143 |   await click(page, await point(page, "Board preview", "number"), touch);
  144 |   await expect.poll(async () => (await observed(page)).selection).toContain("number");
  145 |   expect((await observed(page)).runtime).toEqual(boardBefore.runtime);
  146 |   await capture(page, info, "input-controls-board-selection");
  147 |   expect(errors).toEqual([]);
  148 | });
  149 | 
```