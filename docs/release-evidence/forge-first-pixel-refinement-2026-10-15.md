# A switch becomes a pixel — 2026-10-15

This refinement makes a short, complete learning experience from existing digital-logic components. The learner connects a switch to a light, branches the same signal into a screen, and presses WRITE to store a pixel. Address controls and the real framebuffer support optional drawing. A prediction can be tested directly on that circuit, with no penalty or score for a mistaken guess. The next action opens the existing clocked raster-scanner/XOR-shader example.

| Before | After | Why |
| --- | --- | --- |
| Seven competing learning destinations | One first-pixel starting route, with additional destinations in a disclosure | Let beginners act before learning the app's organizational systems |
| `01` control hidden behind hover knowledge | Visible localized Signals control; on for fresh users, explicit off respected | Make the signature teaching feature discoverable |
| Build/check/repeat | Connect, observe, branch, store, predict, then explore a larger machine | Vary the kind of understanding instead of repeating gate drills |
| Canvas has no independent keyboard wiring path | Circuit navigator with native selection, live values, source-to-target connections, replacement/disconnect and history | Make existing circuits editable without precision pointing |
| Port actions lose focus when controls disappear | Focus returns to the component selector | Keep a continuous keyboard workflow |
| Numeric input bounds use the wrong property | Bounds come from the actual output pin, with clamped integer input | Keep shown input and simulated value consistent |
| Every output can become a live announcement | Port outputs explicitly have live announcements off; deliberate actions use status text | Avoid overwhelming screen readers on clocks |
| Journey misses course completion keys | Reads persisted `topic:` completion keys | Credit earned progress correctly |
| Workshop immediately grades against par | Neutral reference details require opt-in; personal records remain visible | Invite optimization without judging correctness |
| Input roads visually merge before the rule | Separate rule-stage inlets, direction marks, inline values | Avoid implying that input nets are electrically joined |
| Face, external ports and equation compete | Readable faces suppress redundant equations; grazing views fall back to screen text | Keep one clear explanation at a time |
| Lesson overlay can hide 3D parts, portrait screen can crop | Guided camera fits actual projected bounds into the available area | Preserve essential ports and screen across dimensions |
| Success content overfills the guide | Compact success state with optional prediction | Keep the next action visible |
| Workshop controls cover the order's Check action | Order controls occupy a separate row and framing reserves that space | Keep normal pointer interaction available without forced clicks |
| Router searches every trunk column even after finding a conflict-free optimum | Distance-bounded search with exhaustive equivalence checks and unchanged tie rules | Reduce scene and drag work without changing routes |
| A stalled frame can skip the lifetime of a teaching packet | A shared presentation clock caps frame advance while preserving captured values and unknown masks | Keep explanations readable without delaying the engine or changing factory production |
| GPU example opens as a distant, wide overview | The same nine components and twenty connections occupy 61×16 instead of 84×18 grid units, with short stage captions | Make the running machine and live values readable at the initial fit |
| Motion-enabled fast circuits become fields of tiny digits | Traveling words require an 18px projected tile and 8px separation from other traffic and static labels | Keep the overview clear while retaining readable captured bits at close zoom |

The circuit uses the existing engine. No mock output, second evaluator, fake saved pixel, or campaign completion is introduced. Screen contents are runtime simulation memory; the saved document preserves the circuit. Logic values illustrate information, not individual electrons or fluid flow.

## Integrated 3D art and correctness pass

The scene now has a finite slate work deck, lit ceramic shells, dark recessed controls and
screens, etched labels, softer wire colours, and a higher working camera angle. Transparent
decals expose the real lit surfaces instead of covering them with flat coloured stickers.
An independent visual review also found and fixed a vertically mirrored 3D framebuffer;
the upload explicitly maps engine top-left rows to the plane's UV coordinates, with a four-corner
geometry regression. A software-backend detector selects a cheaper renderer for SwiftShader,
llvmpipe and similar CPU rasterizers. Reduced motion alone no longer degrades editor graphics,
and the decorative Home preview yields to a static preview under reduced motion.

## Validation

- `pnpm test:forge --maxWorkers=2 --disableConsoleIntercept`: **746 tests passed across 79 files** after the final visibility change. The existing 1,995-part / 3,465-wire benchmark reported 119.0ms scene construction, 2.6ms nets, and 24.4ms for a move while other checks ran, against unchanged 300ms and 150ms limits. Host timings vary; the planner also has a deterministic bounded-work regression and a 400-pattern exhaustive equivalence oracle.
- Native first-pixel journeys passed at 1440×900, 1024×768, and 800×1280 touch. They use real wiring and framebuffer state, test a mistaken prediction without a penalty, verify projected screen bounds and matching screen orientation, and run accessibility scans at the start and completion with zero violations.
- The compact GPU continuation passed again at 1440×900. An exact 512-tick engine check matched all 256 expected framebuffer pixels across eight colours; all nine components and twenty connections remain intact.
- The native keyboard navigator, hints/experiments, Workshop check/return-to-original, and full junction truth/unknown/source-focus/native wire/undo journeys passed on desktop.
- The NAND native wiring/camera/accessibility journey passed. The retained-packet journey passed after the final visibility change, using native zoom to observe simultaneously retained `1` and newer `0` values at readable size.
- The running 250Hz GPU passed at 1280×720 with motion enabled, including accessibility and eight-frame traffic-size/spacing assertions. Its overview retained 17 static values/equations and omitted unreadable traveling words. The software-rendered test confirmed SwiftShader detection, pixel ratio 1, and disabled shadows. The live in-app browser was also reloaded and visually checked with the final renderer.
- `pnpm lint` and `pnpm build:forge` both passed after the final application changes. The production build retains its existing large-chunk advisory.

![Running GPU overview with motion enabled](images/forge-learning-gpu-motion-overview-1280x720.png)

## Scope

This is a learning/editor refinement. It does not connect Forge to the separate Studio/KiCad physical model, add fabrication verification, or establish professional GPU-design readiness. Novice usability observation remains necessary to assess pacing and comprehension.
