# Can a new player find the picture puzzle?

13 December 2026 · Four blind Luna agent sessions in Chromium

One Portuguese phone player took two detours and reported spending about 100 seconds looking for picture puzzles. A fresh agent on the revised layout tapped the pink heart first. Both finished the heart and created their own puzzles.

| Original 390 × 844 | Revised 390 × 844 | After solving |
| --- | --- | --- |
| ![Original home screen](luna/luna-phone-start.png) | ![All four cartridges on screen](luna/retest-pt-home.png) | ![AND makes the heart with Próximo in view](luna/retest-pt-win.png) |

## What we observed

Three independent agents started with clean offline copies. One explored freely, one looked for picture puzzles on a Portuguese touch screen, and one tried programming and reopened the app. A fourth agent tried the revised phone layout on the development server using screenshots and touch coordinates. All started without source access or earlier findings. Agent time includes tool use. These trials can reveal broken interactions but cannot establish human learning, retention, playtime or superiority over another game.

- **Phone.** The first player opened the [GPU finale](luna/luna-phone-gpu.png), then used Play and made a Pixel Run board. They found Bit Art by returning to Build and scrolling. Once there, they compared operators on the same pixel, solved the heart with AND and [made a two-gate smile](luna/luna-phone-solved.png). The repeat player tapped the heart at (303, 690), explained the intersection of the lit pixels, chose AND on the first attempt and [made a smile with OR](luna/retest-pt-custom-win.png).
- **First circuit.** The desktop player picked XOR by its displayed output. A [partially wired NAND](luna/luna-first-nand.png) appeared correct for one switch state. They recovered by toggling the switch and connecting the second pin. They later built AND independently, used one clue for OR and [created a puzzle](luna/luna-first-smile.png). The generated program was intimidating. Editing a move left a [contradictory direction comment](luna/luna-first-route.png).
- **Programming.** A player [earned credit without calling the helper](luna/luna-depth-nohelper.png). The lab also [suggested a circuit lesson](luna/luna-depth-add.png) while advancing to addition. The most interesting debugging moment came when they saw [zero wrap to 255](luna/luna-depth-wrap.png), guarded the loop and [reduced the run from 868 to 104 cycles](luna/luna-depth-faster.png). Nine wins and the custom language survived reopening. The lab reopened at Echo.

## Changes and checks

The phone layout places the game cartridges immediately below the primary mission. Tool links and the GPU preview follow them. Completing a picture brings the next action into view. The two input images, result and target remain visible together on the tested Portuguese screen.

Visible height of the Bit Art button on first load, measured in fresh offline Chromium contexts with the same viewport and locale before and after rebuilding the HTML file. The measure is the part of the button inside the viewport divided by its full height. It measures layout only.

| Viewport | Language | Before | After |
| --- | --- | ---: | ---: |
| 390 × 844 | Portuguese | 16% | 100% |
| 390 × 844 | English | 64% | 100% |
| 390 × 844 | Hindi | 39% | 100% |
| 375 × 667 | English | 0% | 100% |
| 1024 × 768, 1280 × 800, 1440 × 900 | English | 100% | 100% |

[Rebuilt offline opening](luna/rebuilt.png) · [Touch regression test](../../apps/forge/e2e/phone-discovery.spec.ts)

The NAND prompt names both inputs after the first connection. The GPU finale explains the 36 black pixels that match a blank display. The lab checks executed calls and returns, shows reference costs and removes the conflicting next goal. Generated move comments follow edited directions. The 3D camera now accounts for the picture panel when framing a circuit.

| Before Fit correction | Same puzzle after correction |
| --- | --- |
| ![Panel covers input A](luna/luna-first-3d.png) | ![Input A visible after Fit](luna/luna-first-after.png) |

## What to test with students

Give new players an unlabelled task to make a picture from two pictures. Record first tap, detours and whether they can predict a new pixel before pressing a gate. After the first circuit, ask why XOR worked for 1 + 1 and what happens for 1 + 0. The desktop agent could select the correct gate without explaining it. For returning players, check whether they find their previous program and choose another challenge without prompting. Keep a separate record of who voluntarily returns the next day.

## Follow-up · Draw a character and move it with code

A fifth independent Luna player used a clean 1280 × 800 Chromium window, screenshots and normal input. The goal was to make a playable character and move it with a program. The tester had no instructions about which game or gates to use.

They opened Pixel Run, found Character and edited the starter sprite. They chose a one-gate puzzle, solved it with OR and played as the result. They stepped through the supplied route, then typed their own sequence of down, right, up and left. It cleared the first board in four moves. The Step prompt helped them tell when a move was loaded and when it was sent.

| Draw | Solve | Step through the program | Clear the board |
| --- | --- | --- | --- |
| ![Sprite editor](luna/indie-draw.png) | ![Solved picture](luna/indie-match.png) | ![One command sent](luna/indie-step2.png) | ![Four-move solution](luna/indie-ownwin.png) |

The tester hesitated when Draw a character opened a screen titled Draw a puzzle. After this session, the character entry point retained its original title and gained a short explanation of how to unlock the drawing. A [browser test](../../apps/forge/e2e/runner.spec.ts) covers that handoff, the character appearing on the board, persistence and restoration of the original robot. A fresh human trial is still needed to check whether the new explanation works.

## Keeping the console still

A blind Luna playtest found that opening Add move wiped a winning replay. The editor now keeps the replay until the player chooses a move. Opening and closing the chooser is safe.

In a separate Chromium check, we measured the top edge of the handheld in the offline game. From a clean save, open Pixel Run, move right, move down to win, open the program and step once. The measurements below are in CSS pixels from the top of the viewport, rounded to the nearest pixel.

| 1280 × 800 | Open | Right | Win | Program | Step |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before | 221 | 249 | 198 | 249 | 304 |
| After | 210 | 210 | 210 | 210 | 210 |

The same sequence held at 143 px on a 390 × 844 phone viewport and 194 px at 1024 × 768. The initial desktop view went from 35 to 23 visible controls, including the navigation and handheld buttons. Board thumbnails now appear when the player opens the board selector.

| Before | After |
| --- | --- |
| ![Pixel Run with the board list expanded](luna/pixel-before.png) | ![Pixel Run with the current board selected](luna/pixel-after.png) |

[Step through the program](luna/pixel-stepping.png) · [Preview the light lesson on a phone](luna/switch-preview.png) · [Browser regression tests](../../apps/forge/e2e/steady-console.spec.ts)

These checks measure movement and control count. A longer human playtest is still needed to assess discovery, fatigue and replay value.
