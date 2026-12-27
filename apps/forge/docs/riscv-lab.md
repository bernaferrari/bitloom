# Inside an RV32I processor

Start [Bitloom locally](../../../README.md#run-locally) and open the [RISC-V cache lab](http://127.0.0.1:5180/#/riscv). Choose **Design** to change the hardware. On a narrow screen, open the machine panel first. Each program and every CPU component is editable.

## Follow one recursive call

Open [the stack lab](http://127.0.0.1:5180/#/rvstack) or select **Trace a recursive sum**. The eight-stage CPU is about to enter the same function for the third time. It sums four signed bytes stored in one little-endian word.

1. Find the highlighted call from PC 76 to PC 36. The return address is 80, and the stack pointer is 992. Why does another call have exactly the same two program addresses and a different stack pointer?
2. Select the return at the right of the highlighted row. The timing view follows the matching instruction. Select the outermost return. Where does execution resume?
3. Check the last store. The bytes 5, 3, −4 and 7 add up to 11. In **Edit**, change `lb` to `lbu`, then choose **Assemble and run**. Which byte changed meaning?
4. Restore the original program. Remove `sw ra, 12(sp)` and run again. Look for a return to an unexpected address. Use Undo to recover the working circuit.

The four input bytes pass through seven calls, three levels deep. With 16 cache lines and Local RAM the original program takes 329 cycles. Try all three timing options. The result should remain 11. A return is paired with its call using the x1 and x5 link register conventions. Handwritten jumps using other link registers remain visible in **Program**.

## Watch a cache miss resolve

Open [the cache lab](http://127.0.0.1:5180/#/riscv). At cycle 32, byte 0 needs the line occupied by byte 16. Click a segment of the wait indicator or **Response at 38**. On the response edge, the pipeline can advance and the new word can enter the cache. Use **Timing** to see which instructions waited.

| Memory timing | Fetch miss | Load miss | Store | Four lines | Sixteen lines |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ideal | +1 | +0 | +0 | 68 cycles | 55 cycles |
| Local RAM | +4 | +6 | +2 | 181 cycles | 95 cycles |
| Slow RAM | +8 | +16 | +5 | 341 cycles | 147 cycles |

The first three numbers are additional cycles per request. The final two columns measure the five-stage **Cache conflicts** program. All six runs store 40 at byte 32.

- With four lines, change both occurrences of `16(x0)` to `4(x0)`. Can you eliminate all eight load misses without adding cache space?
- Select **Byte checksum** to follow a subroutine and a halfword store. **Packed pixels** unpacks RGB565 and pauses at a breakpoint. Inspect x11 in hexadecimal. The low three bytes are the red, green and blue channels.

## Find the first wrong operand

Open [the forwarding debugger](http://127.0.0.1:5180/#/rvdebug) or choose **Debug a RISC-V CPU** from the examples. The first mismatch appears at cycle 37 when the CPU writes 19 to x2. The reference expects 33.

1. Choose **Trace x1 to cycle 35**. Execute added 5 to 14. In the 2D diagram the dashed return path shows where the newer value was blocked.
2. In **Value trace**, select **Used** and **Newer**, going back between visits. Both instructions are at PC 4. The first pass produced 14 at cycle 11. The second produced 28 at cycle 34, one cycle before Execute needed it.
3. Return to cycle 35 and enable **Forward from Memory**. The return path now sends 28 to Execute. The same instruction computes 33. The program ends by storing 89 at byte 0.
4. Use Undo and Redo to compare the two designs at the same cycle.

For your own program, select a timing cell or the last store in **Design**. You can also open **Live state** and choose a register value to find its most recent completed write. Follow a load to the stores that supplied its bytes, change the number format or select **Edit this instruction** to find the source line. The cycle beside an input is the cycle its writer reached Execute. The trace uses a replay from reset.

## Test a hardware change

Choose **Cache conflicts**, five stages and four lines. Disable forwarding. This program can still give the correct answer because fetch stalls give the preceding instruction time to finish.

Choose **Run CPU checks** to run seven programs on separate copies of the CPU. Load **Back-to-back adds** to inspect a failure. Its four-instruction loop fits in the smallest cache, so the second pass exposes the dependency. Repair the hardware and choose **Return to my program** to run the original assembly with the new hardware. The return option lasts for this editing session. Assemble or discard a draft before loading a test.

To repeat the comparison across all four depths, three cache sizes and three memory timings, run the following from the repository root.

```sh
pnpm --filter @signal-foundry/forge exec tsx scripts/rv-checks.ts > rv-checks.csv
```

The script compares 252 runs with forwarding enabled and 252 with it disabled. It exits with an error if any enabled run fails or the short dependency loop misses a disabled bypass. Other programs can pass on faulty hardware.

## Work backwards from a pixel

Choose **Use this CPU with a GPU** to make a separate project. The copy keeps your pipeline and instruction cache, replaces private memory with the shared port and loads a waveform program. The [RISC-V GPU example](http://127.0.0.1:5180/#/rvgpu/64) also offers 16, 64 and 256 lanes.

1. Check that all 256 pixels match. Choose **Code** and select the CPU program.
2. In the first row, change `addi x8, x0, 0` to `addi x8, x0, 1`. Choose **Assemble and render**.
3. Select **Pixel** and pixel (0, 0). Follow the row mask back through the shared bus to the store and its producer. Restore the instruction to repair the image.

## Board and debugging limits

- The board implements the [40 base RV32I instructions](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html). Use x0–x31 or ABI names, signed immediates, byte offsets, labels and # comments. The assembler also accepts `j`, `ret`, `nop` and `halt`. The lab treats the self-branch `beq x0, x0, 0` as a trace end marker.
- Program ROM and data RAM each hold 1 KiB. Instructions must be four-byte aligned. Data addresses range from 0 to 1023. Halfword and word accesses require natural alignment. Invalid instructions, bad addresses, ECALL and EBREAK stop execution after older instructions drain. There is no OS, privileged trap handler or optional ISA extension.
- Each direct-mapped cache holds 4, 16 or 64 single-word lines. Loads hit in the memory stage. Stores write through and allocate on completion. A pending data operation holds the pipeline, and the separate instruction port can fill concurrently. A redirected fetch can be discarded. The miss counter counts requests, including speculative ones. The in-order, blocking data port satisfies FENCE by completing earlier requests before later ones issue. Timings are configurable teaching examples. They do not model DRAM banks, refresh, multicore coherence or a particular commercial CPU.
- Five to eight stages are available by adding fetch buffers. A sequential interpreter checks the instruction path, register writes, stores and stop reason for the selected program. The debugger records up to 2,048 cycles. It assumes cleared registers and RAM. A matching run checks the exercised paths only.
- Saved projects from the earlier ten-instruction lab retain their original hardware. Open a fresh RV32I board for the expanded instruction set. The kit includes editable Forge projects and Logisim circuit exports. Logisim redraws wire routes. The GPU export exposes five display pins for coordinates, RGB, write and clock. Open the Forge version for the live framebuffer.
