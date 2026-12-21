# Draw a picture. Turn it into a circuit.

Open [Bit Art](http://127.0.0.1:5180/#/machine/art) with the local server running, or choose **Play → Bit Art** on the console. Try **Enter code** with `BA1-89K7-XZX5-ZXD3-RG10` for a two-gate puzzle.

## Make a puzzle for a friend

Choose **Draw a puzzle**. Drag across the 8×8 grid to paint. Start on gold to erase. **Mirror** draws both sides together. **Undo** removes one whole stroke. On a keyboard, move with the arrow keys and press Space to toggle a square. Collected pictures and the current custom puzzle can be remixed as templates.

![Editing the starter sprite with live starting layers and four collected templates](bit-art-maker.png)

Leave at least one square lit and one dark. Choose one to four gates. Each starting gate needs a change. **Shuffle** creates another puzzle from your picture. **Play puzzle** lets you try it before sharing.

**Copy code** gives your friend the same drawing, layers and starting gates. They can type it into **Enter code** on another device, including an offline desktop build. If clipboard access is blocked, the code is selected for manual copying. Your draft and eight most recently played custom puzzles stay on this device. **Replay** resets the current puzzle. **New mix** changes the layers after a win.

## Follow a pixel through the gates

Select **Find a mismatch**. The highlighted square appears in every picture and in each step at the top. Read the steps left to right. The previous result feeds the next gate alongside a fresh layer. Change a step and watch the final picture update.

![The first result feeds the second gate, with the selected pixel traced above both steps](bit-art-steps.png)

## Open the wiring

Choose **Inspect circuit** to open an editable copy. Each layer becomes a switch. The selected pixel sets their initial values. Tap either picture in the editor to switch inputs. White outlines show every pixel with the same inputs. Disconnect the light and the affected pixels turn pink. Undo restores the wiring.

![A solved picture represented by three switches, two gates and a light](bit-art-circuit.png)

Switch to **3D** to explore the same wiring. Use **Bit Art** on the monitor to return. Editor changes stay in the separate project and leave the puzzle draft intact.

![The same circuit viewed in 3D with all three switches on](bit-art-3d.png)

Every custom puzzle includes all input combinations, so its goal table is available from the start. Some gallery pictures omit combinations. In those puzzles **Inspect circuit** appears after a win, when the player's chosen gates define the missing rows.
