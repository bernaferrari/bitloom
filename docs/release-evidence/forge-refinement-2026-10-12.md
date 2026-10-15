# Forge refinement — 12 October 2026

Work began on 12 October; final browser validation completed on 13 October 2026.

## Direction

Keep one logical circuit and let people inspect it through schematic, 2.5D, and free-camera
views. Learning should start with a successful connection; the professional editor should
offer precise editing and reusable logic without requiring game progression. Shared input
conventions and visual hierarchy make these experiences feel related.

This pass improves the current React Forge application (`apps/forge`). The older Solid
Studio (`apps/web`) uses a separate model and contains the verified physical-board/KiCad
workflow. Forge's **Board preview** is a visualization. It does not establish electrical or
manufacturing correctness. The next substantial architectural milestone is a verified
realization mapping logical occurrences, ports, and bits to devices and numbered package
pins, with explicit power, ground, units, and copper connectivity.

No numerical product rating or claim of professional feature parity follows from these
checks. Student and engineer usability sessions remain necessary to measure learning,
discovery, editing speed, and enjoyment.

## Review and changes

| Before | After | Why |
|---|---|---|
| Lesson card and simulation controls occupied the same top lane | Lesson card has a dedicated lane below the controls | Instructions remain readable and actions remain reachable |
| Glossy chrome, strong purple substrate, and competing pill shapes | Quieter graphite surfaces, consistent corner treatment, restrained shadows | Gates, wires, and signal changes carry the visual emphasis |
| Muted metadata was hard to read; compact controls were difficult to hit | Brighter secondary text, a 14px base, 36px desktop and 44px touch targets on shared controls | Better reading and more forgiving input |
| Tablet project-name text could run under view controls | Name input is bounded by its flex container and uses ellipsis | Prevents overlap while preserving editable and accessible full names |
| Parts, layers, and saved cards used custom clickable containers | Native buttons with separate chip-edit/delete actions | Enter, Space, focus, and assistive technology follow platform behavior |
| Empty searches offered little recovery | Labeled search, clear actions, useful empty states, compatible-chip filtering | People can recover without losing their place |
| Global editor shortcuts could intercept native control input | Native controls own activation/navigation; mode-specific editor shortcuts match their hints | Controls behave as expected and help describes the actual interaction |
| Canceling a drag could leave temporary geometry or a held input | Escape, pointer cancellation, capture loss, and blur abandon gestures and release momentary inputs | Recovery preserves committed work and undo history |
| Escape on a label/name field could commit the draft | Escape cancels; Enter commits after composition finishes | Makes reversible editing predictable, including IME input |
| Modal surfaces relied on visual scrims | Native modal dialogs, contained focus, visible Close, and a durable Menu opener | Background controls are inert and closing a dialog returns people to their task |
| Command search focus appeared as clipped full-width lines | Rounded inset field with a complete visible focus outline | Clearer field boundaries and calmer focus treatment |
| Decorative Home 3D work could continue offscreen | Visibility-aware showcase lifecycle and deferred initialization | Actionable navigation gets priority; offscreen decoration should not consume resources |
| Forge's CSS conventions conflicted with the enabled design-system lint rules | Exact CSS registry, namespaced conflicting selectors, extracted layout styles, and paint tokens | Required lint checks pass without turning off shadcn rules |
| Physical metaphors implied more capability than the current model provides | Board preview naming in all six locales and explicit model boundaries in README/DESIGN | Gives users accurate expectations and defines a credible path toward physical design |

## Color declarations

The signal and component-family palette is preserved. New chrome tokens are defined in
`apps/forge/src/workspacePolish.css`; SVG/UI literals moved to paint tokens retain their
original rendered values in `apps/forge/src/inlineLayout.css`. WebGL material colors remain
renderer data. This is a targeted surface refinement rather than a wholesale gamut migration.

