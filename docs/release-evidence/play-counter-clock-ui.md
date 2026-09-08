# Play counter clock controls

## Observed problem

The rendered visual-machine branch hid the sequential clock panel whenever the lab-coach policy allowed its dock. Hierarchy and width coaching then occupied much of the circuit canvas. Clock actions also used paragraph-length button labels. The separate “Tick” action actually cleared the recorded trace and sampled the current state without changing clock phase.

## Change

Play sequential missions show the clock panel by default. “More circuit tools” exposes the existing advanced coaching surfaces; returning to the clock hides those surfaces again. Studio and Classroom retain their previous surface policy. Clock setup and support remain available through a keyboard-operable native disclosure. Step clock is the primary action; all clock-panel buttons have a 44-pixel minimum height. English and Portuguese labels distinguish stepping the clock from starting a new trace.

## Verification

- Four rendered component tests cover action routing, disclosure state, trace-reset wording, and switching between clock controls and advanced tools.
- All five desktop Play browser flows pass, including machine preservation and reload.
- The visual branch checks the real clock button’s visibility and height, keyboard opening/closing of setup, and returning from advanced tools. At 1024×768 and 800×1280 it checks viewport visibility and an unobstructed trial click.
- Production build and web lint/typecheck pass.
- Browser screenshots: `counter-clock-controls.png`, `counter-clock-1024.png`, and `counter-clock-800.png` in the visual ownership test’s output directory. The 1440- and 1024-wide renders were inspected directly.

## Remaining evidence gaps

This validates control presentation and access, not a claim of 9/10 gameplay or teaching quality. The large metrics overlay still obscures circuit components, the counter needs a clearer live output readout, and the clock-to-measured-state path needs dedicated browser coverage. Advanced coaching remains dense when explicitly opened. Human beginner and voluntary-redesign validation is still outstanding.
