# Signal Foundry UI redesign scorecard

This scorecard is based on the rendered production app, not source-code proxies. The baseline was
reviewed at desktop and 800 × 1280 touch viewports on 2026-08-30. A surface does not earn 9/10
until its screenshot, keyboard/touch flow, and responsive state all pass.

## Visual recalibration — 2026-08-30

A direct product-owner comparison against FigJam and Turing Complete invalidated the editor's
earlier 9.x craft score. The automated gates proved consistency, accessibility, and interaction
coverage, but they did not measure whether the canvas felt calm, coherent, friendly, or immediately
legible. The live editor still read as a thin monochrome CAD/debug canvas: the grid competed with
the work, components looked like glyphs instead of manipulable objects, pins and negation bubbles
created visual noise, and multiple teaching surfaces competed for attention. The honest current
owner calibration is **6–7/10**, so the editor rows below are reopened. No automated proxy may
promote them back to 9/10 without direct visual acceptance and novice evidence.

## Design contract

- The circuit canvas or the current learning step is the visual protagonist.
- One primary action is obvious in every state; advanced tools stay one gesture away.
- Product copy names the task and outcome. Internal contract language such as `Law:` never appears
  in ordinary UI, and the product name is not repeated inside every sentence or accessible label.
- Body copy is at least 14px with comfortable leading. Captions may use 12–13px; nothing is smaller.
- Color comes from one sRGB-safe OKLCH token system. Lightness creates hierarchy; accent chroma is
  reserved for selection, focus, and progress.
- Raised surfaces use the shared elevation stack; separation uses hairline borders. Nested radii are
  concentric.
- Desktop controls provide at least 40px hit areas; touch controls provide 44px. Focus is visible,
  modals restore focus, hidden panels are not tabbable, and motion has a reduced-motion path.
- Loading states reserve the final geometry. Dynamic numbers use tabular figures.

## Baseline review

| Before                                                                                                                                                                              | After                                                                                                                                                                                                                     | Why                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Home is a small left-aligned island above a mostly empty page.                                                                                                                      | Use a centered, bounded launcher grid with project continuity on the left and a purposeful circuit preview or recent-work surface on the right; fill the viewport without stretching the reading measure.                 | The current composition feels unfinished and wastes most of the screen.                                      |
| First-run dialog compresses explanation, help, certification, and browsing into three competing actions.                                                                            | Give the dialog one clear `Build your first circuit` action, one quiet `Explore projects` link, a short three-step preview, and contextual help outside the primary action stack.                                         | Onboarding should deliver value in one step, not ask the learner to choose among product concepts.           |
| Learn is a dense wall of tiny `Law:` prose, repeated product naming, equal-weight stages, and flat cards.                                                                           | Lead with `Continue learning`, show the six-stage path as a legible progression, reveal only the current stage's capsules, and separate optional practice/retention into a quiet secondary section.                       | Learners need current position, next action, and progress before curriculum detail.                          |
| The editor simultaneously shows expanded assets, a floating top bar, a bottom dock, board status, mission overlays, lens controls, budgets, throughput, and a text-heavy inspector. | Keep a stable top command bar, one compact tool rail, and a contextual inspector. Collapse asset categories by default, merge status into the command bar, and reveal metrics/lenses only when the active task uses them. | Figma-level tools preserve power through progressive disclosure; the canvas must dominate.                   |
| Mission prompts repeat `Law:` and `Living Device` across headings, buttons, status, help, and ARIA labels.                                                                          | Use concise task copy (`Place a NOT gate`, `Predict Y`, `Test circuit`) and reserve explanation for one expandable teaching note. Accessible names describe the action once.                                              | Repetition destroys hierarchy and makes both visual scanning and screen-reader output exhausting.            |
| At 800 × 1280 the editor keeps a fixed right rail, clips long controls, overlaps the mission coach, and leaves a narrow canvas.                                                     | Turn inspector/assets into mutually exclusive edge sheets, keep the canvas full width, anchor the next action above the safe area, and close sheets after selection/place actions when appropriate.                       | Touch layouts cannot be a compressed desktop layout; the current state is functionally and visually blocked. |

