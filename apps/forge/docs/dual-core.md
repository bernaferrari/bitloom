# Why did two increments leave a counter at one?

Start [Bitloom locally](../../../README.md#run-locally) and open [Dual-core RV32I](http://127.0.0.1:5180/#/duo). On a compact screen, open **Concurrency**. Both processors run their own program. They start with empty caches and share a zeroed 1 KiB RAM.

On a phone, choose **Core A**, **L1 A**, **Core B**, **L1 B** or **RAM** to zoom in. **Fit all** restores the overview without changing the cycle.

To see why B waits, open **Hardware** and select **Bus arbiter**. Under **Inside this chip**, open **Choose core** to see how a tie is broken or **Hold grant** to see how the winner stays connected. A zero on OWNER means core A and a one means core B. Check BUSY first. When it is zero, neither core owns the bus.

## Follow the missing increment

Start with **Lost update**, **Local RAM**, **Core A** first and **Invalidate peer copies** checked. The debugger opens on the last store. The canvas shows the current cycle. The sidebar reports the result of the whole run.

| Cycle | What happens | What to inspect |
| ---: | --- | --- |
| 13 | A reads zero. | B is already waiting for the bus. Stripes in the timeline show the queue. |
| 20 | B reads zero. | Select this load and jump to the grant at cycle 14. Seven cycles went to contention and six to RAM latency. |
| 22 | B computes 0 + 1. | On the last store, choose **Follow x5** to see the add instruction. |
| 23 | A writes one. | A invalidates B’s cached copy. Step once to see the line become invalid. |
| 30 | B writes one again. | The cache was invalidated, but x5 still contains one. The store replaces one with one. |

Select **View Core B code** on the last store. The highlighted instruction uses a value in a register. Would another load just before the store always solve this? Try changing the timing and first grant in **Hardware**.

Choose **Take turns**. A publishes a flag at byte 4 after updating the counter. Find B’s first successful read of the flag, then its load from byte 0. B now adds one to one.

## Break the cache, then repair it

Select **Stale copy**. A loads a word. B replaces it with 42. A reads the same address again and saves the result at byte 8.

1. Turn off **Invalidate peer copies**. Select A’s second read and expand **Read word**. Compare the cached bytes with RAM.
2. Jump to B’s earlier write. Open the corresponding cache line and inspect the tag comparator and Valid register. On compact screens choose **Explore** for the circuit guide.
3. Enable invalidation again. The second read becomes a miss and byte 8 receives 42. Why did it take longer to get the right answer?

## Try two harder cases

**Peterson’s lock** lets either core enter first. Bytes 4 and 8 are interest flags. Byte 12 breaks a tie. Follow the stores to the counter, then change which core wins the first grant. With invalidation disabled a core can keep reading a stale flag. A run that reaches the trace limit is inconclusive.

**Shared bytes** uses two byte stores into the same word. Open the second store’s **Stored word**. Only one byte changes. In increasing address order the first two bytes are 41 and 42 in hex, which spell AB. The little-endian word is 0x00004241. Try changing Core B’s offset from 1 to 0. Which byte survives?

## Build your own experiment

Use **Code** to edit both programs, then **Run both cores** or press Ctrl/Command + Enter. Each ROM holds up to 256 RV32I instructions. End each program with `ebreak`. The shared data address range is 0–1023. Word accesses need four-byte alignment and halfwords need two-byte alignment. Select a timeline cycle and use the left and right arrow keys to step. A response is shown before its committing edge. Advance one cycle to see the new RAM and cache state.

Double-click a package to edit its circuitry. Each placement has its own state. Both cores use the same arithmetic, decode and pipeline definitions, and both private caches use the same line design. Editing a shared definition affects both placements. Fetch ROMs are independent. The debugger reads named signals, so replacing those parts can break its probes.

## What the experiment measures

- One shared clock drives two in-order processors. Each has a private four-line, direct-mapped data cache with one 32-bit word per line. A store updates memory and fills the local line. Invalidation checks the other cache’s full word address.
- One data transaction owns RAM until its response. Round-robin arbitration resolves contention. Local read hits can proceed in parallel. A hit coinciding with a peer store reads the old word before invalidation.
- This is a deterministic teaching model with programmable wait states. It omits speculative execution, store buffers and a general weak-memory model. A fence does not make a load, add and store atomic.
- The trace runs for up to 1,024 cycles. A possible lost update follows one identifiable load through a register to a store with an intervening peer write. Multiple input dependencies, alternate schedules and arbitrary software protocols require further investigation.

## Reproduce the checks

Run `pnpm --dir apps/forge exec vitest run src/game/duo.test.ts` for all five programs, three timing profiles and both initial priorities. Run `pnpm --dir apps/forge exec playwright test machine-lab.spec.ts -g dual-core` for the browser checks.

The offline kit includes editable Forge and Logisim projects. Logisim redraws wires for its own component shapes. The Checks folder contains values from Logisim Evolution 4.1.0 under the default hardware settings. Each file has 22 top-level signal columns and 290 samples beginning at reset, with one sample per clock edge. These comparisons cover the supplied programs and observable nets. They do not establish general processor compliance or usability superiority.
