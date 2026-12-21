# Logigood student workbench

A student should be able to explain why a circuit works, change it, and prove it still works. The most useful design test is watching a student fix a mistake without help.

## Try the current build

Run `pnpm dev:forge` and visit `http://127.0.0.1:5180/#/starter`. A fresh visit starts on Learn with the calculator repair. Choose Build to open the half adder or resume a personal design. Use `#/` to reach the library and saved projects. Use `#/build` for the most recent design or an empty editor.

[Schematic screenshot](logigood-schematic.png) · [3D screenshot](logigood-spatial.png)

1. Predict what will happen to Sum when you turn B on. Try it. The two digits in the result are Carry and Sum, in that order.
2. Choose **Play all rows** or drag across the traces. Each column represents one input combination, ordered from top to bottom in the truth table. Use the arrow keys to move between combinations. Check that the switches, lamps and equation agree. Try the same row in 3D. Zoom in to inspect the gates, then return to 2D.
3. With both inputs on, start the wiring puzzle. Drag from a pin on the switch onto the light and test it. In 2D the editor previews the nearest compatible free pin.
4. Create a new circuit. Place two switches, an XOR and a light. Connect the pins, then use the truth table to test all four cases. Change a connection, undo and retest.

On a wide screen, the panel icon or Cmd/Ctrl + backslash toggles focus mode and reframes the circuit. Double-click empty canvas to find parts while the shelves are hidden.

The starter is disposable until a document edit creates a normal project. The compact table uses a separate simulation for small, flat combinational circuits. Larger designs still use the analysis tools. The 3D view illustrates logic. It does not predict physical board performance.

## What to test with students

Recruit students who are new to logic and students who have already used Logisim. Include a US lab, an Indian lab and a Brazilian lab. Offer the student's preferred language and test on their own laptop or lab machine. Record language, device, input method, prior experience and whether a facilitator intervened. Do not infer language from country.

Use two matched circuits and alternate which editor each student tries first. Give goals without naming controls. Record first action, time to correct result, incorrect connections, undos and requests for help. Ask students to explain the result before disclosing the expected answer.

| Task | Proposed target |
| --- | --- |
| Make Carry light up and explain why Sum goes out | 9 of 10 beginners within 45 seconds |
| Build XOR from a blank sheet and verify all four rows | 8 of 10 beginners within 3 minutes without hints |
| Repair an incorrect gate in an unfamiliar circuit | Faster median completion than Logisim with no increase in errors |
| Switch to 3D, trace a signal and resume editing in 2D | No lost edits, selections or inputs |
| Exchange a course circuit with a lab partner | Same outputs on every supported input vector, visible warning for unsupported features |

These are targets. There are no student results yet. Report counts per cohort alongside medians and examples of confusion. Ask which editor students would choose for the next assignment and why.

## Next engineering decisions

1. **Wiring.** If students repeatedly miss pins, show valid nearby targets before dragging and preview the connection on approach. Measure wrong snaps as well as speed. Keep click-to-connect and drag equivalent.
2. **Debugging.** Let a student choose an incorrect output and follow the responsible inputs backwards across chips. Preserve unknown values and distinguish simulated transitions from animation.
3. **Spatial editing.** Test whether opening a gate in 3D helps students explain the corresponding truth table. Keep 2D sufficient for every graded task. Profile on integrated graphics.
4. **Course compatibility.** Collect permission-cleared lab files, compare import and re-export against reference vectors, and surface losses before saving. Track unsupported components separately from passing circuits.
