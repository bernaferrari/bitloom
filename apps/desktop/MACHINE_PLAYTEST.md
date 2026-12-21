# Logigood offline desktop playtest

With workspace dependencies installed, run these commands from `apps/desktop`.

```sh
pnpm build:machine
pnpm smoke:machine
pnpm play:machine
```

The build writes the renderer and main process to `out/machine`. The smoke
test opens a hidden window with a temporary session and checks that the
console, power button and motherboard appear at `#/machine`. It repairs the calculator,
opens Bit Art, Signal Crew and Logic Loops, checks the music programming pane,
clears the first Pixel Run board and opens the recorded route in the code editor. The third command
starts a visible playtest. Rebuild after changes to Forge or the wrapper.

Use `pnpm pack:machine` to rebuild and produce an unpacked local application
for the host platform in `out/machine-unpacked`. The first run can require
internet access to fetch the Electron runtime. No development server is needed
when playing. On Apple silicon, check the packaged app without showing a window
with the following command.

```sh
"out/machine-unpacked/mac-arm64/Logigood Playtest.app/Contents/MacOS/Logigood Playtest" --machine-smoke
```

The offline application blocks remote requests and uses system fonts.
Progress lives in a separate local desktop profile. Online services and web
invite links require the web build. The playtest targets are separate from
the default desktop build and produce unsigned local artifacts only.


## Playtest controls

Press the D-pad on screen or use the arrow keys. Z and X trigger A and B. With a standard gamepad, use the left stick or D-pad and the first two face buttons. Circuit editing still needs a pointer or touch.

Use Play → Create a game to design a board. Play the board, then copy its 45-digit code. A second offline player can paste the code into the Pixel Run field and press Play. The offline app keeps circuit exchange local through downloaded project files.


## Passing a game around

On the Build screen, select **Look inside** to browse the 13 chapters. Open the graphics chip and choose the final mission to inspect its three layers. **Current mission** takes you back to your next unfinished circuit.

Pick any of the four cartridges from Build. You can share a board, an 8×8 picture puzzle or a drum mix using its code. **Saves → Export all progress** creates a backup that includes campaign work, named designs and game records. Importing a backup asks before replacing progress.

The [single-file browser build](../../README.md#one-file-for-a-classroom) is another option for a classroom with mixed operating systems.
