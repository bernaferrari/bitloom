# Trace a pixel from MIPS to the display

Open **Examples → MIPS + vector GPU**. For the largest machine, select **256** under Lanes or open `#/computer/256`. The example starts with one missing pixel in the waveform. All three sizes run the same upload program and shader.

1. Select **Pixel (7, 8)** in the recorded frame. Coordinates start at zero in the upper left. The shader calculated cyan (colour 3), but the screen received 0.
2. Follow **Lane 135** in the 256-lane version. Register R holds 3. Use the pixel button to return, then inspect **Mask wire** and **AND gate**. The wire carries `000` because bit 7 of the row mask is clear.
3. Follow **Cache fill** and **CPU store**. The MIPS program wrote `0x4102` to byte 32. The instruction at PC 64 loaded 16642 into $t0. The store at PC 68 copied it to shared memory. Each trace link replays the machine from reset to the relevant clock edge.
4. Choose **Fix bit 7** or edit the MIPS listing under **Code** to change 16642 to 16770. Assemble and render. All 256 pixels should match.

## Change the shader

Under **Code**, choose the GPU program and try this four-instruction shader.

```asm
mov x
xor y
and 3
add 4
```

The low three bits of each coordinate feed the lane. Arithmetic wraps at 8. Lane registers persist across tiles, so begin with `mov` to make each invocation independent. The output mask applies after the four instructions. The checker uses the original waveform masks with your current shader.

The CPU accepts `addiu`, `addu`, `subu`, `and`, `or`, `xor`, `lw`, `sw`, `beq`, `bne` and raw `.word` values. Branch offsets count words. Store one mask per word at byte addresses 0 through 60. A store at byte 64 launches the GPU. The debugger stops waiting after 1,024 CPU cycles.

## Find the bottleneck

Open **Bus**. The CPU reads four words after launch, delaying the GPU's first cache fill by four CPU cycles. Stores invalidate the one-row cache. The GPU clock runs at half the CPU rate.

| Lanes | Rows per tile | Vector instructions | CPU cycles per frame |
| ---: | ---: | ---: | ---: |
| 16 | 1 | 64 | 681 |
| 64 | 4 | 16 | 585 |
| 256 | 16 | 4 | 561 |

The display writes one pixel per GPU cycle. Even with all 256 shader lanes computing together, writing the image still costs 512 CPU cycles. These counts describe the simulated circuit. They do not measure browser speed.

## Play Star Catch on the computer

Open **Examples → Star Catch** or `#/catch`. Press **Play** and use the left and right arrows to move the ship. Catch five stars before you miss three. While paused, the arrows advance a frame with a move. **Step** advances without moving.

Try a debugging exercise that changes the outcome.

1. Restart and leave the ship still. The first star misses on frame 12.
2. Pause and select **Miss · frame 12**. The CPU compares register $2 (ship track 1) and $3 (star track 2). The branch takes the miss path because the values differ. The track numbers start at zero.
3. Choose **Back to game**, then **Retry the last move**. Move right once. The same comparison should now produce a catch. The display history retains 16 frames. Moving from a previous frame replaces its future.
4. Click a pixel in the ship. Follow the memory write, cache fill, shader register and output mask. The replay starts at that frame's checkpoint so it includes prior keyboard input.

The CPU executes the game logic. The simulated screen supplies every pixel. A separate model checks the picture and score. The game stops automatic playback on a mismatch. To introduce a fault, change `sw $t5, 56($0)` to `sw $0, 56($0)` in **Code → MIPS · game program**. The bottom four pixels of the ship disappear. Use **Locate** to inspect the write. Undo restores the ROM.

| CPU byte address | Use |
| ---: | --- |
| 0–60 | Sixteen shared row masks |
| 64 | Launch a frame |
| 68 | Read direction (0 still, 1 left, 2 right) |
| 72, 76 | Score and misses |
| 128–188 | Four sprite scanlines in four positions |

The CPU waits at PC 0. The initial request and each completed frame wake it at byte 16. The GPU latches the last pixel write, then the CPU clock clears the launch register. This is an interrupt that wakes a waiting CPU. It does not preempt running instructions.

**Export Logisim .circ · display as pins** writes an editable copy with five named output pins for X, Y, RGB, write enable and pixel clock. Sample the values just before the rising pixel clock when write enable is high. The original project keeps its framebuffer, game controls and debugger.
