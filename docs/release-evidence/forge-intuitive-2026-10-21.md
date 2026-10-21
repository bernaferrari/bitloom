# Building and inspecting across experience levels — 21 October 2026

The editor now gives a newcomer a clear first action and gives experienced users more predictable input, property, search, and keyboard behavior. These are implemented interaction improvements; suitability for children, university courses, and professional engineering still needs observation with those users.

![An explicit first action and optional editable starter](images/forge-workbench-first-action-1440x900.png)

## Changes

| Before | After | Why |
|---|---|---|
| A blank canvas described parts without showing a small working result. | Add part remains primary. An optional AND starter previews the actual four-part topology and explains the light's behavior. One Undo returns to blank. | Make the first action and its consequence concrete. |
| Familiar compound names and functional descriptions could miss existing components. | Both pickers understand terms such as flipflop, pushbutton, fulladder, exclusive or, data selector, and remember a bit, plus standard logic symbols. | Support the vocabulary someone brings to the editor. |
| Visiting Layers discarded the parts query and filter. | The parts catalog stays mounted while Layers is visited. | Preserve the user's place while checking the design. |
| Live source controls followed several inspection tools. | Input value or an explicit Set to 0/1 action appears directly below the component identity. | Make experimentation easy to find. |
| Numeric input accepted partial strings and silently wrapped out-of-range values. | Complete decimal, 0x hex, and 0b binary values are validated, with inline corrections and Escape cancellation. | Make the value entered match the value applied. |
| Typing a new bit width could apply an intermediate digit and delete higher-pin wires. | Numeric settings hold a draft until Enter or blur, with one document operation. | Keep existing wiring intact during entry. |
| Thirty-two small bit buttons occupied the primary control surface. | Individual bits are an optional four-column grid with 44px targets, positional labels, and unsigned high-bit handling. | Keep exact bit editing available without crowding ordinary number entry. |
| Parent-driven boundary inputs described an incoming connection that was inaccessible locally. | A direct action follows the exact parent occurrence to its source. Unconnected boundaries offer the containing parent chip. | Make hierarchy understandable and navigable. |
| Visible A/B/Input/Output labels differed from accessible i0/i1/o/i names. | Navigator headings, values, and wiring actions use the same resolved pin names in all six locales. | Give sighted and screen-reader users the same circuit vocabulary. |
| Coarse-pointer hardware always received touch-only modal focus, including keyboard opening. | Keyboard opening uses the preferred control; touch taps keep the shell focused. | Support tablets with attached keyboards while avoiding unsolicited text input focus after taps. |
| Closed View, Analyze, and Project controls swallowed document shortcuts. | Closed controls allow Copy/Paste, Select all, and Undo to reach the editor. Open disclosures retain their keyboard boundary. | Let users continue editing from focused toolbar controls. |
| Selection avoidance could place an Inspector over the tutorial's Connect ports action. | Contextual placement reserves the actual lesson rectangle, responds to its size, and uses shorter scrollable cards where necessary. | Keep the next learning action reachable while inspecting a component. |

## Behavioral boundaries

- Search candidates come only from available components. Lesson restrictions remain enforced. Exact custom chip names and glyphs take precedence over aliases. Recognized functions exclude incidental substring matches: exclusive or offers XOR rather than XNOR. Search does not infer a device package or configure a requested width.
- Starter insertion checks the current project, sheet, view, and tool state again on activation. Repeated or stale clicks cannot append a duplicate or seed another sheet. Other chip definitions and project metadata survive Undo and Redo. Double-click guidance is limited to 2D and hidden on touch.
- Live stimulus uses the existing `setUserInput` path. It does not consume document Undo. Drafts survive live value changes, and Enter followed by blur does not apply twice. The displayed word follows the real port width if the underlying stored input is wider.
- Geometry-changing settings reject incomplete and out-of-range drafts. A deliberately smaller final width can still remove unavailable pins through the existing editor operation; the intermediate digits cannot do so.
- Parent navigation resolves the actual instance trail, including repeated definitions. Momentary boundary buttons receive the same parent-driven explanation. Navigation changes selection and camera context without editing the circuit or its history.
- Input draft isolation is limited to the input editor. An integration regression caught an overly broad remount that closed RAM inspection across occurrences; the scope was narrowed and the existing real-memory test passes.

## Verification

The principal commands are:

```sh
pnpm lint
pnpm --filter @signal-foundry/forge test --reporter=dot
pnpm --filter @signal-foundry/forge build
FORGE_PLAYWRIGHT_REUSE_SERVER=1 pnpm --filter @signal-foundry/forge exec playwright test e2e/input-editing.spec.ts e2e/signal-inspector.spec.ts e2e/keyboard-wiring.spec.ts --project=chromium-1440x900 --project=chromium-800x1280-touch
```

| Check | Result |
|---|---|
| Full workspace lint | Passed, including dependency audit, 1,622-class CSS registry, Oxlint, workspace typechecks and existing web bundle checks |
| Full Forge unit suite | 140 files / 1,212 tests passed |
| Forge production build | Passed; existing large-chunk warnings remain |
| Parts discovery | 45 focused tests; final desktop/touch native workflows 2/2, four accessibility scans with zero violations |
| Blank-workbench entry | 12 focused tests; native desktop, compact desktop and touch 3/3, with accessibility checks |
| Navigator names | 24 focused tests, including consistent localized visible and accessible names |
| Integrated native editor workflows | 22/22 on desktop and touch: input/width editing, exact parent sources, causal capture, keyboard wiring, connection correction, clipboard composition, first pixel and live 3D/Workshop inspection |
| Compact desktop lesson clearance | 2/2, including the real build/repair flow and all-six-locale narrow instructions |
| Diff whitespace checks | Passed |

Final command logs:

- `.local/forge-intuitive-release-lint.log`
- `.local/forge-intuitive-release-tests.log`
- `.local/forge-intuitive-release-build.log`
- `.local/forge-intuitive-accepted-native.log`
- `.local/forge-intuitive-compact-native.log`
- `.local/part-discovery-refinement-final.log`
- `.local/forge-intuitive-lesson-clearance-tests.log`

The initial integrated runs exposed three real issues rather than being accepted as passing: touch-keyboard dialog focus, closed-toolbar shortcut swallowing, and tutorial actions obscured by inspection. Each was corrected and the affected native workflows pass in the final 22-case matrix. The tutorial test explicitly verifies that the real action receives pointer hits; it does not dismiss the Inspector to make the test cleaner. Unit coverage also verifies width typing with eight existing splitter wires, strict numeric input, live high-bit behavior, exact parent occurrences, and preserved RAM inspection.

## Screenshots

- [Blank workbench on desktop](images/forge-workbench-first-action-1440x900.png)
- [Familiar-language part search on touch](images/forge-part-discovery-quick-add-800x1280-touch.png)
- [Individual bits at 320px](images/forge-input-bits-320-800x1280-touch.png)
- [Source found in its actual parent occurrence](images/forge-input-parent-source-800x1280-touch.png)
- [Live four-bit shader in 3D](images/forge-signal-inspector-live-800x1280-touch.png)

The previously tracked intermittent fast Shift-selection issue, `sf-nj8.35`, remains separate and open. This pass does not claim a fix, professional certification, or measured learning outcomes. Earlier workbench craft evidence is in [the preceding report](forge-craft-2026-10-21.md).