## Surface scorecard

These are engineering/design-review scores against the contract above, not a claim of measured user
satisfaction. The post-redesign scores were independently reviewed from the settled production
screenshot corpus on 2026-08-30.

The table below records the earlier visual and design-engineering review. It does **not** score whether a new
learner can operate the editor as directly as Figma. Interaction intuitiveness has its own evidence
and scorecard in the next section. Reopened rows show the current owner calibration rather than the
superseded automated score.

| Surface               | Baseline | Hierarchy | Clarity | Density | Consistency | Polish | Accessibility |  Post-redesign |
| --------------------- | -------: | --------: | ------: | ------: | ----------: | -----: | ------------: | -------------: |
| Home + first run      |      4.5 |       9.4 |     9.5 |     9.3 |         9.4 |    9.3 |           9.4 |           9.38 |
| Learn/curriculum      |      2.7 |       9.4 |     9.3 |     9.1 |         9.3 |    9.2 |           9.4 |           9.28 |
| Editor desktop        |      2.5 |       7.2 |     6.7 |     6.4 |         7.4 |    6.2 |           9.4 | 6.7 · reopened |
| Editor touch          |      1.5 |       7.0 |     6.5 |     6.2 |         7.2 |    6.1 |           9.4 | 6.6 · reopened |
| Mission/assessment    |      3.3 |       7.4 |     7.0 |     6.5 |         7.3 |    6.5 |           9.4 | 7.0 · reopened |
| Settings/share        |        — |       9.3 |     9.3 |     9.1 |         9.4 |    9.2 |           9.4 |           9.28 |
| Support               |        — |       9.3 |     9.4 |     9.2 |         9.3 |    9.2 |           9.4 |           9.30 |
| Recovery              |        — |       9.4 |     9.5 |     9.3 |         9.4 |    9.3 |           9.5 |           9.40 |
| Product status        |        — |       9.3 |     9.4 |     9.2 |         9.4 |    9.2 |           9.4 |           9.32 |
| Analytics             |        — |       9.3 |     9.3 |     9.1 |         9.4 |    9.2 |           9.3 |           9.27 |
| Loading/missing/crash |        — |       9.4 |     9.5 |     9.3 |         9.4 |    9.3 |           9.5 |           9.40 |

## Interaction intuitiveness scorecard

The Figma benchmark is behavioral: act on the object, see the state where the action happens, and
recover without reading documentation. A quiet screenshot cannot earn points here. The original
2026-08-30 production audit scored 5.1: selection actions were distant, tool state was subtle, pins
required precision clicks, wiring did not clearly confirm commit, and the palette repeated parts
while exposing too much at once.

The post-redesign column is an automated production-browser proxy scored against the same rubric.
It is not a usability-study result. Human novice timing, first-attempt success, and SUS remain
unmeasured until the external study runs.

| Dimension                     | Baseline | Automated proxy | Human evidence | 9/10 requirement                                                                              |
| ----------------------------- | -------: | --------------: | -------------- | --------------------------------------------------------------------------------------------- |
| Directness                    |      5.5 |             9.2 | Pending        | Drag from a part or pin to perform the expected action; tool preselection is optional.        |
| Locality                      |      4.5 |             9.2 | Pending        | Selection actions and valid connection targets appear beside the object being acted on.       |
| Discoverability               |      5.0 |             9.1 | Pending        | Cursor, ghost, active tool, shortcut, and next action are legible without opening Help.       |
| Forgiveness                   |      4.0 |             9.2 | Pending        | Generous magnetic targets, explicit invalid states, safe cancel, and no dead-click ambiguity. |
| Reversibility                 |      6.5 |             9.3 | Pending        | Move, duplicate, delete, wire, and property edits have predictable Escape and undo behavior.  |
| Consistency                   |      5.5 |             9.1 | Pending        | Click, drag, keyboard, and touch variants share one state model and feedback language.        |
| No-read first use             |      4.5 |             9.0 | Pending        | Place, wire, edit, simulate, and repair a first circuit without opening Help.                 |
| **Interaction intuitiveness** |  **5.1** |        **9.16** | **Unmeasured** | Every dimension is at least 9.0 in production; human and automated results stay separate.     |

