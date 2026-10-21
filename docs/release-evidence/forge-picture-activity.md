# Picture-making and pixel explanations

The GPU example is an editable three-stage machine. Its optional guide now connects an independent prediction, a real circuit change, the actual drawn frame, and free creation.

## Behavior

- The first-pixel completion action saves the current project before opening a separately saved GPU. A failed save keeps the original on screen.
- A new prediction is never preselected or graded. Committing it saves an independently recoverable starting GPU, then exposes the target picture.
- The rule selector changes the actual shader gate through the editor's existing undoable operation. Equivalent implementations also qualify: the reference image is independent of part kinds and labels.
- Drawing resets the live machine and runs its real scanner. Completion requires all 256 addresses to have known writes and the actual framebuffer to match the target. Known black writes count; untouched and unknown pixels do not.
- Guide progress and the chosen prediction persist in the project. Guidance does not consume the circuit's Undo history. The guide joins the selected shader's inspector and yields to other component inspection.
- Guidance starts as a compact optional invitation. Tucking it away, pressing Escape, or choosing “Explore freely” preserves the working circuit and actual learning stage. The invitation remains available to reopen it. Presentation and uncommitted prediction drafts are stored separately on the device, bounded to 24 projects; they do not recompile the circuit, reset memory, clear an active causal recording, or manufacture a committed prediction.
- Older projects whose guide was dismissed as “finished” can reopen guidance without receiving completion credit. A new prediction is committed only by the person's explicit action.
- Optional optimization opens a separately saved copy and captures a reproducible 256-clock-cycle framebuffer workload. Its check compares the real simulated pixels, independent of browser animation speed. It is a bounded behavioral check, not an equivalence proof for all possible temporal behavior.
- Optimization failures preserve one useful counterexample with captured inputs, expected outputs, and actual outputs. Only explicitly combinational checks offer one-row input replay; sequential and frame cases require their history and do not offer that shortcut.

## Selected-pixel inspection

The selected screen's “Why this pixel?” section shows actual stored pixels, keyboard and coordinate selection, and current arriving X/Y/C values. It distinguishes known black, untouched black, and unknown color shown dark.

An existing retained write can be frozen without pausing the machine. “Capture next write · pause” records until the selected address is actually written, then pauses by explicit request. The engine's captured inputs and causal ancestors are frozen synchronously before the bounded recorder can evict them. Unrecorded causes are never reconstructed or invented.

Capture state belongs to the project, simulation root, active sheet, and hierarchical occurrence. Switching to a sheet with reused part IDs discards its armed capture. Closing the section cancels recording started by that section.

## Verification

- Forge typecheck passed.
- 70 focused tests passed across 10 files covering live GPU frame behavior, equivalent NAND/NOT construction, known-black/unknown writes, incomplete-frame rejection, persistent safe copies, undo, optimization counterexamples, six-language guidance, selected-pixel capture, and reused root-sheet identities.
- Browser evidence is recorded by `apps/forge/e2e/picture-activity.spec.ts` on desktop, compact desktop, and touch tablet. It uses actual editor state and simulated framebuffer observations; no simulation engine is mocked.
- The optional-guide refinement passed 19 focused tests across three files and all nine picture/pixel browser cases. Guide-only checks were then repeated on all three profiles, with actual touchscreen taps on the tablet profile. They checked the 44px tuck target, bounded compact card, unchanged circuit/runtime during presentation changes, and draft restoration after reopening the saved project.

This verifies behavior and interaction. It does not establish novice learning outcomes, comparative usability, or industrial readiness.
