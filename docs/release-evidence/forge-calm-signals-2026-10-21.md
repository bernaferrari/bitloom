# A calmer circuit workbench — 21 October 2026

The user reported that the canvas was visually polluted. The preceding transport pass made logic more observable, but the default small-circuit policy gave every extra port value, rule face and moving sample equal permission to appear.

| Before | After | Why |
| --- | --- | --- |
| Small circuits automatically exposed full instrumentation | Every contextual overview starts quiet | A six-part circuit should be as composed as a large one |
| Outside port values and equations repeated a readable gate face | The face supplies the readouts it actually paints | One visual channel for each observation |
| A narrow or inverted face could lack an output numeral | Uncovered pins keep their outside readout | Subtraction must not hide information |
| A visible but foreshortened face could replace readable labels | Projected text size controls whether the face can replace them | Visibility alone does not establish legibility |
| Signals displayed “01”, “Auto” and a permanent active background | A quiet Signals disclosure offers On selection, All signals and Hidden | The control explains its behavior without competing with the circuit |
| Idle guidance added another permanent canvas annotation | Guidance lives with the signal choices | Keep the work surface clear |
| A fallback explanation could sit behind the command dock | Captions try clear space above the gate when controls block the space below | Detail must stay readable when requested |

![Quiet spatial overview](images/forge-calm-signals-overview-iso-1440x900.png)

![Selecting one gate reveals its explanation](images/forge-calm-signals-focused-iso-1440x900.png)

## Behavior

The default view retains authored labels, recognizable gate silhouettes, wire state colours and source/output hardware values. Selecting a component or exact wire reveals bounded observations and transport. Operating an input includes its immediate receiving gate and result, without recursively expanding the machine. All signals remains an explicit way to view the full teaching conveyor; Hidden removes the extra layer while real simulation and hardware feedback continue.

Gate-face subtraction is based on actual coverage. Binary gate faces carry their input/output observations; a unary face or an inverted output retains its external fallback. A unary face paints only a symbol, so its complete outside equation remains available too. Face visibility also requires sufficient projected rule text size. The independent semantic port descriptions remain available.

Two correctness issues were found during this pass. A source-focused 3D equation used only the visible subset of inputs, which could reduce `0 OR X → X` to `0 → X`; equations now read all actual gate inputs. The 2D traffic caller also passed an unexpanded source focus, dropping the immediate receiving gate's output route. A regression at the real layout call site now covers that one-hop path and excludes unrelated branches.

Native screenshot review also caught a NOT caption under the command dock. Both renderers now share actual control-bound measurements. The spatial scene caches those bounds and invalidates them when controls resize, appear or disappear, rather than reading layout on every camera frame. Label placement reserves the control area and tries an above-body fallback; disposal removes the observers.

## Verification

- `pnpm lint`: passed, including the exact CSS registry and repository package checks. Existing warnings remain.
- `pnpm test:forge`: 149 files, 1,304 tests passed.
- `pnpm build:forge`: passed. Existing large-chunk warnings remain.
- Direct regressions cover quiet small/dense overviews, deliberate All, exact wire scope, source consequences, complete gate equations, per-pin readout coverage in all four rotations, readable fallbacks, reduced motion and unchanged simulation/document state.

- Native calm-view checks: six passed in schematic, 2.5D and 3D across desktop and touch. They count captured packets and continuous carriers, exercise real gate selection/deselection and signal choices, and verify that actual input/output states and the saved document remain correct.

- Full transport: both 2D desktop/touch cases passed. All four spatial cases passed again after the dock fix, checking sustained transport, actual contrasting gate/wire pixels, real input changes, reduced motion, and unchanged simulator runtime from animation alone.
- The final four spatial cases additionally require every visible port/equation to avoid the actual dock, and the full NOT equation to remain inside the viewport at a readable font size for both input states and reduced motion.
- Native zoom steps wait for the real camera animation to settle and require readable gate faces before asserting internal gate traffic. The original desktop harness could overshoot because it checked the face before the camera had settled; a later touch view correctly required a closer reading distance.
- Manually verified the rebuilt production preview in Chrome using the user's saved Half adder. Schematic and 3D open with the quiet default and the new Signals control. The existing saved wiring was preserved, and the app remains open in 3D.
