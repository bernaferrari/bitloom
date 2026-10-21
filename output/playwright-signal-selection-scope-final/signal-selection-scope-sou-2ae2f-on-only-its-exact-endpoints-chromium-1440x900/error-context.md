# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: signal-selection-scope.spec.ts >> source selection shows immediate real consequences and wire selection only its exact endpoints
- Location: e2e/signal-selection-scope.spec.ts:106:1

# Error details

```
TimeoutError: locator.focus: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Schematic', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - button "Home" [ref=e5] [cursor=pointer]
    - textbox "Circuit name" [ref=e11]: One thing at a time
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
        - generic "Switches update immediately" [ref=e30]: Live
      - button "Project options" [ref=e34] [cursor=pointer]:
        - generic [ref=e39]: Project
  - main [ref=e40]:
    - img [ref=e42]:
      - generic [ref=e43]:
        - generic [ref=e44]:
          - generic [ref=e45]: "0"
          - generic: Signal
        - generic [ref=e51]:
          - generic [ref=e52]: OR
          - generic: Either input
        - generic [ref=e58]: Result
        - generic [ref=e64]:
          - generic [ref=e67]:
            - generic: "0"
            - generic [ref=e69]:
              - generic [ref=e71] [cursor=pointer]
              - generic [ref=e72] [cursor=pointer]
          - generic: Word
        - generic [ref=e73]:
          - generic [ref=e76]:
            - generic [ref=e78]: "0"
            - generic [ref=e80]: "1"
            - generic [ref=e82]: "2"
            - generic [ref=e84]: "3"
          - generic: Bits
        - group "Signal values":
          - generic:
            - 'img "OR · Any. Observed ports: 0, X → X. Lanes show observed inputs meeting a logic rule. The output shows the actual signal value."':
              - generic: "0"
              - generic: X
              - generic: X
              - generic: ∨
              - generic: OR
          - generic:
            - 'img "Signal o: 0"':
              - generic: "0"
            - 'img "Either input i0: 0"':
              - generic: "0"
            - 'img "Either input i1: X"':
              - generic: X
            - 'img "Either input o: X"':
              - generic: X
            - 'img "Result i: X"':
              - generic: X
            - 'img "Word o: 0000"':
              - generic: "0000"
            - 'img "Bits i: 0000"':
              - generic: "0000"
            - 'img "Bits 0: 0"':
              - generic: "0"
            - 'img "Bits 1: 0"':
              - generic: "0"
            - 'img "Bits 2: 0"':
              - generic: "0"
            - 'img "Bits 3: 0"':
              - generic: "0"
            - 'img "Observed ports: Any · 0 OR X → X"':
              - generic: Any · 0 OR X → X
    - group "Commands" [ref=e109]:
      - button "Select" [pressed] [ref=e110] [cursor=pointer]
      - button "Hand" [ref=e114] [cursor=pointer]
      - button "Wire" [ref=e121] [cursor=pointer]
      - button "Add part" [ref=e128] [cursor=pointer]
      - button "Undo" [disabled] [ref=e133]
      - button "Redo" [disabled] [ref=e138]
      - button "Zoom out" [ref=e144] [cursor=pointer]
      - button "Zoom to fit" [ref=e146] [cursor=pointer]: 163%
      - button "Zoom in" [ref=e147] [cursor=pointer]
    - button "🎯 1" [ref=e150] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, type Locator, type Page } from "@playwright/test";
  2  | 
  3  | async function activate(target: Locator, touch = false) {
  4  |   if (touch) await target.tap();
> 5  |   else { await target.focus(); await target.press("Enter"); }
     |                       ^ TimeoutError: locator.focus: Timeout 20000ms exceeded.
  6  | }
  7  | 
  8  | /** Use the public View disclosure; Workshop retains its direct view choices. */
  9  | export async function selectView(page: Page, name: string, touch = false) {
  10 |   const trigger = page.locator(".cs-view-trigger");
  11 |   if (await trigger.isVisible() && await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
  12 |   const choice = page.getByRole("button", { name, exact: true });
  13 |   if (!await choice.isVisible()) await activate(page.getByRole("button", { name: "View", exact: true }), touch);
  14 |   await activate(choice, touch);
  15 | }
  16 | 
  17 | /** Parts is a catalog, separate from the contextual component Inspector. */
  18 | export async function setPartsOpen(page: Page, open: boolean, touch = false) {
  19 |   const view = page.locator(".cs-view-trigger");
  20 |   if (await view.getAttribute("aria-expanded") !== "true") await activate(view, touch);
  21 |   const parts = page.locator(".cs-pro-panels-toggle");
  22 |   if ((await parts.getAttribute("aria-expanded") === "true") !== open) await activate(parts, touch);
  23 |   else await activate(view, touch);
  24 | }
  25 | 
  26 | export async function openAnalyze(page: Page, touch = false) {
  27 |   const trigger = page.locator(".cs-analyze-trigger");
  28 |   if (await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
  29 |   await expect(page.locator(".cs-chrome-panel")).toBeVisible();
  30 | }
  31 | 
  32 | export async function openCircuitNavigator(page: Page, touch = false) {
  33 |   const action = page.getByRole("button", { name: "Circuit navigator", exact: true });
  34 |   if (!await action.isVisible()) await openAnalyze(page, touch);
  35 |   await activate(action, touch);
  36 |   await expect(page.getByRole("dialog", { name: "Circuit navigator", exact: true })).toBeVisible();
  37 | }
  38 | 
  39 | export async function cameraAction(page: Page, name: string, touch = false) {
  40 |   const camera = page.getByRole("group", { name: "Camera", exact: true });
  41 |   const action = camera.getByRole("button", { name, exact: true });
  42 |   if (!await action.isVisible()) await activate(camera.locator(".cs-camera-trigger"), touch);
  43 |   await activate(action, touch);
  44 | }
  45 | 
  46 | export async function openCamera(page: Page, touch = false) {
  47 |   const trigger = page.locator(".cs-camera-trigger");
  48 |   if (await trigger.getAttribute("aria-expanded") !== "true") await activate(trigger, touch);
  49 | }
  50 | 
```