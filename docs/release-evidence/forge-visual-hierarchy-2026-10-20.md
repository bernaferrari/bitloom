# Visual hierarchy and everyday building — 2026-10-20

This refinement builds on the earlier workbench pass. The focus is faster reading, quieter context, and clearer next actions across mouse, keyboard, and touch.

| Before | After | Why |
| --- | --- | --- |
| Part explanations were tiny single-line ellipses | 12px descriptions use two lines, with wrapper padding reclaimed | More useful explanation without doubling row height |
| Search could hide useful matches behind a category | Contextual recovery shows matches elsewhere and offers Browse all parts | Recover without an accidental placement or losing search intent |
| Quick Add had two adjacent X controls | Text Clear and icon Close have distinct labels | Make reset and dismissal predictable |
| Keyboard results could disappear under sticky search controls | Scroll clearance uses the actual tools height | Keep focus visible with Tab and arrow navigation |
| Chip Place/Open targets overlapped slightly | Separate 44px targets have a gap | Prevent ambiguous taps |
| The lesson occupied a large touch card; collapsing removed the task | Collapsed mode retains instruction, plain Output/Input cue, Connect ports, and repairs | Recover canvas space while keeping the next action clear |
| A successfully connected light still prompted connecting it | The instruction changes to Turn SIGNAL on | Guide the action still needed |
| Long bus values formed hard-to-read strings | Auto uses compact wide values; Binary, Hex, and Decimal are explicit choices | Support both learning bits and inspecting larger words |
| Numeric formats cannot express partially known bits | Unknown positions remain exact grouped binary with an explanation | Preserve real simulator information |
| A 32-bit Number In value crossed its controls and port | The housing reserves the maximum word length for its configured width | Keep the full value readable without shrinking type or changing size on each input |
| Live source values could cover the classic bus-width mark | Both annotations share exclusion geometry; values try the nearest clear positions first | Keep width and exact live values readable together through rotation and zoom |
| Close-up floor notes became giant background lettering | Their actual projected type is capped at 20px, including near-plane crossings | Keep gates and live signals prominent |
| Notes could sit outside the logical work slab and overview framing | The logical deck and Fit circuit include complete note extents | Keep circuit context together; note-only designs can be framed |

The Inspector preference follows signal navigation without entering document history. Binary values retain every bit; decimal 32-bit values remain unsigned. The 3D note change retains full text and world anchors, restores ordinary sizing at overview zoom, and reuses meshes/textures. PCB framing and Fit selection retain their existing behavior.

## Browser evidence

- Readable parts: [desktop](images/forge-catalog-readable-descriptions-1440x900.png), [touch](images/forge-catalog-readable-descriptions-800x1280-touch.png).
- Quick Add: [desktop](images/forge-quick-add-readable-descriptions-1440x900.png), [touch](images/forge-quick-add-readable-descriptions-800x1280-touch.png).
- Compact task card: [desktop](images/forge-first-pixel-task-card-1440x900.png), [touch](images/forge-first-pixel-task-card-800x1280-touch.png).
- Full wide values: [desktop](images/forge-readable-buses-1440x900.png), [touch](images/forge-readable-buses-800x1280-touch.png).
- Rotated bus annotations: [desktop](images/forge-bus-width-rotated-1440x900.png), [touch](images/forge-bus-width-rotated-800x1280-touch.png).
- Quieter 3D context: [GPU close-up](images/forge-floor-notes-gpu-close-1440x900.png), [half-adder overview](images/forge-floor-notes-half-adder-overview-1440x900.png), [touch overview](images/forge-floor-notes-half-adder-overview-800x1280-touch.png).

The touch lesson card measures 251px collapsed versus 360px expanded, saving 109px. The desktop card measures 307px versus 511px. All six locales fit at 390px width with 48px wiring controls. French/Hindi Quick Add retains at least 100px of text-entry space at 320px. Catalog/placement journeys include 12 clean accessibility scans; the task and value journeys also report no accessibility violations or page errors.

The value journey imports a real 32-bit circuit, changes live inputs, selects numeric formats, follows connected parts, verifies exact partial unknowns, exports the unchanged document, and undoes the original label edit in one step. Its width check observes the actual painted canvas text against the SVG live-value bounds, including a rotated source at closer zoom. Sixteen engine→scene→overlay regression cases cover all four component rotations at four zoom levels while retaining all three live values. Note journeys cover GPU and half-adder overview→focus→overview transitions and a note-only design; full text, origins, document, and history remain unchanged. Browser test files are `signal-values.spec.ts`, `catalog-reading-refinement.spec.ts`, `first-pixel-task-card.spec.ts`, and `floor-note-hierarchy.spec.ts` under `apps/forge/e2e/`.

The final value journeys pass on desktop and touch (2/2, 10.0s), including rotated 203% views. Touch canvas captures use Hide panels and Zoom to fit; Inspector assertions use the open panels. The final log is `.local/forge-bus-width-clearance-final-2026-10-20.log`, with browser artifacts in `apps/forge/test-results/bus-width-clearance-final/`.

## Final verification

- CSS registry: 1,480 exact classes; all shadcn lint rules remain enabled.
- `pnpm lint`: passes across the workspace.
- `pnpm --filter @signal-foundry/forge exec vitest run src --maxWorkers=2`: 882 tests pass in 93 files.
- `pnpm build:forge`: passes; the existing large-chunk advisory remains.
- `git diff --check`: clean.
- Rebuilt production preview at `http://127.0.0.1:4173/`: HTTP 200.

Aggregate command output is saved in `.local/forge-visual-hierarchy-2026-10-20-final-{lint,tests,build}.log`. Visual review used the captured real-browser desktop/touch journeys and their screenshots. This pass did not perform a native macOS app smoke test while the host was locked.

This evidence supports the scoped interface refinement. Novice observation, larger-circuit work, and the logical-to-physical engineering workflow remain wider product validation.