The 9.x surface and automated interaction scores are engineering evidence. They must never be
presented as measured novice satisfaction, learning efficacy, or SUS.

### Interaction acceptance loop

1. Choose or drag a part and see an accurate placement ghost at the cursor.
2. Place it, then move it directly; selection exposes a nearby non-obscuring action surface.
3. Drag from a pin to a highlighted valid pin using generous magnetic hit zones; release commits.
4. Duplicate, edit, delete, cancel, and undo using visible actions and standard shortcuts.
5. Run the circuit, understand success or failure at the affected objects, and repair it in place.

Automated production gates must exercise that loop at 1440 × 900, 1024 × 768, and 800 × 1280 with
mouse, keyboard, and touch input. They must fail on dead clicks, hidden modal state, imprecise-only
targets, overlapping chrome, lost focus, uncommitted gestures, or browser errors. A separate novice
study remains required for completion time, first-attempt success, SUS, learning gain, and educator
confidence; automation is only a behavioral proxy.

## Required evidence

For every scored surface, retain screenshots at 1440 × 900, 1024 × 768, and 800 × 1280 for the
relevant empty, loading, populated, selected, success, and failure states. Pair screenshots with a
task-based Playwright flow, keyboard-only pass, touch-target/viewport audit, and automated contrast
check. Update the score only when all evidence for that row is green.

## Post-redesign evidence

- A second cross-surface production pass on 2026-08-30 exercised 64 browser flows across
  1440 × 900, 1024 × 768, and 800 × 1280 (8 deliberate viewport-specific skips). It rechecked
  Home, onboarding, Learn, Support, Recovery, Store/status, Analytics, Quiz, project system states,
  editor settings/share/mission, contextual actions, reduced motion, forced colors, touch floors,
  axe, and EN/PT presentation copy with no failures. The first certification launch now contains
  exactly the intended three-part scaffold instead of a duplicated seed.
- 51 retained production Playwright screenshots cover Home/welcome, project empty/recent/light,
  Learn first-time/returning, editor empty/mission/selected/simulating and its sheets, Support,
  Recovery, Status, Analytics, Quiz, Settings, Share, and project loading/missing/crash states.
- Required production viewports are 1440 × 900, 1024 × 768, and 800 × 1280. Compact assets and
  inspector are mutually exclusive 360px edge sheets; the closed canvas remains full width.
- The EN/PT presentation-copy gate passes at all three viewports with no internal `Law:`/product-name
  markers in ordinary task UI, concise action names and statuses, deliberate teaching disclosures,
  and no serious or critical axe findings.
- Home/Learn route task gates, editor viewport/overlay/critical-workflow gates, secondary-surface
  task gates, rendered tests, typecheck, maintainability ratchets, production build, and bundle
  budgets are green. The core editor is 225 KiB gzip against a 300 KiB ceiling; aggregate responsive
  CSS is 40 KiB gzip against a measured-plus-10% 44,638-byte ceiling.
- The no-read production matrix passes all 29 applicable cases across 1440 × 900, 1024 × 768,
  and 800 × 1280 (16 deliberate viewport-specific skips). It covers palette click and drag,
  magnetic mouse/touch wiring, selection, move, contextual edit, duplicate, delete, one-unit undo,
  redo, simulation, save/reload, keyboard focus, overlap lanes, forced colors, and axe checks with no
  browser errors. Secondary surfaces and EN/PT presentation copy pass 30/30 at the same viewports.
- Regression fixes discovered by that matrix include stable pointer ownership, magnetic refresh
  without recursive updates, Alt-drag as one undo item, a reactive right-click selection menu,
  palette search fallback for progressively disclosed parts, and learner-facing assessment terms.
- External participant usability, engagement, educator, and learning-outcome studies remain a
  separate evidence requirement. These craft scores must not be presented as SUS, efficacy, or
  retention results.
