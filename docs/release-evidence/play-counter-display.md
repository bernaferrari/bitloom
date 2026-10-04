# Play counter → live display

The visual ownership path now continues from the completed counter to **Live counter display**, rather than returning to First light. The player wires the reusable counter chip's Q3–Q0 outputs to a hex display's D3–D0 inputs. This gives the counter a concrete visual use and introduces bit significance and hexadecimal digits.

The transition flushes the live source document before taking its snapshot. It creates a separate sheet containing a copy of the working circuit and one unconnected display, preserving the original counter and referenced chip documents. Repeated transitions reuse the destination. Per-sheet mission metadata restores the appropriate task when returning to the source or reloading the display. Saving failure prevents navigation.

The new task checks 33 sequential states: the initial zero, all sixteen rising edges including wrap, and all sixteen falling-edge holds. It measures both the counter outputs and the actual hex-display input nodes. Disconnected and swapped display wiring fail even when the counter itself remains correct. Completion stays on the construction for exploration; it does not falsely mark the full curriculum complete or offer an inert Next button.

## Defects found through rendered verification

- The scalar signal presentation omitted the named pins of hex, seven-segment, and bit-bar instruments. The mission checker could pass while the rendered hex digit stayed at zero. The presentation now maps all their input pins. Hex rendering shows X for unknown or missing bits instead of inventing zero.
- Initial camera framing could override Reset zoom during its animation and move pins while the player began wiring. Fit animation now returns a cancellation handle; direct camera controls, pointer-down, replacement fits, and editor cleanup cancel pending frames.

## Verification

- 31 focused tests passed across display task behavior, saved transitions, Play completion, mission hydration/launch, and camera cancellation.
- 27 focused instrument, scene, debug snapshot, and display tests passed, including disconnected/swapped wiring, hex bit mapping, valid digits, and unknown signals. These overlap the preceding suite; counts are not additive.
- Six rendered mission-overlay tests passed, including suppression of the terminal task's Next button.
- All five desktop Play flows passed. The first-hour flow earns its campaign state through editor actions and reaches the new display task without fabricating certification completion. The accelerated ownership flow separately exercises full counter/chip behavior.
- A subsequent visual ownership run passed with real mouse drags from the chip's output pins to the display, every rendered hex digit, falling-edge holds, original-counter restoration, and persistence of the four added wires after reload. Read-only scene diagnostics verify the actual hex digit sent to the renderer, rather than treating the mission check as proof of presentation.
- Inspected the screenshot at count 15: the live display reads F and the clock readout shows 1111 / 15.
- Web build, full lint/typecheck, and whitespace checks passed. Core editor bundle: 225 KiB gzip, below its 300 KiB budget.

![Counter drives a live hexadecimal display](images/counter-live-display.png)

## Remaining scope

This is a working continuation, not completion of the 9/10 goal. The display task is not yet a finite production workload and does not prove meaningful architectural scaling. The next visual construction should use the counter as a frame or pixel address, then expose a measurable workload that benefits from an improved design. Existing generic ghost/factory notifications and overlay placement still need visual review. No human enjoyment, independent learning transfer, or 9/10 rating is claimed.