| Declaration | Before | After |
|---|---|---|
| `--workspace-panel` | New shared token; surfaces used local gradients/panel values | `oklch(0.205 0.018 265 / 0.97)` |
| `--workspace-border` | New shared token; surfaces used local borders | `oklch(0.333 0.015 265)` |
| `--workspace-hover` | New shared token | `oklch(0.255 0.018 265)` |
| `--workspace-selected` | New shared token | `oklch(0.29 0.045 265)` |
| `--workspace-ink` | New shared token | `oklch(0.925 0.012 265)` |
| `--workspace-muted` | New shared token | `oklch(0.705 0.022 265)` |
| `--workspace-focus` | New shared token; component focus colors varied | `oklch(0.96 0.009 265)` |
| `--workspace-shadow` | New shared token; many surfaces used larger black shadows | `0 8px 24px oklch(0.1 0.012 265 / 0.25)` |
| `--text-3` | `#6c7489` | `var(--workspace-muted)` |
| Game canvas background | Saturated decorative gradient | `radial-gradient(ellipse at 50% 45%, var(--panel) 0%, var(--canvas) 80%)` |

All new OKLCH colors use low chroma. Accessibility scans are scoped browser evidence;
they do not establish the contrast or accessibility of every canvas state.

## Validation

- `pnpm lint` passed after the final production changes. All six shadcn rules remain enabled.
  The registry validates 1,362 exact Forge CSS classes and rejects conflicting utility names.
  Log: `.local/forge-home-lifecycle-lint-final.log`.
- `pnpm test:forge`: 46 files and **533 tests passed**. This includes the simulation/model
  suite, gesture recovery, native-control keyboard handling, rendered search/placement,
  modal transitions, layout serialization, and Home showcase lifecycle.
  Log: `.local/forge-refinement-unit-final.log`.
- `pnpm build:forge` passed; `git diff --check` passed.
  Log: `.local/forge-refinement-build-final.log`.
- Native Commands/Shortcuts journeys passed at all three viewports: actual top-layer
  modality, inert background, empty-search recovery, contained Tab/Shift+Tab, Escape,
  persistent Menu focus return, and palette-to-help transitions. Scoped axe scans reported
  zero violations and captured runtime errors were empty.
  Log: `.local/forge-refinement-e2e-modal.log`.
- **Nine distinct Chromium journeys passed across focused runs**: three first-lesson
  journeys, three pro editing/saved-circuit journeys, and three native-dialog journeys.
  Each completed scoped axe scan reported zero violations, and captured runtime errors
  were empty. Graph checks compare both live JSON exports and saved work across all views.

| Journey | 1440×900 | 1024×768 | 800×1280 touch |
|---|---|---|---|
| First lesson: cancel incomplete wire, connect, toggle, complete | Pass | Pass | Pass; native touch wiring |
| Pro editing: search, placement, cancel/undo, projections, export, saved-card Enter/Space | Pass, 41.3s | Pass, 57.8s | Pass, 52.9s |
| Commands/help: modality, focus containment, empty recovery, closing and opener return | Pass, 3.5s | Pass, 3.8s | Pass, 2.9s |

Browser logs: `.local/forge-refinement-e2e-matrix.log` (initial four passes),
`.local/forge-refinement-e2e-pro-recheck.log` (desktop pro pass),
`.local/forge-refinement-e2e-touch-final.log` (touch pro pass), and
`.local/forge-refinement-e2e-modal.log` (three modal passes).

The first browser matrix passed four of six journeys. The two remaining pro journeys hit
their whole-test 90-second budgets after functional checks, with substantial software
WebGL cost; this did not establish a saved-card mismatch or a 90-second Home-specific
stall. The Home lifecycle waste was fixed independently from source evidence, and only
the two failed journeys were rechecked with their original budgets. Both passed. A new
portrait offscreen assertion first assumed that showing a saved card necessarily hid the
whole hero. Measured geometry disproved that assumption: the tall viewport still showed
the hero's bottom. The assertion now follows actual visibility; the desktop journey
verifies offscreen unmount, while lifecycle tests cover hidden state and stale callbacks.
These timings are observations from the native test environment, not a performance benchmark.

The production build still reports large-chunk warnings: the initial Forge index is about
348 KiB gzip and the lazy Scene3D chunk about 194 KiB gzip. This pass removes unnecessary
decorative work; it does not establish a comprehensive rendering-performance budget.

## Retained visual evidence

Desktop lesson and tablet editor screenshots show the actual UI rather than design mockups.
The native dialog screenshots were captured after the final shortcut and focus fixes.

![First completed connection](images/forge-refinement-first-lesson-solved-1440x900.png)

![Touch editor with selected NAND](images/forge-refinement-editor-selected-part-800x1280-touch.png)

![Command dialog with mode-correct shortcuts](images/forge-refinement-commands-dialog-1440x900.png)

## Reproduce

```sh
pnpm dev:forge
pnpm test:forge
pnpm build:forge
pnpm lint
FORGE_PLAYWRIGHT_REUSE_SERVER=1 pnpm --filter @signal-foundry/forge test:e2e
```

Native browser checks cover Chromium at 1440×900, 1024×768, and 800×1280 with touch
emulation. They use UI actions and exported/persisted project data rather than injecting
editor state. Touch wiring uses Chromium touch events. Physical tablet hardware and other
browser engines have not been validated by this pass.

## Preserved paint values extracted from UI declarations

These declarations replace repeated literals with named tokens; each token keeps the listed value.

| Token | Previous literal | New declaration value |
|---|---|---|
| `--forge-paint-depth` | `rgba(0, 0, 0, 0.4)` | `rgba(0, 0, 0, 0.4)` |
| `--forge-paint-shadow` | `rgba(0, 0, 0, 0.32)` | `rgba(0, 0, 0, 0.32)` |
| `--forge-paint-screen` | `#050608` | `#050608` |
| `--forge-paint-white` | `white` | `white` |
| `--forge-paint-black` | `black` | `black` |
| `--forge-paint-floor-panel` | `#171d29` | `#171d29` |
| `--forge-paint-floor-line` | `#1f2636` | `#1f2636` |
| `--forge-paint-transparent` | `rgba(0, 0, 0, 0)` | `rgba(0, 0, 0, 0)` |
| `--forge-paint-floor-shadow` | `rgba(0, 0, 0, 0.38)` | `rgba(0, 0, 0, 0.38)` |
| `--forge-paint-chip-start` | `#24476e` | `#24476e` |
| `--forge-paint-chip-end` | `#152a45` | `#152a45` |
| `--forge-paint-io-start` | `#1c5a47` | `#1c5a47` |
| `--forge-paint-io-end` | `#113529` | `#113529` |
| `--forge-paint-chip-glow` | `#7dd3fc` | `#7dd3fc` |
| `--forge-paint-io-glow` | `#6ee7b7` | `#6ee7b7` |
| `--forge-paint-logo` | `#151a26` | `#151a26` |
| `--forge-paint-result-wash` | `rgba(255, 181, 71, 0.06)` | `rgba(255, 181, 71, 0.06)` |
| `--forge-paint-result-line` | `rgba(255, 181, 71, 0.28)` | `rgba(255, 181, 71, 0.28)` |
| `--forge-hue-io` | `#2ee6a0` | `#2ee6a0` |
| `--forge-hue-gates` | `#8b7bff` | `#8b7bff` |
| `--forge-hue-wiring` | `#38c6ff` | `#38c6ff` |
| `--forge-hue-plexers` | `#ffb02e` | `#ffb02e` |
| `--forge-hue-arithmetic` | `#ff5fa2` | `#ff5fa2` |
| `--forge-hue-memory` | `#b78bff` | `#b78bff` |
| `--forge-hue-chips` | `#ffd23f` | `#ffd23f` |
| `--forge-hue-blue` | `#60a5fa` | `#60a5fa` |
| `--forge-hue-pink` | `#f472b6` | `#f472b6` |
| `--forge-hue-amber` | `#ffb547` | `#ffb547` |
| `--forge-hue-rose` | `#ff7ab6` | `#ff7ab6` |
| `--forge-hue-lilac` | `#c792ea` | `#c792ea` |
| `--forge-hue-gold` | `#ffd166` | `#ffd166` |
| `--forge-hue-mint` | `#7fdbca` | `#7fdbca` |
| `--forge-hue-purple` | `#a78bfa` | `#a78bfa` |
| `--forge-pixel-yellow` | `#facc15` | `#facc15` |
| `--forge-pixel-black` | `#05060a` | `#05060a` |
| `--forge-pixel-blue` | `#3b82f6` | `#3b82f6` |
| `--forge-pixel-green` | `#22c55e` | `#22c55e` |
| `--forge-pixel-cyan` | `#22d3ee` | `#22d3ee` |
| `--forge-pixel-red` | `#ef4444` | `#ef4444` |
| `--forge-pixel-magenta` | `#d946ef` | `#d946ef` |
| `--forge-pixel-white` | `#f8fafc` | `#f8fafc` |
| `--forge-paint-empty-pixel` | `#1c2333` | `#1c2333` |
