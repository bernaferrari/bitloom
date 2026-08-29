import type { LocaleId } from "./i18n";

export type GlossaryEntry = { def: string; example?: string };
export const GLOSSARY: Record<string, GlossaryEntry> = {
  mux: {
    def: "Multiplexer — routes one of several inputs to the output using select bits.",
    example: "2:1: Y = S ? B : A; the ALU op select is a mux over functional units.",
  },
  "register file": {
    def: "Array of registers with address ports for read/write — the CPU's ID/WB storage.",
    example: "Read ports rs1/rs2 plus write-enable on rd at the clock edge.",
  },
  "one-hot": {
    def: "Encoding where exactly one bit is 1; multi-hot is typically illegal in FSM outputs.",
    example: "Traffic light G,Y,R must never light two colors — a SAFE monitor checks this.",
  },
  "setup time": {
    def: "Data must be stable before the clock capturing edge.",
    example: "T_clk ≥ t_clk→q + t_pd + t_setup on the longest path.",
  },
  "clk-to-q": {
    def: "Law: clock-to-Q delay from active clock edge to valid flip-flop output on Living Device lamps.",
    example: "T_clk ≥ t_clk-to-q + t_pd + t_setup on the longest path.",
  },

  "hold time": {
    def: "Data must remain stable after the clock capturing edge.",
    example: "Fast paths need enough delay so D doesn't race into the next flop.",
  },
  hazard: {
    def: "Pipeline situation where the next instruction depends on data not yet ready.",
    example: "Load-use: lw followed by add using rt needs a stall or MEM forward.",
  },
  forwarding: {
    def: "Bypassing computed results to dependent instructions before register writeback.",
    example: "ALU-ALU forward clears many RAW stalls; load-use often still interlocks one cycle.",
  },
  "critical path": {
    def: "Longest combinational delay that limits the minimum clock period.",
    example: "Single-cycle CPU: clock period ≥ slowest instruction (often load).",
  },
  "write enable": {
    def: "Control signal that allows a register or memory cell to update on the clock edge.",
    example: "Regfile only writes during WB when the instruction actually writes rd.",
  },
  datapath: {
    def: "The buses and functional units that move and transform instruction data.",
    example: "Loop: PC → imem → decode → ALU/mem → writeback.",
  },
  uart: {
    def: "Universal asynchronous receiver/transmitter — serial line with start/data/stop framing.",
    example: "RX samples into a shift register upon detecting the start bit.",
  },
  float: {
    def: "IEEE floating point packs sign, biased exponent, and fraction fields.",
    example: "Comparing the bit pattern as an integer is not a valid float < comparison.",
  },
  cla: {
    def: "Carry-lookahead adder — computes group generate/propagate to shorten carry delay vs ripple.",
    example: "Gi=Ai∧Bi, Pi=Ai⊕Bi; Cout tree instead of bit-by-bit ripple.",
  },
  metastability: {
    def: "Flop output stuck between 0/1 when data violates setup/hold — an invalid digital level.",
    example: "2-flop synchronizer: the 1st may go metastable; the 2nd samples the settled value.",
  },
  mealy: {
    def: "FSM whose outputs depend on the current state and current inputs.",
    example: "Sequence detector Y=1 on pattern 10 uses A and the previous state.",
  },
  moore: {
    def: "FSM whose outputs depend only on the current state (not on instantaneous inputs).",
    example: "Traffic light colors decoded solely from Q1Q0.",
  },
  ripple: {
    def: "Carry (or enable) chained bit by bit — delay grows with width.",
    example: "4-bit ripple adder waits for each low stage; CLA shortens the path.",
  },
  "noise margin": {
    def: "Noise immunity margin: NMH=VOH−VIH, NML=VIL−VOL.",
    example: "Composition requires the driver's VOH ≥ the load's VIH.",
  },
  "priority encoder": {
    def: "Encodes the highest-priority active input into a binary index (+ valid).",
    example: "A wins over B: Y1=A, Y0=¬A∧B, V=A∨B.",
  },
  pipeline: {
    def: "Splits work into clocked stages to increase throughput; latency may stay similar.",
    example: "IF/ID/EX/MEM/WB; hazards require stall or forwarding.",
  },
  branch: {
    def: "Control flow that can redirect the PC — a next-PC mux selects sequential vs target.",
    example: "NEXT = TAKEN ? TGT : PC+4; misprediction costs flush/stall in CPI.",
  },
  axi: {
    def: "AMBA AXI on-chip bus: separate address/data channels with valid/ready handshake and optional bursts.",
    example: "Master holds VALID until READY; READY low is backpressure, not an error.",
  },
  jtag: {
    def: "IEEE 1149.1 boundary-scan (TAP) to shift test data into pins without a bed-of-nails fixture.",
    example:
      "Required TAP pins: TCK, TMS, TDI, TDO (TRST optional); internal scan reaches deeper logic.",
  },
  cdc: {
    def: "Clock-domain crossing — moving signals between unrelated clocks risks metastability and multi-bit tearing.",
    example: "Single-bit control: 2-flop synchronizer; multi-bit pointers: Gray code + async FIFO.",
  },
  secded: {
    def: "ECC code that corrects 1 bit and detects 2 bits in memory/cache lines.",
    example:
      "A 1-bit flip is silently corrected; a double error raises a machine check instead of silent dirty data.",
  },
  noc: {
    def: "Network-on-chip — packet-based interconnect (often mesh) replacing shared buses at scale.",
    example:
      "Credit-based virtual channels reduce head-of-line blocking; bad turns can deadlock without routing rules.",
  },
  rob: {
    def: "Reorder buffer — tracks in-flight instructions to execute out of order while still committing in program order.",
    example: "A speculated store cannot update architectural memory until the ROB commits it.",
  },
  mesi: {
    def: "Cache coherence states: Modified, Exclusive, Shared, Invalid.",
    example:
      "A dirty write-back line is Modified; a snoop may force a writeback before another core reads.",
  },
  "ll/sc": {
    def: "Load-linked / store-conditional atomics: SC succeeds only if the line stayed exclusive since LL.",
    example:
      "CAS loop: LL; compute; SC — a remote write in between makes SC fail and the loop retries.",
  },
  prefetch: {
    def: "Speculative fetch of cache lines before a demand miss to hide memory latency.",
    example:
      "Stride prefetch helps streams; random accesses may pollute the cache and waste bandwidth.",
  },
  simd: {
    def: "Single instruction, multiple data — one opcode drives multiple parallel lanes (vector/packed operations).",
    example:
      "A 128-bit unit does four 32-bit adds; lane masking may idle lanes versus four scalar ALUs.",
  },
  "async fifo": {
    def: "FIFO with different write/read clocks; Gray-coded pointers cross domains safely.",
    example:
      "Prevents tearing a multi-bit pointer that a simple 2-flop synchronizer alone cannot resolve.",
  },
  tlb: {
    def: "Translation lookaside buffer — caches virtual-to-physical page translations.",
    example: "A TLB miss walks the page tables before the data cache can complete the access.",
  },
  dma: {
    def: "Direct memory access — a device engine moves blocks without CPU load/store per word.",
    example: "CPU programs descriptors; DMA writes DRAM while the core proceeds with other work.",
  },
  "branch predictor": {
    def: "Hardware guess of branch direction/target so the pipeline can fetch before resolution.",
    example: "Saturating 2-bit counters; a mispredict flushes younger ops and costs CPI.",
  },
  "write-through": {
    def: "Cache write policy that updates lower memory on every store hit (typically no dirty bit).",
    example: "Simpler coherence but more memory traffic than write-back with dirty lines.",
  },
  superscalar: {
    def: "Issue width >1 — multiple independent ops may start in the same cycle.",
    example: "Dual-issue needs sufficient rename and ALUs or it suffers a structural stall.",
  },
  "store buffer": {
    def: "Queue of retired stores waiting to update cache/memory so the core can keep executing.",
    example: "A core can forward from its own store buffer before another core observes the write.",
  },
  "memory fence": {
    def: "Barrier that restricts reordering/visibility of loads and stores around it.",
    example: "A store-release/fence ensures prior writes are visible before the unlock flag.",
  },
  iommu: {
    def: "I/O memory management unit — translates and protects device DMA addresses like a CPU MMU for untrusted devices.",
    example:
      "Without an IOMMU, a malicious NIC can DMA any physical page; with one, only mapped I/O VAs are reachable.",
  },
  pll: {
    def: "Phase-locked loop — generates a stable higher-frequency clock locked to a reference.",
    example: "100 MHz ref ×10 in feedback → 1 GHz; unlock/jitter can corrupt synchronous domains.",
  },
  virtio: {
    def: "Paravirtualized I/O standard: shared rings plus notifications between guest and device/backend.",
    example:
      "Guest wakes the device; MSI wakes the driver to harvest used descriptors instead of tight polling.",
  },
  watchdog: {
    def: "Timer that resets or interrupts the system unless healthy software periodically kicks it.",
    example: "A locked core that fails to kick triggers the watchdog and forces recovery.",
  },
  pcie: {
    def: "PCI Express serial interconnect with layered protocol, credits, and completion semantics.",
    example: "Posted writes need no completion; non-posted reads wait for a completion TLP.",
  },
  numa: {
    def: "Non-uniform memory access — memory latency/bandwidth depends on which socket owns the DRAM.",
    example:
      "First-touch places pages on the node that first writes them; wrong placement forces remote hops.",
  },
  dvfs: {
    def: "Dynamic voltage and frequency scaling — trades performance for power by shifting V/f operating points.",
    example: "Raising f before V settles can violate timing; thermal limits still cap turbo.",
  },
  rowhammer: {
    def: "DRAM disturbance error where repeatedly activating one row flips bits in adjacent rows.",
    example: "TRR/refresh and ECC mitigate risk; multi-bit hammers can still defeat SECDED.",
  },
  apb: {
    def: "AMBA Peripheral Bus — simple low-bandwidth CSR-style bus, often bridged from AXI/AHB.",
    example: "APB setup/enable phases close timing more easily than a full AXI manager on the die.",
  },
  "wallace tree": {
    def: "Compression tree of partial products using CSAs before a final CPA.",
    example: "Reduces CSA depth versus an array multiplier; the final CPA still dominates delay.",
  },
  "tlb shootdown": {
    def: "Inter-core invalidation of stale TLB entries after page table changes.",
    example: "The OS sends IPIs to remote cores to drop old translations before reusing the frame.",
  },
  "write combining": {
    def: "Buffering/coalescing stores to WC or MMIO memory to reduce bus transactions.",
    example: "A fence flushes WC buffers to device-visible order matching program intent.",
  },
  "interrupt latency": {
    def: "Delay from interrupt assertion until the handler performs useful work.",
    example: "Deep pipelines, masking, and priority stacking stretch worst-case IRQ latency.",
  },
  "brown-out": {
    def: "Supply voltage drop below the reliable threshold; detectors may force a reset.",
    example: "After a BOD event, treat SRAM/FF contents as suspect until reinitialized.",
  },
  "speculative store bypass": {
    def: "Microarchitectural optimization allowing younger loads to use values from not-yet-retired stores.",
    example: "SSB can create Spectre-like channels; SSBD/barriers restrict speculative forwarding.",
  },
  "load buffer": {
    def: "Structure that tracks in-flight loads for ordering, forwarding, and violation checking.",
    example:
      "A young load that executed before a conflicting older store is squashed and replayed.",
  },
  "barrel shifter": {
    def: "Mux network of logarithmic depth that shifts any distance in O(log n) stages.",
    example: "Arithmetic right shift replicates the sign bit; logical shift fills with zeros.",
  },
  meltdown: {
    def: "Class of transient-execution attacks where faulting loads still leave secret-dependent microarchitectural state.",
    example:
      "User code can measure kernel data cache lines touched during the speculative faulting window.",
  },
  retpoline: {
    def: "Software construct that traps indirect-branch speculation in a controlled return sequence.",
    example: "Limits Spectre-v2 BTB poisoning gadgets at some cost to hot indirect calls.",
  },
  "page fault": {
    def: "Trap when a memory access lacks a valid translation or violates permissions.",
    example:
      "The kernel saves the faulting PC/address, fixes the mapping or kills the process, then resumes.",
  },
  spectre: {
    def: "Family of speculative-execution attacks that leak secrets via microarchitectural side channels after misprediction.",
    example: "Spectre-v1: mispredicted bounds check plus secret-dependent cache fill.",
  },
  asid: {
    def: "Address space identifier that tags TLB entries to allow context switches without a full flush.",
    example: "Unmap still requires a shootdown on the right ASID to avoid reusing stale tags.",
  },
  popcount: {
    def: "Population count — the number of 1 bits in a word; often implemented via SWAR tree or an ISA opcode.",
    example: "Bitset cardinality and some Hamming-weight loops make heavy use of popcount.",
  },
  "shadow stack": {
    def: "Secondary stack of return addresses checked by the CPU to defeat many ROP attacks.",
    example:
      "CET verifies RET targets against the shadow stack even if the main stack is corrupted.",
  },
  ibrs: {
    def: "Indirect Branch Restricted Speculation — a hardware mode that limits BTB usage across contexts.",
    example:
      "IBRS/STIBP reduce sibling/kernel poisoning of indirect predictors with some throughput cost.",
  },
  clz: {
    def: "Count leading zeros — finds the position of the highest 1 bit; feeds normalize and priority encoders.",
    example:
      "FP normalize and some integer division early-outs start from the CLZ of the magnitude.",
  },
  cxl: {
    def: "Compute Express Link — cache/memory protocols over a PCIe-style physical layer for attached devices/memory.",
    example: "CXL.mem exposes load/store memory with different latency/coherence than local DIMMs.",
  },
  hbm: {
    def: "High Bandwidth Memory — stacked DRAM close to the die with very high bandwidth and modest capacity.",
    example: "Stream/tiled patterns feed HBM well; thin random traffic can waste bandwidth.",
  },
  ptp: {
    def: "Precision Time Protocol (IEEE 1588) for sub-microsecond clock synchronization over packet networks.",
    example:
      "Hardware timestamping near the PHY and residence-time corrections in the switch tighten the sync error.",
  },
  ucie: {
    def: "Universal Chiplet Interconnect Express — a die-to-die PHY/protocol standard for multi-chip packages.",
    example:
      "Short-reach on-package links beat long-reach retimed paths in latency; repair lanes raise yield.",
  },
  enclave: {
    def: "A hardware-isolated execution environment that seals secrets from the rich OS/hypervisor.",
    example:
      "Remote parties require attestation before trusting the result; side channels may remain.",
  },
  "transactional memory": {
    def: "A hardware/software mechanism that atomically commits a region or aborts on conflict/capacity overflow.",
    example:
      "HTM/RTM aborts force a lock fallback; I/O inside transactions is typically prohibited.",
  },
  cheri: {
    def: "Capability hardware that tags pointer bounds/permissions so forged integers cannot be dereferenced.",
    example:
      "An integer→pointer cast without a valid tag fails; it stops many spatial memory-safety bugs.",
  },
  "row buffer": {
    def: "Sense-amp contents of the open DRAM row; hits are cheap until another row forces a precharge/activate.",
    example: "Open-page favors locality; closed-page can cut conflict thrash under random traffic.",
  },
  serdes: {
    def: "Serializer/deserializer for multi-Gb/s links with embedded clock recovery and equalization.",
    example: "CTLE/DFE open the eye; CRC/FEC still catch residual bit errors the eye hides.",
  },
  scrub: {
    def: "Background memory sweep that reads/corrects ECC lines before multi-bit errors accumulate.",
    example:
      "Patrol scrub trades some DRAM bandwidth to raise soft-error resilience in large capacities.",
  },
  "cache coloring": {
    def: "An OS technique that selects physical page colors so hot pages do not thrash the same cache sets.",
    example: "Conflict misses drop when the allocator spreads pages across the index bits.",
  },
  nmi: {
    def: "Non-maskable interrupt — a high-priority event that bypasses common IRQ masks.",
    example: "Firmware RAS handlers use NMI/SMI that the OS cannot casually disable.",
  },
  gddr: {
    def: "Graphics DDR — high-bandwidth DRAM optimized for streaming rather than low CPU latency.",
    example: "Great for GPU/AI bursts; a poor default for CPU working sets with pointer-chasing.",
  },
  lfsr: {
    def: "Linear-feedback shift register that generates long pseudo-random sequences with compact state.",
    example: "Used in BIST patterns and link scramblers; bad taps collapse the sequence period.",
  },
  "scan chain": {
    def: "A DFT path that shifts values through stitched flops so ATPG can control/observe internal state.",
    example: "Full-scan raises stuck-at coverage; scan-enable and shift power are design costs.",
  },
  "power gating": {
    def: "Shutting off power to idle blocks to cut leakage, with isolation/retention at the boundaries.",
    example: "Wake-up latency and retention flops dominate interactive power-island budgets.",
  },
  virtqueue: {
    def: "A virtio descriptor ring shared between the guest driver and the device/backend.",
    example:
      "Available/used index updates need barriers; never reuse a device-owned descriptor early.",
  },
  mbist: {
    def: "Memory built-in self-test — on-die controllers run march algorithms on SRAM/DRAM.",
    example: "At-speed MBIST catches transition/coupling faults that slow scan patterns miss.",
  },
  watchpoint: {
    def: "A debug trap on access to a programmed address/range without single-stepping each instruction.",
    example: "Hardware watchpoint slots are finite; overflow falls back to slow software checks.",
  },
  credit: {
    def: "A flow-control token representing free buffer space at the receiver on a link or end-to-end path.",
    example:
      "Lost credits can deadlock a channel until a recovery/replay protocol restores the count.",
  },
  "head-of-line": {
    def: "A queueing pathology where a blocked packet at the head stalls unrelated traffic behind it.",
    example: "Virtual channels / VOQs let other flows bypass a stuck HOL toward free outputs.",
  },
  "cut-through": {
    def: "A switching mode that begins forwarding before the entire frame is buffered and checked.",
    example: "Lower latency than store-and-forward, but bad frames may propagate before CRC fails.",
  },
  iddq: {
    def: "A quiescent-current test that flags abnormal leakage from bridging/shorts in CMOS dies.",
    example:
      "Leakage at nanometer nodes raises the IDDQ noise floor; it is often paired with LBIST/ATPG.",
  },
  wormhole: {
    def: "A switching technique that pipelines packet flits across routers without buffering the whole packet at each hop.",
    example: "Low per-hop latency; cyclic buffer waits can still deadlock without an escape path.",
  },
  "xy routing": {
    def: "Dimension-order mesh routing that traverses X then Y (or similar) under turn restrictions.",
    example:
      "Turn-model prohibitions break dependency cycles; adaptive routes may need escape VCs.",
  },
  "token bucket": {
    def: "Traffic shaper that enforces average rate while allowing bounded bursts via accumulated tokens.",
    example: "Shapes flows to a contract; oversubscribed downstream links still add queuing delay.",
  },
  rdma: {
    def: "Remote direct memory access — the NIC moves data to/from remote memory with minimal host CPU involvement.",
    example:
      "Doorbells/completions still require synchronization; stale memory regions after deregister are dangerous.",
  },
  ecmp: {
    def: "Equal-cost multipath routing that spreads flows across parallel links, typically via hashing.",
    example:
      "Per-flow hashing avoids TCP reordering; elephant flows can still overload a single group member.",
  },
  "optical link": {
    def: "Fiber interconnect with electrical-to-optical conversion, often employing DSP/retimers and strong FEC at high baud rates.",
    example:
      "Greater reach than copper; conversion/DSP latency and FEC overhead increase with the line rate.",
  },
  aba: {
    def: "Lock-free bug where a CAS succeeds because a freed address was reused, masking intermediate changes.",
    example: "Hazard pointers, epochs, or tagged pointers prevent ABA in CAS-based freelist loops.",
  },
  crc: {
    def: "Cyclic redundancy check — a polynomial remainder used to detect (but not always correct) bit errors.",
    example: "LFSRs compute streaming CRC on the wire; stronger than parity against burst errors.",
  },
  "gray code": {
    def: "Encoding where adjacent values differ by a single bit — safer for asynchronous sampling.",
    example: "Dual-clock FIFOs encode R/W pointers in Gray before crossing clock domains.",
  },
  "thermometer code": {
    def: "Unary code with the first k lines active for integer k; common in flash ADCs.",
    example: "Bubble errors must be cleaned before thermometer-to-binary conversion.",
  },
  "prefix adder": {
    def: "Parallel-prefix carry network (Kogge–Stone, Brent–Kung, …) built from generate/propagate cells.",
    example:
      "Dense prefixes reduce logic depth but increase wire/area; the final sum still needs XOR with carry.",
  },
  "valiant routing": {
    def: "Two-phase randomized routing through an intermediate node to balance adversarial traffic.",
    example: "Spreads congestion better than minimal XY routing at the cost of longer paths.",
  },
  "multicycle path": {
    def: "Timing exception allowing N cycles between launch and capture on a slow logic path.",
    example: "Multicycle SDC must still align launch/capture edges; false_path can mask real bugs.",
  },
  "async reset": {
    def: "Reset asserted asynchronously but typically synchronized on deassert to avoid recovery/removal violations.",
    example:
      "Synchronizer chains only release reset after downstream flops see a stable deassert on the clock.",
  },
  "glitch-free clock mux": {
    def: "Clock-switching cell that avoids runt pulses when select changes between clock sources.",
    example:
      "Integrated clock gates/muxes qualify enables so downstream flops never see partial edges.",
  },
  "useful skew": {
    def: "Intentional clock-edge shifting that borrows time for a slow data path (setup) and requires hold rechecking.",
    example:
      "Late capture helps long combinational logic; hold on the same edge pair can fail if skew is excessive.",
  },
  ocv: {
    def: "On-chip variation timing derates that model local process/voltage/temperature mismatch.",
    example:
      "OCV tightens margins beyond nominal STA; CRPR removes double-counted pessimism on shared clock paths.",
  },
  "generated clock": {
    def: "SDC clock defined as a function of a source clock (divider, PLL, muxed derivative).",
    example:
      "Tools need edge relationships with the source; async clock groups cut timing between unrelated domains.",
  },
  tomasulo: {
    def: "Dynamic scheduling with reservation stations and a CDB broadcasting tag-named results.",
    example:
      "Tag-based renaming eliminates WAR/WAW hazards; true RAW still waits for the producing unit.",
  },
  scoreboard: {
    def: "Central table tracking busy units/registers for in-order issue with hazard stalls.",
    example: "Unlike Tomasulo, no distributed tags/CDB; RAW typically forces a full stall.",
  },
  "register renaming": {
    def: "Mapping architectural registers to a larger physical file to eliminate false dependencies.",
    example:
      "A full free list stalls rename; ROB retirement returns physical registers to the free list.",
  },
  "precise exception": {
    def: "Exception model where older ops appear complete and younger unstarted ones are quashed at the faulting PC.",
    example:
      "In-order ROB commit enables restart; early memory writes break precision if not buffered.",
  },
  "load-store queue": {
    def: "Structure that orders memory operations, enabling store→load forwarding and violation detection.",
    example:
      "Unknown store addresses may block or speculate loads; violations trigger load replay.",
  },
  "return stack": {
    def: "Predictive stack of return addresses for CALL/RET pairs, separate from the general BTB.",
    example: "Nested calls push/pop the RAS; wrong-path recovery undoes speculative pushes.",
  },
  "uop cache": {
    def: "Cache of already-decoded micro-ops that can bypass the legacy decoder on hot paths.",
    example:
      "Misses reload from the decoder; x86 macro-op expansion/fusion pressures uop cache capacity.",
  },
  "issue width": {
    def: "Maximum number of independent ops the machine can rename/issue per cycle.",
    example: "A 4-wide core still sees IPC < 4 due to dependencies and FU structural limits.",
  },
  "wake and select": {
    def: "Scheduler stages that mark ops ready when operands arrive and select among ready ops under limited ports.",
    example:
      "Wake-up fan-out is wire-heavy; select arbitrates when ready ops exceed available ports.",
  },
  pfc: {
    def: "Priority Flow Control — per-priority pause frames for lossless Ethernet traffic classes.",
    example:
      "PFC can spread congestion via head-of-line pause; ECN marks are usually safer if loss is acceptable.",
  },
  "macro-fusion": {
    def: "Front-end combination of a compare/test instruction with the following conditional branch into a single uop.",
    example: "cmp/jcc pairs typically macro-fuse, saving decode/issue bandwidth on x86.",
  },
  "fetch width": {
    def: "Bytes or instructions the front end can pull from the I-cache/uop cache each cycle.",
    example: "Wide fetch still starves if branches, misses, or decode limit the pipeline.",
  },
  "loop stream detector": {
    def: "Hardware that locks a small decoded loop in a buffer and replays it without re-fetching.",
    example:
      "The LSD saves front-end power in tight loops until calls or too many uops disqualify it.",
  },
  "harvard architecture": {
    def: "Machine organization with separate instruction and data memories/paths.",
    example: "Many MCUs use Harvard to fetch instructions and access data in parallel.",
  },
  endianness: {
    def: "Byte ordering of multi-byte values in memory — little vs big endian.",
    example: "Network protocols typically fix big-endian; a mismatch corrupts multi-byte fields.",
  },
  "calling convention": {
    def: "ABI rules governing argument registers, caller-/callee-saved register sets, and stack frame layout.",
    example:
      "Leaf functions may skip saves; frames must preserve the return address/FP per the ABI.",
  },
  "fixed-point": {
    def: "Numeric format with an implicit binary point separating integer and fractional bits (e.g., Qm.n).",
    example: "DSP multiplies widen and then rescale; saturating casts clamp instead of wrap.",
  },
  "round-to-even": {
    def: "IEEE-754 default rounding: ties go to the nearest even least-significant bit.",
    example: "Avoids the systematic upward bias of always-round-away-from-zero on ties.",
  },
  "saturating arithmetic": {
    def: "Arithmetic that clamps the result to the representable min/max on overflow instead of wrapping.",
    example: "Audio paths prefer saturation to avoid harsh wrap-around clicks.",
  },
  mesochronous: {
    def: "Clock domains with the same frequency but an unknown or constant phase offset.",
    example:
      "Mesochronous links often use phase-tolerant FIFOs or calibrated delay rather than full async CDC.",
  },
  MTBF: {
    def: "Mean time between failures — for synchronizers, how long until metastability escapes unreliably.",
    example:
      "A 2-FF chain multiplies the MTBF; faster clocks or high toggle rates may require more stages or an async FIFO.",
  },
  "row hammer": {
    def: "DRAM disturbance error where repeatedly activating one row leaks charge from neighboring rows.",
    example:
      "Targeted row refresh (TRR) and more aggressive refresh mitigate row hammer; flash requires wear-leveling.",
  },
  "wear-leveling": {
    def: "Media management that spreads writes so no single flash/NVDIMM cell hits endurance prematurely.",
    example:
      "Unlike DRAM refresh, persistent media needs wear-leveling and often an explicit flush/fence.",
  },
  "injection limit": {
    def: "Cap on how fast a node can inject packets into the network to protect fairness under congestion.",
    example: "Credit/token buckets throttle hot endpoints so one flow cannot starve the mesh.",
  },
  "escape path": {
    def: "Deadlock-free subset of routes or VCs onto which adaptive traffic can fall back.",
    example:
      "West-first turn models keep the escape subnetwork acyclic while permitting adaptive shortcuts.",
  },
  "carry-select": {
    def: "Adder that computes Cin=0 and Cin=1 sums in parallel and muxes on the real carry.",
    example: "More area than ripple; less delay at medium widths before full CLA/prefix wins.",
  },
  "Han-Carlson": {
    def: "Sparse prefix adder family sitting between Kogge-Stone density and Brent-Kung sparsity.",
    example: "Fewer long wires than Kogge-Stone at a moderate depth cost versus denser prefixes.",
  },
  "residue number system": {
    def: "Representation of integers as residues modulo a set of coprime moduli, enabling parallel-channel arithmetic.",
    example:
      "Add/multiply channels run independently; compare and division usually require inverse conversion.",
  },
  "NoC QoS": {
    def: "Quality-of-service controls (priority, reserved VCs, aging) that bound latency of critical traffic.",
    example: "Priority preemption without aging can starve best-effort flits under load.",
  },
  "store-to-load forwarding": {
    def: "Forwarding store data to a younger dependent load when the LSQ proves matching addresses, avoiding a cache trip.",
    example:
      "Unknown store addresses block safe forwarding and may force a load replay after disambiguation.",
  },
  "hybrid branch predictor": {
    def: "Predictor blending local and global history (often with a chooser), sometimes with perceptron weights.",
    example:
      "Tournament predictors pick the best of local and global per branch to cut aliasing mispredicts.",
  },
  MMIO: {
    def: "Memory-mapped I/O — device registers accessed via ordinary loads/stores in the physical address map.",
    example:
      "Drivers use uncached/ordered MMIO so writes reach the device in program order without stale cache hits.",
  },
  "value prediction": {
    def: "Speculating a data result of an instruction to release dependent work before the true value is ready.",
    example:
      "High-confidence load value prediction cuts RAW stalls; mispredicts need repair like branches.",
  },
  "scatter-gather": {
    def: "DMA mode that chains multiple non-contiguous memory segments into one transfer list.",
    example:
      "Avoids bounce buffers for fragmented pages; the IOMMU still safely translates each segment.",
  },
  "interrupt coalescing": {
    def: "Grouping multiple device completion events into fewer CPU interrupts.",
    example:
      "NIC coalesce timers raise throughput under load but add latency to the first packet of a batch.",
  },
  "IR drop": {
    def: "Local supply voltage drop caused by current through power-grid resistance during switching.",
    example:
      "Simultaneous toggles can delay cells enough to burn setup slack; STA can corner IR drop.",
  },
  "duty-cycle distortion": {
    def: "Clock high/low imbalance that shortens the available half-cycle for launch/capture paths.",
    example:
      "A short high phase hurts paths launched on that edge; PLL duty correction restores margin.",
  },
  "way prediction": {
    def: "Guessing which cache way will hit to read only one data array before tags resolve.",
    example:
      "Correct predictions save energy; mispredicts replay the correct way before using the data.",
  },
  electromigration: {
    def: "Metal reliability wear-out where high current density creates voids/hillocks over the device lifetime.",
    example:
      "Widen wires, add vias, and limit current density; EM signoff goes hand in hand with IR-drop analysis.",
  },
  "hardware prefetcher": {
    def: "Engine that learns miss stream/stride patterns and fetches cache lines before demand.",
    example:
      "Over-prefetch wastes bandwidth and pollutes caches; it throttles near page/TLB boundaries.",
  },
  "trace cache": {
    def: "Cache of decoded uop traces along predicted control-flow paths.",
    example:
      "Avoids re-decoding x86 on hot paths; traces end at taken branches or capacity limits.",
  },
  "carry-save adder": {
    def: "Adder form that keeps sum and carry vectors separate, deferring full propagation to a final CPA.",
    example:
      "Multiplier CSA trees compress partial products in O(log n) levels before a carry-propagate add.",
  },
  "conditional-sum adder": {
    def: "Adder that pre-computes block sums for Cin=0/1 and selects using the true incoming carry.",
    example: "A relative of carry-select; mux/wiring overhead grows as blocks widen.",
  },
  "redundant binary": {
    def: "Digit set with redundancy enabling carry-free parallel per-digit addition before conversion to binary.",
    example:
      "Useful inside multipliers; returning to two's-complement needs a final non-redundant stage.",
  },
  "clock jitter": {
    def: "Short-term variation in the clock edge — period and cycle-to-cycle jitter — that erodes setup/hold margins.",
    example:
      "Positive period jitter shrinks the cycle for setup; early launch relative to capture stresses hold.",
  },
  "Booth recoding": {
    def: "Recoding of multiplier bits (e.g., modified Booth radix-4) that reduces partial-product rows via signed multiples.",
    example:
      "It cuts CSA tree height versus a naive AND array at the cost of a recoder and −1/−2× muxes.",
  },
  roofline: {
    def: "Performance model that plots attainable FLOPs versus operational intensity against compute and bandwidth ceilings.",
    example:
      "Memory-bound kernels sit under the diagonal; increasing FLOPs/byte (reuse) slides toward the compute ceiling.",
  },
  "directory coherence": {
    def: "Cache coherence that tracks sharers in a directory instead of broadcasting snoops to all caches.",
    example:
      "It scales beyond bus snooping at the cost of directory storage and lookup latency on misses.",
  },
  "false sharing": {
    def: "Performance bug where unrelated writes share a cache line and force coherence traffic.",
    example:
      "Pad/align per-core fields so each owns its line; coherence still acts on the entire line.",
  },
  SIMT: {
    def: "Single-instruction multiple-thread execution where warps/wavefronts share a PC in lockstep.",
    example: "Branch divergence serializes paths; coalesced addresses keep warp loads efficient.",
  },
  "systolic array": {
    def: "Grid of PEs with rhythmic data flow that reuses operands in dense operations like matmul.",
    example:
      "Tensor-core-style pipelines cut memory traffic; tiling must match the array geometry.",
  },
  flit: {
    def: "Flow-control digit — a packet fragment that wormhole routers forward independently.",
    example: "Head flits carry routing info; body/tail flits follow the reserved path.",
  },
  "virtual cut-through": {
    def: "Switching mode that can forward after the header when downstream buffer space for the packet is available.",
    example:
      "Lower latency than store-and-forward; more buffer holdup than pure wormhole per flit.",
  },
  "dimension-order routing": {
    def: "Deadlock-free mesh routing that completes one dimension before the next (e.g., XY routing).",
    example:
      "Simple and acyclic in channels; less adaptive to congestion than fully adaptive routes with a turn model.",
  },
  TSO: {
    def: "Total Store Order — memory model that allows store→load reordering while preserving store→store and load ordering.",
    example: "x86 is TSO-like; many programs skip fences that weaker RMO ISAs still need for MMIO.",
  },
  "Dadda tree": {
    def: "Partial-product reduction tree using CSA compressors with a minimum-height schedule (cousin of Wallace).",
    example:
      "Fewer compressor stages than naive reduction; a final CPA still produces the binary product.",
  },
  "Baugh-Wooley": {
    def: "Signed array-multiplier organization that positions complemented partial products for two's-complement operands.",
    example: "Unlike unsigned AND arrays, sign bits add weighted corrections before CSA reduction.",
  },
  "release-acquire": {
    def: "Pair of memory orderings: release publishes prior writes; acquire observes them in sync with that release.",
    example:
      "A mutex unlock is a store release; lock is a load/RMW acquire so the critical section stays visible.",
  },
  "sequential consistency": {
    def: "Strongest common atomic ordering — all seq-cst ops appear in a single global total order.",
    example:
      "Seq-cst is simpler to reason about but typically requires heavier fences than release/acquire.",
  },
  "array multiplier": {
    def: "Unsigned multiplier that forms partial products with ANDs and sums shifted rows (a teaching baseline).",
    example: "Simple but taller/more area than Booth recoding plus CSA reduction trees.",
  },
  MFENCE: {
    def: "Full x86 memory fence that orders both loads and stores across the barrier (LFENCE/SFENCE are unilateral).",
    example:
      "Even on TSO-like x86, some MMIO/driver sequences still need MFENCE or locked ops to drain everything.",
  },
  "dark silicon": {
    def: "Fraction of the chip that must stay off or underclocked because power/thermal budgets prohibit full activity.",
    example:
      "The power wall drives specialization, DVFS, and power gating instead of all-cores-at-max-GHz.",
  },
  "clock gating": {
    def: "Stopping the clocks of idle sequential elements to save dynamic power.",
    example: "Glitchy enables risk corruption; latched ICG enables are the usual safe style.",
  },
  "Amdahl's law": {
    def: "Speedup limit set by the serial fraction: 1 / ((1−p) + p/s) as parallel speedup s grows.",
    example:
      "Even infinite parallel speedup cannot exceed 1/(1−p); Gustafson scales parallel work with cores.",
  },
  "Little's law": {
    def: "L = λW — average items in a stable system equals arrival rate × average time in system.",
    example: "NoC buffer occupancy ≈ injection rate × latency while the network remains stable.",
  },
  "pipeline bubble": {
    def: "A nop/stall slot inserted to preserve pipe order when a hazard cannot advance yet.",
    example:
      "Load-use without forwarding, or refill after a branch mispredict, appear as bubbles in the pipe.",
  },
  "Quine-McCluskey": {
    def: "Tabular Boolean minimization that enumerates prime implicants and selects a minimum cover.",
    example:
      "It scales beyond manual K-maps but is still exponential in variables; essential primes enter the cover.",
  },
  "static-1 hazard": {
    def: "A momentary glitch to 0 on an output that should remain 1 during a single-input change.",
    example: "Add a consensus product term for two cubes that overlap on the transition.",
  },
  "odd-even turn model": {
    def: "Adaptive turn rules on a mesh that differ on odd/even columns to keep channel dependencies acyclic.",
    example:
      "More path choices than pure XY while still prohibiting turns that close dependency cycles.",
  },
  "state minimization": {
    def: "Merging equivalent FSM states that share outputs and equivalent successor classes.",
    example: "Implication charts find pairs to merge, cutting flip-flops and next-state logic.",
  },
  "critical race": {
    def: "A race in an async FSM where the next stable state depends on which state variable wins the transition.",
    example:
      "Careful one-hot or adjacent encodings avoid simultaneous multi-bit changes in fundamental mode.",
  },
  MESI: {
    def: "Snoop-based coherence protocol with line states Modified, Exclusive, Shared, and Invalid.",
    example:
      "A shared line is invalidated on another core's write; MOESI Owned allows dirty sharing without immediate writeback.",
  },
  "domino logic": {
    def: "Dynamic CMOS style that precharges a dynamic node then evaluates through an nMOS stack, often with a keeper.",
    example:
      "Charge sharing during evaluate can upset the dynamic node; keepers restore levels against leakage.",
  },
  "pseudo-nMOS": {
    def: "Ratioed gate with a weak always-on pMOS pull-up fighting an nMOS pull-down network.",
    example:
      "Fewer transistors than complementary CMOS, but static current flows when the output is driven low.",
  },
  "Mealy machine": {
    def: "FSM whose outputs depend on both the current state and current inputs (vs Moore: state only).",
    example:
      "Mealy can react one cycle earlier; Moore outputs change only on state transitions and are generally cleaner.",
  },
  "write-back": {
    def: "Cache write policy that updates the cache line and writes to memory only on eviction, typically using a dirty bit.",
    example:
      "Reduces repeated DRAM traffic versus write-through; coherence must track dirty ownership.",
  },
  "inclusive cache": {
    def: "Lower-level cache contents are a subset of the upper level (e.g., L1 ⊆ L2).",
    example:
      "Inclusion simplifies snoop filtering; exclusive designs free capacity by avoiding duplicates.",
  },
  "voltage transfer characteristic": {
    def: "Vout-vs-Vin curve of a gate; restoring logic crosses unity-gain points to regenerate logic levels.",
    example: "Cascaded inverters pull noisy mid-level inputs back toward valid rails.",
  },
  "victim cache": {
    def: "Small fully-associative cache that holds recently evicted lines to cheaply recover conflict misses.",
    example:
      "A ping-pong conflict in a low-assoc L1 may hit the victim cache instead of going to L2.",
  },
  "subthreshold leakage": {
    def: "Off-state MOSFET current below Vt; increases with lower Vt and higher temperature.",
    example: "Advanced nodes require HVt cells, stacking, or power gating to contain idle power.",
  },
  "body effect": {
    def: "Shift in Vt when the source-body voltage changes the reverse bias of the body junction.",
    example:
      "Series-connected nMOS stacks slow upper devices when their sources rise above the body.",
  },
  "logical effort": {
    def: "Gate sizing and delay framework where stage effort f = g·h·b combines logical, electrical, and branching efforts.",
    example:
      "Paths are typically fastest when each stage bears similar effort near the optimum of ~4.",
  },
  "Elmore delay": {
    def: "RC tree delay estimate summing each resistance times its downstream capacitance.",
    example: "A simple wire/tree bound; buffering long wires into segments cuts Elmore growth.",
  },
  "Valiant routing": {
    def: "Two-phase oblivious routing through a random intermediate node before reaching the destination.",
    example:
      "Balances adversarial traffic better than fixed XY routing at the cost of extra hops and latency.",
  },
  DIBL: {
    def: "Drain-induced barrier lowering — high Vds reduces the source barrier and effective Vt in short channels.",
    example: "Worsens off-state leakage and Vt roll-off as gate length shrinks.",
  },
  "skewed-associative cache": {
    def: "Set-associative design using a different hash per way to spread conflict misses.",
    example:
      "Two lines colliding in way0 may map separately in way1, reducing thrash at some hashing cost.",
  },
  FO4: {
    def: "Fanout-of-4 inverter delay — a process-normalized unit for comparing circuit delays.",
    example:
      "Microarchitecture papers often quote pipeline stage delay in FO4s across technology nodes.",
  },
  "time borrowing": {
    def: "Exploiting latch or pulsed-latch transparency so a slow stage borrows time from the next cycle.",
    example:
      "Pulsed latches absorb unbalanced logic but tighten hold constraints when the pulse is wide.",
  },
  "source routing": {
    def: "The packet carries the explicit hop/port sequence rather than performing per-router table lookups.",
    example:
      "Simplifies switches; headers grow and paths are harder to adapt in large dynamic networks.",
  },
  "Miller effect": {
    def: "Amplification of feedback capacitance (e.g., Cgd) by the stage gain during voltage swings.",
    example:
      "Increases effective load mid-transition in CMOS inverters, stretching delay in high-gain stages.",
  },
  "master-slave flip-flop": {
    def: "Edge-triggered storage built from two series latches clocked on opposite phases.",
    example:
      "Master samples while slave holds (and vice versa), creating a single-edge capture window.",
  },
  "page table walk": {
    def: "Hardware/OS traversal of multi-level page tables after a TLB miss to translate VA to PA.",
    example:
      "Multi-level trees save memory versus flat maps; ASID or page-table base changes on context switch.",
  },
  "Karnaugh map": {
    def: "Gray-coded grid for hand-minimizing Boolean functions by circling adjacent minterms.",
    example: "Groups must flip one bit at a time; beyond ~6 variables, tabular methods dominate.",
  },
  "FPGA LUT": {
    def: "Lookup-table logic cell that implements any n-input function from a programmed truth table.",
    example:
      "SRAM LUTs plus a bitstream buy flexibility at area and delay cost versus ASIC standard cells.",
  },
  "Early voltage": {
    def: "Parameter capturing finite output resistance from channel-length modulation in saturation (Ids rises with Vds).",
    example:
      "Limits intrinsic gain in analog design; digital still treats saturated FETs as strong switches.",
  },
  microcode: {
    def: "Control-store sequences that implement complex instructions as ordered micro-operations.",
    example: "x86 decoders emit uops; simple RISC ops stay hardwired for lower CPI.",
  },
  PLA: {
    def: "Programmable logic array with programmable AND and OR planes for sum-of-products realizations.",
    example:
      "More flexible than the fixed OR structure of a PAL; historically used in decode and glue logic.",
  },
  "decode ROM": {
    def: "ROM mapping opcodes or fields to control signal bundles as an alternative to pure hardwired decode.",
    example:
      "Easier to patch than random gates; modern cores still hardwire hot paths and microcode rare ops.",
  },
  "branch delay slot": {
    def: "Architecturally exposed instruction after a branch that always executes while the branch resolves.",
    example:
      "Compilers fill it with useful work or nops; deep OOO pipelines have made exposed slots obsolete.",
  },
  "pipeline interlock": {
    def: "Hardware stall logic that holds issue or execute until the hazard clears.",
    example: "Load-use interlocks pause dependents unless forwarding delivers the value in time.",
  },
  ECMP: {
    def: "Equal-cost multipath — load balancing across multiple shortest paths, typically per-flow via hashing.",
    example:
      "An elephant flow stays on one path; unequal latency among members may reorder packets.",
  },
  "adaptive routing": {
    def: "Routing that selects among productive turns using local congestion signals at runtime.",
    example:
      "Requires an escape subnetwork or turn rules to remain deadlock-free under heavy load.",
  },
  "memory dependence predictor": {
    def: "Predictor that guesses whether a load aliases an older store so it can issue before addresses resolve.",
    example:
      "Correct predictions unlock ILP; mispredictions force load replay and pipeline repair.",
  },
  BTB: {
    def: "Branch target buffer — caches predicted target PCs for branches and indirect control transfers.",
    example:
      "Indirect jumps need target prediction; returns typically use the RAS alongside the BTB.",
  },
  "writable control store": {
    def: "RAM-based microcode/nanocode store that can be patched after fabrication.",
    example: "Enables field fixes; production often locks it read-only for integrity.",
  },
  Spectre: {
    def: "Class of attacks that misalign control/data speculation so secrets influence microarchitectural state (e.g., caches).",
    example:
      "Mitigations include fencing, retpoline, and reducing shared predictor state across trust domains.",
  },
  "TLB shootdown": {
    def: "Cross-core invalidation of stale TLB entries after another CPU modifies a shared translation.",
    example:
      "IPI storms hurt large systems; ASIDs/PCIDs avoid global flushes on every context switch.",
  },
  "async FIFO": {
    def: "Dual-clock FIFO that crosses gray-coded pointers to move multi-bit data between clock domains.",
    example:
      "Full/empty comparisons in each domain prevent overflow/underflow without sharing a single clock.",
  },
  "AXI handshake": {
    def: "Channel protocol using valid/ready signals where a transfer occurs only when both are asserted in the same cycle.",
    example: "Ready low applies backpressure; valid must not be a combinational function of ready.",
  },
  "2FF synchronizer": {
    def: "Two series flip-flops that sample an async bit to improve MTBF against metastability.",
    example:
      "Suitable for single-bit controls; multi-bit buses require gray coding or an async FIFO.",
  },
  IOMMU: {
    def: "I/O memory management unit that translates and protects DMA addresses from devices.",
    example: "Prevents a buggy NIC from writing arbitrary physical memory; adds I/O TLB overhead.",
  },
  "scatter-gather DMA": {
    def: "DMA that traverses a descriptor list of non-contiguous pages instead of one large buffer.",
    example: "NIC rings point to many small sk_buffs without requiring contiguous physical RAM.",
  },
  BHT: {
    def: "Branch history table with saturating counters used to predict the direction of conditional branches.",
    example: "A 2-bit counter tolerates a single uncommon outcome better than a 1-bit predictor.",
  },
  "copy-on-write": {
    def: "Memory sharing where pages stay shared and read-only until a writer faults and gets a private copy.",
    example: "fork() is cheap until child or parent writes; then the OS allocates a new frame.",
  },
  "pipeline hazard": {
    def: "Condition that prevents the next instruction from executing in its designated clock cycle.",
    example: "RAW data hazards need stall or forward; control hazards need predict/squash.",
  },
  "RAW hazard": {
    def: "True read-after-write dependency where the consumer must wait for the producer's value.",
    example: "Forwarding usually resolves ALU-to-ALU RAW; load-use still requires a stall.",
  },
  "acquire-release": {
    def: "Pair of memory orderings where release publishes prior writes and acquire synchronizes with that release.",
    example:
      "A mutex unlock is a release; the next lock acquire sees the critical section's stores.",
  },
  TAGE: {
    def: "TAgged GEometric history branch predictor with multiple tables at different history lengths.",
    example:
      "Long-history tables capture correlated branches; a base predictor covers cold/partial-tag misses.",
  },
  "LL/SC": {
    def: "Load-linked/store-conditional pair that builds atomics via reservation instead of a bus lock.",
    example:
      "SC fails if the line was written (or reservation lost) since LL; software retries the loop.",
  },
  AMAT: {
    def: "Average memory access time = hit time + miss rate × miss penalty.",
    example: "Multilevel caches cut penalty; prefetch and associativity cut rate.",
  },
  VLIW: {
    def: "Very long instruction word architecture that issues independent operations packaged by the compiler.",
    example: "DSP VLIW shifts hazard scheduling to the compiler instead of heavy OOO hardware.",
  },
  "transmission gate": {
    def: "CMOS pair (nMOS+pMOS) that passes strong 0 and 1 when enabled.",
    example: "Better full-swing than a single pass transistor; requires complementary enables.",
  },
  "Shannon expansion": {
    def: "Boolean decomposition f = x·f_x + x'·f_x' used to build MUX/BDD structures.",
    example: "A MUX with select x implements the two cofactors on its data inputs.",
  },
  "crossbar allocator": {
    def: "Router logic that matches input virtual channels to output ports through a crossbar.",
    example:
      "Separable allocation of VCs then switch; speculative grant can hide allocator latency.",
  },
  "virtual channel": {
    def: "Multiple logical lanes with separate buffers sharing one physical link.",
    example: "VCs reduce head-of-line blocking and can provide escape paths for deadlock freedom.",
  },
  "perceptron predictor": {
    def: "Branch predictor that learns a weight vector over branch history bits.",
    example:
      "Captures longer linear correlations than a 2-bit counter at the cost of storing weights.",
  },
  RoCC: {
    def: "Tightly coupled accelerator interface in the style of Rocket Custom Coprocessor alongside a core.",
    example: "Lower latency than a PCIe device, but custom ops must respect the core pipeline.",
  },
  STA: {
    def: "Static timing analysis: verifies setup/hold paths without simulation vectors.",
    example:
      "Negative slack on a path means the endpoint timing cannot be guaranteed at the required frequency.",
  },
  SDC: {
    def: "Synopsys Design Constraints format for clocks, I/O delays, and timing exceptions.",
    example: "set_false_path and set_multicycle_path tell STA which checks to relax.",
  },
  CTS: {
    def: "Clock tree synthesis that inserts and balances buffers to meet skew and transition targets.",
    example: "Post-CTS hold can break when real skew replaces ideal zero-skew clocks.",
  },
  DFT: {
    def: "Design-for-test techniques (scan, compression, BIST) that improve manufacturing testability.",
    example: "Scan chains raise controllability/observability so ATPG can target stuck-at faults.",
  },
  ATPG: {
    def: "Automatic test pattern generation that creates vectors for structural fault models.",
    example: "Targets stuck-at or transition faults in the netlist with scan inserted.",
  },
  BIST: {
    def: "Built-in self-test hardware that generates and checks patterns on-chip.",
    example: "Memory BIST exercises dense arrays without sending every pattern from the ATE.",
  },
  SVA: {
    def: "SystemVerilog Assertions language for immediate and concurrent temporal properties.",
    example: "assert property (@(posedge clk) req |-> ##[1:3] ack);",
  },
  "formal verification": {
    def: "Mathematical proof or falsification of properties, often via model checking.",
    example: "Finds a counterexample if a safety property can be violated under constraints.",
  },
  "equivalence checking": {
    def: "Formal comparison of two designs (RTL vs netlist or RTL vs RTL) for functional equivalence.",
    example: "Used after synthesis or ECO to ensure the netlist still matches the RTL intent.",
  },
  floorplan: {
    def: "Initial physical layout of blocks/macros that defines wire lengths and power grid topology.",
    example: "A poor floorplan forces long critical nets and congested IR-drop corridors.",
  },
  "place and route": {
    def: "Implementation stage that places cells and routes metals to realize the netlist geometry.",
    example:
      "Congestion hotspots force detours; timing closure may resize or buffer critical paths.",
  },
  DRC: {
    def: "Design rule check that verifies layout geometry against foundry spacing/width/via rules.",
    example: "Minimum metal spacing violations must be cleared before tapeout.",
  },
  LVS: {
    def: "Layout versus schematic: verifies that extracted devices/nets match the intended netlist.",
    example:
      "An LVS device mismatch means the drawn transistors are not what the RTL/schematic specified.",
  },
  UPF: {
    def: "Unified Power Format describing power domains, isolation, retention, and level shifting.",
    example: "Isolation clamps outputs to prevent floating when a domain is power-gated off.",
  },
  "level shifter": {
    def: "A cell that safely transfers a logic signal between different supply voltage domains.",
    example: "A 0.7V block driving a 1.0V block requires a shifter at the crossing.",
  },
  UVM: {
    def: "Universal Verification Methodology for layered, reusable SystemVerilog testbenches.",
    example:
      "Agents group sequencer/driver/monitor; scoreboards check DUT transactions against expected values.",
  },
  "functional coverage": {
    def: "Metrics recording whether specified functional scenarios were exercised in simulation.",
    example: "Coverpoints may be hit while a corner-case assertion still fails—or never fires.",
  },
  "eye diagram": {
    def: "Superposition of many unit intervals showing voltage and timing margin of a serial link.",
    example: "A closing eye means ISI/jitter ate the sampling margin; EQ may reopen it.",
  },
  CDR: {
    def: "Clock-data recovery circuit that extracts a sampling clock from the incoming serial stream.",
    example: "Long runs of identical bits starve edges and may cause the CDR to lose lock.",
  },
  "8b/10b": {
    def: "Line code mapping 8-bit data to 10-bit symbols for DC balance and sufficient transitions.",
    example: "Disparity control keeps running disparity bounded with ~25% overhead.",
  },
  "64b/66b": {
    def: "Lower-overhead line code used at higher SerDes rates with a 2-bit sync header.",
    example: "About 3% overhead vs 25% for 8b/10b, relying more on scrambling for transitions.",
  },
  PAM4: {
    def: "Four-level pulse amplitude modulation carrying two bits per symbol.",
    example:
      "The same baud as NRZ moves twice the bits but shrinks the eye height and requires better SNR/EQ.",
  },
  SECDED: {
    def: "Single-error correction, double-error detection coding (often extended Hamming).",
    example: "DRAM ECC corrects 1-bit faults and signals an uncorrectable error on 2-bit faults.",
  },
  BER: {
    def: "Bit error rate — fraction of bits received incorrectly over a measurement window.",
    example: "FEC can meet a post-FEC BER target while the raw pre-FEC BER remains much higher.",
  },
  FPGA: {
    def: "Field-programmable gate array composed of LUTs, FFs, and programmable routing.",
    example: "Fast bring-up and re-spin without masks; generally higher power than a tuned ASIC.",
  },
  ASIC: {
    def: "Application-specific integrated circuit with fixed function after tapeout.",
    example: "Best power/perf/area when volume justifies NRE and mask cost.",
  },
  "standard cell": {
    def: "Pre-designed logic cell in a library with an abstract LEF and Liberty timing/power models.",
    example: "Synthesis maps RTL to cells like NAND2_X1 / DFF_X2 from the library.",
  },
  Liberty: {
    def: "Text-format timing/power library with NLDM/CCS tables over slew and load.",
    example: "STA looks up the cell delay from the input transition and output capacitance.",
  },
  SPEF: {
    def: "Standard Parasitic Exchange Format containing extracted RC from routed metals.",
    example: "Post-route STA with SPEF is far more accurate than pre-route wire-load models.",
  },
  SDF: {
    def: "Standard Delay Format annotating gate/net delays into gate-level simulation.",
    example: "Back-annotated SDF sims catch hold/setup problems under real delays.",
  },
  BDD: {
    def: "Binary decision diagram — a canonical DAG of Shannon cofactors of a Boolean function.",
    example: "Variable ordering can explode or shrink the BDD size by orders of magnitude.",
  },
  ILP: {
    def: "Instruction-level parallelism — overlapping independent instructions within a single thread.",
    example: "OOO issue, renaming, and wide pipelines exploit ILP within a window.",
  },
  MLP: {
    def: "Memory-level parallelism — multiple outstanding misses in flight.",
    example: "MSHRs enable miss-under-miss so one stall doesn't serialize all DRAM traffic.",
  },
  interrupt: {
    def: "A generally asynchronous signal that diverts the CPU to a handler (e.g., a device IRQ).",
    example: "A NIC RX interrupt schedules the driver; latency affects packet tail latency.",
  },
  exception: {
    def: "Synchronous control transfer tied to an instruction (fault, trap, abort).",
    example: "Page fault and divide-by-zero are classic exceptions.",
  },
  "virtual memory": {
    def: "Per-process address spaces via page tables, with TLBs caching VPN→PFN translations.",
    example:
      "Permissions and ASIDs isolate processes without flushing the entire TLB on every switch.",
  },
  syscall: {
    def: "A controlled trap to the kernel requesting an OS service at higher privilege.",
    example:
      "read/write enter through a fixed gateway; arbitrary jumps to the kernel are forbidden.",
  },
  "Wallace tree": {
    def: "Multiplier organization that compresses partial products through CSA layers before a final CPA.",
    example:
      "Fewer gate delays than a pure array multiplier; the final carry-propagate add still dominates.",
  },
  "Kogge-Stone": {
    def: "Parallel-prefix adder with minimum logic depth at the cost of higher wiring complexity and fanout.",
    example: "Prefix stages scale O(log n) vs O(n) for ripple-carry.",
  },
  "IEEE-754": {
    def: "Standard for binary floating-point formats featuring biased exponents, NaNs, infinities, and rounding modes.",
    example: "Enables binary32/binary64 interchange; subnormals allow gradual underflow.",
  },
  FMA: {
    def: "Fused multiply-add that computes a*b+c with a single rounding of the exact intermediate result.",
    example: "Improves accuracy over separate mul and add; requires a wide internal datapath.",
  },
  "restoring division": {
    def: "Digit recurrence that subtracts the divisor and adds it back when the partial remainder goes negative.",
    example: "Simple control; typically many cycles compared to a pipelined multiplier.",
  },
  "round-to-nearest-even": {
    def: "Default IEEE rounding mode that breaks ties toward the even least-significant bit.",
    example: "Avoids the systematic drift that pure round-half-up can introduce.",
  },
  subnormal: {
    def: "Tiny floating-point values with a zero exponent field and leading zeros in the significand (gradual underflow).",
    example: "They fill the gap between zero and the smallest normal magnitude.",
  },
  EDP: {
    def: "Energy-delay product — a joint metric of energy efficiency and performance.",
    example: "Used when pure speedup matters less than joules per task at acceptable latency.",
  },
  "PVT corner": {
    def: "A process-voltage-temperature extreme used to bound timing and power signoff.",
    example: "SS/low-V/cold typically stresses setup; FF/high-V/hot can stress hold and leakage.",
  },
  AOCV: {
    def: "Advanced on-chip variation derates that ease with path depth.",
    example: "Less pessimistic than flat OCV on long paths.",
  },
  FinFET: {
    def: "Multi-gate transistor with a fin-shaped channel wrapped by the gate for stronger channel control.",
    example: "Lower leakage than planar bulk at similar nodes; widths come in fin quanta.",
  },
  yield: {
    def: "Fraction of fabricated dies that meet functional and performance specifications.",
    example: "Larger dies and higher defect density reduce yield; test/DFT discards bad parts.",
  },
  CPI: {
    def: "Clocks per instruction — average cycles to complete an instruction stream.",
    example: "CPU time = instruction count × CPI × clock period.",
  },
  SMT: {
    def: "Simultaneous multithreading — multiple hardware contexts share one core.",
    example: "Hides latency; can create fairness and side-channel issues.",
  },
  occupancy: {
    def: "Fraction of a GPU's warp/wavefront slots active on an SM, limited by registers and shared memory.",
    example: "Higher occupancy can hide memory latency until register pressure causes spills.",
  },
  "tensor core": {
    def: "Matrix-multiply-accumulate unit optimized for mixed-precision GEMM tiles.",
    example:
      "FP16/BF16 inputs with higher-precision accumulation boost throughput over pure FP32 ALUs.",
  },
  MOESI: {
    def: "Cache coherence protocol that adds the Owned state to MESI for dirty sharing without immediate writeback.",
    example:
      "The owner can supply a line to sharers while remaining responsible for the dirty copy.",
  },
  "true sharing": {
    def: "Concurrent threads accessing the same memory location.",
    example: "Requires synchronization; cannot be resolved by cache-line padding alone.",
  },
  LPDDR: {
    def: "Low-Power Double Data Rate DRAM family optimized for mobile energy and packaging.",
    example:
      "Deep power-down and efficient I/O cut joules/bit vs desktop DDR at similar peak bandwidth.",
  },
  chipkill: {
    def: "Strong DRAM ECC that tolerates failure of an entire device/chip by spreading symbols across ranks.",
    example: "Survives a dead x4/x8 DRAM where SECDED alone would raise uncorrectable errors.",
  },
  "STT-MRAM": {
    def: "Spin-transfer torque magnetic RAM — non-volatile bit cells with energy and write-endurance limits.",
    example: "Retains state without power; writes cost more than SRAM, so caches need careful use.",
  },
  "store-and-forward": {
    def: "Switching mode that buffers an entire packet before forwarding it downstream.",
    example:
      "Higher latency than cut-through, but can drop bad packets before consuming output links.",
  },
  "credit-based flow control": {
    def: "Sender tracks downstream free-buffer credits and transmits only while credits remain.",
    example:
      "Prevents silent buffer overrun; lost credits can stall a VC indefinitely (deadlock risk).",
  },
  "RowHammer mitigation": {
    def: "DRAM defenses (TRR, target row refresh, activation counting) against disturbance-induced bit flips.",
    example: "ECC helps, but multi-bit hammer patterns still need refresh-based mitigations.",
  },
  "RISC-V": {
    def: "Open instruction set architecture with a small base ISA and optional standard extensions.",
    example: "RV32I base plus M/A/C/F/D extensions; only load/store instructions touch memory.",
  },
  RVC: {
    def: "RISC-V compressed extension providing 16-bit encodings for common instructions.",
    example: "Improves code density in the I-cache at the cost of a more complex decoder.",
  },
  CSR: {
    def: "Control and status register in RISC-V for traps, counters, and privilege state.",
    example: "mtvec holds the trap vector; mstatus tracks global interrupt enables.",
  },
  PMP: {
    def: "Physical memory protection — region-based access control over physical addresses.",
    example: "Useful in M-mode firmware before or alongside an OS with full virtual memory.",
  },
  Yosys: {
    def: "Open-source framework for RTL Verilog synthesis and logic optimization.",
    example: "Emits gate-level netlists for FPGA or ASIC flows; still needs STA/P&R signoff.",
  },
  Verilator: {
    def: "Open tool that compiles synthesizable SystemVerilog into fast cycle-accurate C++ models.",
    example:
      "Often much faster than event-driven simulation on large SoCs; limited in some testbench constructs.",
  },
  OpenLane: {
    def: "Automated open RTL-to-GDS flow often paired with the sky130 PDK.",
    example:
      "Great for education and shuttle tapeouts; the designer still owns constraints and clean DRC/LVS.",
  },
  Chisel: {
    def: "Scala-embedded HDL that elaborates generators into FIRRTL and then Verilog.",
    example:
      "Parameterizable cores (e.g., Rocket) with software-style generation; debug spans Scala+FIRRTL.",
  },
  UART: {
    def: "Universal Asynchronous Receiver/Transmitter — serial link with start/stop frames and no shared clock pin.",
    example: "Baud mismatch shifts sampling points and causes framing errors or overruns.",
  },
  SPI: {
    def: "Serial Peripheral Interface — synchronous master clock with MOSI/MISO and per-device chip-select.",
    example: "CPOL/CPHA select idle clock level and sample edge; ideal for flash and ADCs.",
  },
  I2C: {
    def: "Multi-drop open-drain Inter-Integrated Circuit bus with addressed transactions and ACK bits.",
    example: "Two wires (SDA/SCL) serve many sensors; pull-ups limit edge rate and speed.",
  },
  APB: {
    def: "AMBA Advanced Peripheral Bus — simple non-burst bus for programming registers.",
    example: "Setup and access phases; DMA engines usually sit on AXI/AHB.",
  },
  TileLink: {
    def: "Open cache-coherent SoC interconnect used in the Rocket Chip / Chipyard ecosystems.",
    example:
      "Channel A carries requests; D returns data/grants; C is optional for probes/releases.",
  },
  "valid/ready": {
    def: "Two-signal handshake where a beat transfers only when both valid and ready are asserted.",
    example: "Ready low applies backpressure; careful combo rules avoid combinational loops.",
  },
  PWM: {
    def: "Pulse-width modulation that encodes an average value as the duty cycle of a digital square wave.",
    example:
      "Motors and LEDs filter the pulses; higher frequency smooths output but may cut duty resolution.",
  },
  decoder: {
    def: "Combinational block that converts a binary code into a one-hot set of enables.",
    example: "A 3-to-8 decoder drives one write-enable line of the register file.",
  },
  "Moore machine": {
    def: "FSM whose outputs depend only on the current state.",
    example: "Outputs update on state transitions, often one cycle later than a Mealy machine.",
  },
  "sum of products": {
    def: "Boolean form that ORs product (AND) terms — a canonical two-level cover of the 1s.",
    example: "The PLA OR-plane sums minterms from the AND-plane.",
  },
  "Johnson counter": {
    def: "Twisted ring counter with inverted feedback from the last stage to the first.",
    example: "2n distinct states from n flip-flops with simple adjacent decoding.",
  },
  "parity bit": {
    def: "Extra bit that makes the count of 1s even or odd for simple error detection.",
    example: "XOR tree over a bus; it misses two-bit flips that require ECC.",
  },
  "Tomasulo algorithm": {
    def: "Out-of-order issue scheme with reservation stations and a common data bus for tag-based operand capture.",
    example: "Ops issue when operands arrive on the CDB even if earlier ops are stalled.",
  },
  "reservation station": {
    def: "Buffered op entry holding opcode plus operand values/tags until ready to execute.",
    example: "Full stations cause structural stalls even when the FU is free.",
  },
  gshare: {
    def: "Branch predictor that indexes a pattern history table by XORing PC with global history.",
    example: "Captures correlated branches better than PC-only bimodal counters.",
  },
  "tournament predictor": {
    def: "Hybrid predictor with a chooser that selects local vs global predictions per branch.",
    example: "The chooser learns which sub-predictor was recently more accurate.",
  },
  "five-stage pipeline": {
    def: "Classic RISC teaching pipeline model: IF-ID-EX-MEM-WB.",
    example: "Load data is available in MEM; load-use requires a stall bubble.",
  },
  "set-associative": {
    def: "Cache organization mapping each address to a set of N ways with parallel tag compares.",
    example: "4-way reduces conflict misses vs direct-mapped at the cost of more comparators.",
  },
  "bank conflict": {
    def: "DRAM serialization when multiple requests need different rows in the same bank.",
    example: "Controllers interleave banks/channels to keep the data bus busy.",
  },
  "huge page": {
    def: "Large virtual memory page size (e.g., 2MB/1GB) covering more bytes per TLB entry.",
    example: "Fewer TLB misses for large arrays; harder to allocate without fragmentation.",
  },
  "page-table walk": {
    def: "Multi-level memory references that translate a VPN after a TLB miss.",
    example: "Page-walk caches store intermediate directory entries to cut walk latency.",
  },
  "stride prefetcher": {
    def: "Hardware that detects constant address strides and fetches future lines early.",
    example: "Great for loops over a[i+=k]; can pollute the cache in pointer-heavy code.",
  },
  snooping: {
    def: "Coherence method where caches observe a shared broadcast medium for relevant transactions.",
    example: "Simple on small buses; broadcast bandwidth limits large systems vs directories.",
  },
  "mesh network": {
    def: "Regular grid NoC topology where nodes connect to neighbors without wrap-around links.",
    example:
      "Simple layout; corner/edge nodes have lower radix and higher average hops than a torus.",
  },
  "torus network": {
    def: "Mesh with wrap-around links that reduce diameter at the cost of longer wrap wires.",
    example: "A 2D torus lowers hop count vs an open mesh of the same size.",
  },
  "fat-tree": {
    def: "Hierarchical topology that increases link bandwidth toward the root to avoid edge bottlenecks.",
    example: "Common in datacenters; costs more switches than a flat mesh.",
  },
  hypercube: {
    def: "Network of 2^n nodes with degree n where routes flip one address bit per hop.",
    example: "Diameter equals n; wiring and radix grow with dimension.",
  },
  LEF: {
    def: "Library Exchange Format describing abstract cell outlines and routing blockages.",
    example: "PnR uses LEF views without needing the full GDS of each standard cell.",
  },
  DEF: {
    def: "Design Exchange Format — placed components, routed nets, and floorplan from physical design.",
    example: "OpenROAD writes DEF after place/CTS/route for handoff and ECO.",
  },
  GDS: {
    def: "GDSII stream of mask-layer polygons sent to the foundry for fabrication.",
    example: "Final tapeout artifact after clean DRC/LVS layout sign-off.",
  },
  NVMe: {
    def: "NVM Express — scalable storage protocol over PCIe with submission/completion queues.",
    example: "Many queues cut lock contention vs legacy single-queue AHCI paths.",
  },
  "multi-voltage design": {
    def: "SoC style with multiple Vdd islands requiring level shifters and isolation cells.",
    example: "Saves power in non-critical domains; complicates STA and UPF intent.",
  },
  cocotb: {
    def: "Python coroutine-based testbench framework that drives HDL simulators.",
    example: "Write stimulus in Python while the DUT stays in Verilog/VHDL/SystemVerilog.",
  },
  LEC: {
    def: "Logic equivalence checking — formal comparison of the boolean behavior of two designs.",
    example: "Used after synthesis or ECO to ensure the netlist still matches the RTL.",
  },
  USB: {
    def: "Universal Serial Bus — host-scheduled peripheral interconnect with enumerated device classes and transfer types.",
    example: "Isochronous endpoints reserve bandwidth for audio/video streams.",
  },
  "Ethernet MAC": {
    def: "Media Access Control block that frames packets and interfaces with a PHY.",
    example: "Often offloads checksum calculation and TCP segmentation to save CPU.",
  },
  Espresso: {
    def: "Heuristic two-level logic minimizer used when exact Quine–McCluskey does not scale.",
    example: "Uses don't-cares to enlarge cubes and shrink the SOP cover.",
  },
  "false path": {
    def: "Timing path that cannot be activated in real operation and may be exempted in SDC.",
    example:
      "A permanently disabled test-mux path; a false-path on a real path hides setup failures.",
  },
  chiplet: {
    def: "A small die implementing part of a system that connects to other dies within the same package.",
    example:
      "Reuses known-good I/O or compute dies; incurs inter-die link latency and packaging cost.",
  },
  "silicon interposer": {
    def: "Passive/active silicon bridge (2.5D) with dense microbumps between chiplets/HBM.",
    example: "Short, wide links near memory stacks without full 3D logic stacking with TSVs.",
  },
  TSV: {
    def: "Through-silicon via enabling vertical connections for 3D die stacking.",
    example: "High vertical bandwidth; thermal and test complexity rise with stack height.",
  },
  crosstalk: {
    def: "Capacitive/inductive coupling from aggressor nets that injects noise into victim nets.",
    example:
      "Can speed up or slow down paths and create functional glitches if slew/spacing are poor.",
  },
  POCV: {
    def: "Parametric OCV using statistical library variation models.",
    example: "Needs characterized sigma data in the timing libs.",
  },
  "constrained-random": {
    def: "Verification style that randomizes legal stimulus under constraints to reach rare cases.",
    example: "Coverage closure loops guide which constraints to relax or tighten.",
  },
  "Hamming code": {
    def: "Binary ECC placing parity bits at power-of-two indices; syndromes locate single-bit errors.",
    example: "SECDED adds an overall parity bit to detect double errors without miscorrection.",
  },
  Viterbi: {
    def: "Maximum-likelihood decoder for convolutional codes maintaining survivor paths on a trellis.",
    example: "Soft branch metrics improve BER vs hard decisions on noisy serial links.",
  },
  LDPC: {
    def: "Low-density parity-check code decoded by iterative message passing on a sparse graph.",
    example: "Used in Wi-Fi, 5G, and SSDs; often followed by a CRC for residual error.",
  },
  FEC: {
    def: "Forward error correction — sends redundant symbols so the receiver can correct without retransmission.",
    example: "Trades bandwidth for lower latency vs pure ARQ on long fat pipes.",
  },
  "Reed-Solomon": {
    def: "Non-binary ECC over GF(2^m) that corrects bursts of symbol errors.",
    example: "QR codes and storage controllers use RS when defects hit multi-bit symbols.",
  },
  DDR5: {
    def: "Fifth-generation mainstream DRAM standard with two independent 32-bit subchannels per DIMM and on-module PMIC.",
    example: "Higher bank-group parallelism and decision-feedback equalization vs DDR4.",
  },
  "boundary scan": {
    def: "JTAG 1149.1 method embedding scan cells at I/Os for board interconnect testing without physical probes.",
    example: "EXTEST/SAMPLE instructions shift pin states through the boundary register.",
  },
  Tomasulo: {
    def: "Dynamic scheduling algorithm with reservation stations and tag-based result broadcast (CDB).",
    example: "Renames registers via tags to remove WAR/WAW hazards, enabling out-of-order issue.",
  },
  ROB: {
    def: "Reorder buffer that commits instructions in program order after out-of-order execution.",
    example: "Enables precise exceptions and bulk squash of younger ops on misprediction.",
  },
  PEX: {
    def: "Parasitic extraction — computes R/C (and sometimes L) from layout geometry into SPEF/DSPF.",
    example:
      "Post-route SPEF feeds STA so wire delay matches silicon better than pure wireload models.",
  },
  covergroup: {
    def: "SystemVerilog construct that samples variables into functional coverage bins.",
    example: "Cross bins of opcode×mode; illegal bins catch unreachable-stimulus bugs.",
  },
  "clock skew": {
    def: "Difference in clock arrival time between sequential elements.",
    example: "Useful skew can borrow time for setup; excessive skew threatens hold on short paths.",
  },
  GDSII: {
    def: "Stream format describing final mask geometry polygons for fabrication.",
    example: "After DRC/LVS clean, GDS/OASIS goes to the foundry mask shop.",
  },
  "write-allocate": {
    def: "On a write miss, fetch the line into cache before writing (usually with write-back).",
    example: "Helps temporal store streams; no-write-allocate may suit streaming stores.",
  },
  "SR-IOV": {
    def: "Single Root I/O Virtualization — one physical PCIe function exposes multiple virtual functions to guests.",
    example: "Pairs with an IOMMU so each VF's DMA is confined to the assigned VM.",
  },
  Raft: {
    def: "Leader-based consensus protocol that replicates a log for fault-tolerant state machines.",
    example: "Elections use terms/quorums so at most one leader commits in a term.",
  },
  "Bloom filter": {
    def: "Probabilistic set structure with false positives but no false negatives on membership tests.",
    example: "Network/cache filters drop definite non-members early before expensive lookups.",
  },
  Rowhammer: {
    def: "DRAM disturbance error where hammering one row flips bits in a neighbor.",
    example:
      "Targeted Refresh (TRR), higher refresh, and stronger ECC reduce but may not erase risk.",
  },
  "side-channel": {
    def: "Leakage of secrets via timing, power, EM, or resource contention rather than ISA results.",
    example: "Constant-time crypto avoids secret-dependent branches and memory indices.",
  },
  FIRRTL: {
    def: "Flexible Intermediate Representation for RTL used as Chisel's hardware IR before Verilog emission.",
    example: "Width inference and transforms run on FIRRTL passes prior to codegen.",
  },
  LLVM: {
    def: "Reusable compiler infrastructure with SSA IR and pass pipelines, influential beyond software CPUs.",
    example:
      "Hardware toolchains borrow IR/pass ideas but must model clocks, reset, and area/timing.",
  },
  NBTI: {
    def: "Negative-bias temperature instability — PMOS threshold shift under bias/heat over lifetime.",
    example: "Eats setup slack; designs add aging guardbands or in-field monitors.",
  },
  DVFS: {
    def: "Dynamic voltage and frequency scaling to trade performance for power/thermal headroom.",
    example: "Thermal throttling drops freq when junction temperature hits a policy limit.",
  },
  SSC: {
    def: "Spread-spectrum clocking — intentional frequency modulation to reduce EMI peak energy.",
    example: "Helps emissions tests; STA must budget the modulation as extra uncertainty.",
  },
  NVLink: {
    def: "NVIDIA high-bandwidth GPU scale-up interconnect, alternative to commodity PCIe for tight coupling.",
    example: "Speeds multi-GPU collectives; less portable than open CXL/PCIe fabrics.",
  },
  "antenna rule": {
    def: "Process DRC limit on charge collected by metal tied to a thin-oxide gate during fabrication.",
    example: "Break long antenna nets with diodes or metal jumpers to protect gates.",
  },
  Sky130: {
    def: "SkyWater 130 nm open-source PDK used with open RTL-to-GDS tooling.",
    example: "OpenLane/OpenROAD can target Sky130 for academic and maker ASICs.",
  },
  nextpnr: {
    def: "Open-source FPGA place-and-route framework paired with Yosys synthesis.",
    example: "Consumes Yosys JSON/EBLIF and a device database for timing-driven P&R.",
  },
  EUV: {
    def: "Extreme ultraviolet lithography using ~13.5 nm light for fine patterning.",
    example: "Reduces multi-patterning layers but adds stochastic defect and tool cost challenges.",
  },
  ASAP7: {
    def: "Predictive 7 nm FinFET academic PDK for architecture/CAD research without foundry NDAs.",
    example: "Useful for relative comparisons; not a drop-in silicon-accurate production kit.",
  },
  GAA: {
    def: "Gate-all-around transistor — channel fully surrounded by gate (nanosheet/nanowire).",
    example: "Improves electrostatic control beyond FinFET; CFET stacks n and p devices.",
  },
  SPICE: {
    def: "Circuit-level simulator using detailed device models for analog/transient accuracy.",
    example: "BSIM models capture currents STA gate abstracts cannot.",
  },
  WNS: {
    def: "Worst negative slack — the single most failing timing path slack in a view.",
    example: "Signoff dashboards track WNS/TNS and violator counts per corner.",
  },
  "logic synthesis": {
    def: "Mapping RTL to a technology gate library under timing/area/power constraints.",
    example: "Reads SDC; emits a netlist that LEC checks against RTL before P&R.",
  },
  "property checking": {
    def: "Formal proof or falsification of temporal assertions on a design model.",
    example: "Finds deep corner-case bugs random simulation may miss for years.",
  },
  "Rocket Chip": {
    def: "In-order RISC-V SoC generator from Berkeley, basis for many open teaching/research systems.",
    example: "Compare with BOOM (OoO) or Ibex (embedded 2/3-stage) along pipeline complexity.",
  },
  CIRCT: {
    def: "LLVM/MLIR incubator for hardware compilers and dialects (FIRRTL, HW, SV).",
    example: "Shares pass infrastructure with software compilers while modeling clocks/resets.",
  },
  CUDA: {
    def: "NVIDIA's parallel programming model for SIMT GPUs with grids, blocks, and warps.",
    example:
      "Occupancy and memory hierarchy tuning dominate performance; ROCm/OpenCL target portability.",
  },
  MPI: {
    def: "Message Passing Interface — standard for distributed-memory parallel programs across ranks.",
    example: "Often hybridized with OpenMP threads inside each multi-core node.",
  },
  ONNX: {
    def: "Open Neural Network Exchange — portable graph format for ML models across tools/runtimes.",
    example: "Compilers like TVM/XLA lower ONNX graphs with fusion and quantization passes.",
  },
  LSQ: {
    def: "Load/store queue — tracks in-flight memory operations for ordering and forwarding.",
    example: "Pairs with a store buffer so younger loads can forward from older stores.",
  },
  RAT: {
    def: "Register alias table — maps architectural registers to physical rename tags.",
    example: "Restored from a checkpoint when a branch mispredict flushes younger work.",
  },
  "store set": {
    def: "Predictor structure guessing which older stores a load may alias.",
    example: "Avoids always-stall policies; mispredicts cause memory-order replays.",
  },
  RAS: {
    def: "Return-address stack — small LIFO predicting function-return targets.",
    example: "Separate from the BTB; call/return imbalance under/overflows depth.",
  },
  "C-element": {
    def: "Muller gate that switches only when all inputs agree, holding state otherwise.",
    example: "Core of QDI handshake control; avoids the glitch hazards of a plain AND.",
  },
  QDI: {
    def: "Quasi-delay-insensitive async design style tolerant of gate delays under isochronic-fork assumptions.",
    example: "Often uses dual-rail or 1-of-n data with request/acknowledge completeness detection.",
  },
  "bundled data": {
    def: "Async style that ships single-rail data with a matched-delay request strobe.",
    example: "Simpler than QDI but still needs delay lines that track the data path.",
  },
  ENOB: {
    def: "Effective number of bits — ADC resolution after noise and distortion.",
    example: "An ADC may be marketed 12-bit yet deliver ~10.5 ENOB at speed.",
  },
  LDO: {
    def: "Low-dropout linear regulator — quiet but inefficient versus switching bucks.",
    example: "Often post-regulates a buck output for analog/SerDes rails needing PSRR.",
  },
  "isolation cell": {
    def: "Clamp inserted so a powered-down domain does not drive X into an active domain.",
    example: "UPF strategies specify clamp value and enable sense for each crossing.",
  },
  "retention flop": {
    def: "Sequential cell that preserves state while the primary rail is gated off.",
    example: "Save/restore protocols must be verified alongside functional reset.",
  },
  NRZ: {
    def: "Non-return-to-zero two-level line coding — one bit per UI without intermediate PAM levels.",
    example: "Simpler SNR than PAM4; often preferred on shorter/cleaner channels.",
  },
  NoC: {
    def: "Network-on-chip — packetized on-die interconnect of routers and links replacing large shared buses.",
    example: "Scales bandwidth with tiles; adds hop latency and router area/power.",
  },
  "wormhole switching": {
    def: "Forwarding flits immediately down the path without buffering the whole packet at each hop.",
    example:
      "Lowers per-router storage versus store-and-forward; a stalled head can block the body.",
  },
  deadlock: {
    def: "Circular wait where packets hold resources others need, so no progress is possible.",
    example: "Prevented by acyclic channel dependency graphs, turn models, or escape VCs.",
  },
  "switch allocator": {
    def: "Router stage that grants crossbar ports to winning input/output requests each cycle.",
    example: "Often follows VC allocation in a separable two-stage pipeline.",
  },
  "turn model": {
    def: "Deadlock-avoidance scheme that forbids a subset of turns so channel dependencies stay acyclic.",
    example: "Odd-even and west-first enable partial adaptivity without full escape VCs.",
  },
  "credit flow control": {
    def: "Upstream counts free downstream buffer slots and only sends when credits remain.",
    example: "Per-VC credits stop buffer overrun under wormhole traffic.",
  },
  "offered load": {
    def: "Injection rate presented to a network, usually normalized to channel capacity.",
    example: "Throughput tracks offered load until the saturation knee, then latency blows up.",
  },
  "fat tree": {
    def: "Hierarchical topology with increasing uplink bandwidth toward the root for rich path diversity.",
    example:
      "Common in datacenters; more cables than a mesh but lower contention for many-to-many flows.",
  },
  "head flit": {
    def: "First flit of a packet carrying route information and allocating path state.",
    example: "Body flits follow the reserved VC/port; the tail releases them.",
  },
  "ready/valid": {
    def: "Handshake where data transfers only in cycles both ready and valid are asserted.",
    example:
      "Backpressure propagates by deasserting ready without dropping in-flight beats if skidded.",
  },
  "skid buffer": {
    def: "One-entry elastic register that absorbs a late ready drop after upstream launched data.",
    example: "Breaks combinational ready paths for timing while preserving streaming semantics.",
  },
  "AXI-Stream": {
    def: "ARM streaming protocol using ready/valid beats plus optional TLAST/TKEEP/TUSER sidebands.",
    example: "Common in FPGA DSP/video pipelines between IP blocks.",
  },
  NUMA: {
    def: "Non-uniform memory access — local memory is faster/cheaper than remote socket memory.",
    example: "Thread and page placement policies try to keep working sets local.",
  },
  "page walk": {
    def: "Hardware/firmware traversal of multi-level page tables after a TLB miss.",
    example: "Each level is a memory reference; huge pages shorten the walk and raise TLB reach.",
  },
  ASID: {
    def: "Address-space identifier tagging TLB entries so context switches need not flush everything.",
    example: "Matches processes to translations without global TLB invalidation every switch.",
  },
  SAT: {
    def: "Boolean satisfiability — decide if a CNF formula has an assignment making it true.",
    example: "CDCL solvers power BMC and many equivalence/formal flows.",
  },
  CDCL: {
    def: "Conflict-driven clause learning — modern SAT search with learned clauses and non-chronological backtracking.",
    example: "Learned clauses prune huge regions of the search space versus plain DPLL.",
  },
  LTL: {
    def: "Linear temporal logic over infinite traces with operators like always (G) and eventually (F).",
    example: "Specifies sequences of events along a single timeline for model checking.",
  },
  "safety property": {
    def: "Property refutable by a finite bad prefix — something bad never happens.",
    example: "'Never two drivers on the bus' is safety; BMC finds finite counterexamples.",
  },
  "liveness property": {
    def: "Property about infinite behavior — something good eventually happens.",
    example: "'Every request is eventually granted' needs fairness assumptions in proofs.",
  },
  ROBDD: {
    def: "Reduced ordered binary decision diagram — canonical Boolean graph for a fixed variable order.",
    example: "Enables cheap equivalence checks; bad orders can explode node count.",
  },
  "Petri net": {
    def: "Bipartite graph of places and transitions with tokens modeling concurrent causal systems.",
    example: "Captures parallelism and synchronization awkward for a single FSM.",
  },
  LBIST: {
    def: "Logic built-in self-test — on-chip pattern generation and compaction for structural test.",
    example: "Complements ATPG scan patterns for in-system and manufacturing test.",
  },
  equalization: {
    def: "Channel compensation (CTLE/DFE/FFE) that undoes frequency-dependent loss on high-speed links.",
    example: "PAM4 links need stronger EQ than NRZ at the same baud.",
  },
  AHB: {
    def: "AMBA High-performance Bus — pipelined on-chip bus common in simpler SoCs.",
    example: "Often pairs with APB for low-bandwidth programming registers.",
  },
  CHI: {
    def: "AMBA Coherent Hub Interface — layered coherent protocol for scalable interconnects.",
    example: "Carries snoops and completions across meshes and multi-chip links.",
  },
  ACE: {
    def: "AXI Coherency Extensions — adds snoop channels so AXI masters can share caches.",
    example: "ACE-Lite is a lighter variant for IO-coherent masters.",
  },
  TLM: {
    def: "Transaction-level modeling — abstract communication via payloads instead of RTL wires.",
    example: "SystemC TLM-2.0 enables early performance models before RTL is ready.",
  },
  CLA: {
    def: "Carry-lookahead adder — computes generate/propagate to form carries faster than ripple.",
    example: "Parallel-prefix variants (Kogge-Stone, Brent-Kung) trade wiring/area for depth.",
  },
  FPU: {
    def: "Floating-point unit — pipelines align, compute, normalize, and round per IEEE rules.",
    example: "Div/sqrt often share a long-latency pipe separate from integer ALUs.",
  },
  "vector lane": {
    def: "Parallel datapath element that processes one element of a SIMD/vector operation.",
    example: "VL controls how many lanes are active; masks disable selected elements.",
  },
  "side channel": {
    def: "Information leak through timing, power, EM, or contention rather than the architectural ISA result.",
    example: "Constant-time crypto and power masking reduce secret-dependent leakage.",
  },
  AES: {
    def: "Advanced Encryption Standard — block cipher commonly accelerated in hardware with S-box/MixColumns rounds.",
    example: "Key material is often kept in a vault isolated from general DMA paths.",
  },
  TRNG: {
    def: "True random number generator that samples physical entropy sources.",
    example: "Health tests watch for stuck entropy before keys are minted.",
  },
  PUF: {
    def: "Physical unclonable function — derives a device-unique response from manufacturing variation.",
    example: "Used as a silicon fingerprint or key without storing the secret in NVM.",
  },
  TEE: {
    def: "Trusted execution environment — hardware-isolated world for trusted code/data beside a rich OS.",
    example: "TrustZone/SGX-style monitors gate world switches and memory access.",
  },
  Amaranth: {
    def: "Python-based HDL/toolkit for generating synthesizable digital designs.",
    example:
      "Teams write generators and tests in Python, then emit Verilog for the ASIC/FPGA flow.",
  },
  CORDIC: {
    def: "COordinate Rotation DIgital Computer — iterative shift-add algorithm for rotate and transcendentals.",
    example: "Useful when multipliers are expensive and moderate latency is acceptable.",
  },
  CDC: {
    def: "Clock-domain crossing — moving signals safely between unrelated clocks.",
    example:
      "Single-bit paths use multi-flop synchronizers; multi-bit paths need gray codes or handshakes/FIFOs.",
  },
  PLRU: {
    def: "Pseudo-LRU cache replacement — approximates least-recently-used with fewer status bits.",
    example: "Cheaper than true LRU but can thrash on adversarial access patterns.",
  },
  prefetcher: {
    def: "Hardware that anticipates future misses and fetches lines early along predicted streams/strides.",
    example: "Wrong prefetches waste bandwidth and pollute the cache.",
  },
  HBM: {
    def: "High Bandwidth Memory — stacked DRAM with a wide interface beside logic on advanced packaging.",
    example: "Delivers much higher BW/W than DDR at the cost of thermal and assembly complexity.",
  },
  PIM: {
    def: "Processing-in-memory — compute placed near or inside memory to cut data-movement energy.",
    example: "Helps memory-bound kernels but complicates coherence and programming models.",
  },
  RoCE: {
    def: "RDMA over Converged Ethernet — remote memory access semantics on Ethernet fabrics.",
    example: "Needs careful congestion/PFC design to keep latency low without drops.",
  },
  "approximate computing": {
    def: "Deliberately relaxing exact arithmetic for energy/area on error-tolerant workloads.",
    example: "Reduced precision and voltage overscaling are common knobs for ML inference.",
  },
  "silicon photonics": {
    def: "Integrating optical waveguides/modulators on silicon for high-density interconnect.",
    example:
      "Still needs lasers and E/O conversion; packaging alignment is a first-order challenge.",
  },
  RVV: {
    def: "RISC-V Vector extension with vector-length agnostic strip-mining (vl/vtype).",
    example: "SEW/LMUL/mask controls let one binary span different VLEN implementations.",
  },
  PDK: {
    def: "Process design kit — rules, models, and libraries for a semiconductor process.",
    example: "Open PDKs like sky130 include Liberty, LEF, and DRC decks for digital flows.",
  },
  FuSa: {
    def: "Functional safety — engineering discipline that keeps systems acceptably safe despite faults.",
    example:
      "ISO 26262 ASIL levels drive diagnostics like lockstep, BIST, and ECC in automotive SoCs.",
  },
  ASIL: {
    def: "Automotive Safety Integrity Level — risk class from ISO 26262 based on severity, exposure, and controllability.",
    example:
      "Higher ASIL targets demand stronger fault detection and freedom-from-interference arguments.",
  },
  lockstep: {
    def: "Redundant execution where copies run the same code and outputs are compared continuously.",
    example: "A mismatch can reset, isolate, or switch to a safe state in safety MCUs.",
  },
  ECC: {
    def: "Error-correcting code protecting memories/links; SECDED is a common single-correct double-detect scheme.",
    example: "DRAM ECC uses syndromes to correct soft errors; scrubbing prevents accumulation.",
  },
  CRC: {
    def: "Cyclic redundancy check — polynomial checksum that detects many frame errors cheaply.",
    example: "Ethernet FCS is a CRC; it detects corruption but does not correct bits by itself.",
  },
  "fault simulation": {
    def: "Grading how many modeled faults a pattern set detects (e.g., stuck-at/transition).",
    example:
      "ATPG coverage numbers come from fault sim, not from functional test pass rates alone.",
  },
  BSPDN: {
    def: "Backside power delivery network — supplies power through the wafer back to free frontside routing.",
    example: "Power vias and wafer thinning are first-order manufacturing challenges.",
  },
  CoWoS: {
    def: "Chip-on-Wafer-on-Substrate — TSMC-style advanced packaging with silicon interposer for HBM/logic.",
    example: "Places HBM stacks beside compute chiplets at very high bandwidth density.",
  },
  EMIB: {
    def: "Embedded Multi-die Interconnect Bridge — fine-pitch organic-package bridge between chiplets.",
    example: "An alternative to full silicon interposers for high-density die-to-die links.",
  },
  nanosheet: {
    def: "GAA transistor with stacked horizontal channels fully wrapped by the gate.",
    example: "Improves short-channel control versus FinFET at advanced logic nodes.",
  },
  MRAM: {
    def: "Magnetoresistive RAM — nonvolatile memory using magnetic tunnel junctions.",
    example: "Candidates for embedded NVM with different endurance/retention than Flash.",
  },
  neuromorphic: {
    def: "Computing style inspired by biological neurons, often using spikes and sparse events.",
    example: "Can be energy-efficient on always-on sensory workloads versus dense MAC arrays.",
  },
  "mixed-signal": {
    def: "Integration of analog/RF blocks with digital logic on one SoC or package.",
    example: "Substrate and supply isolation protect ADCs/PLLs from digital di/dt noise.",
  },
  "hard-float": {
    def: "Hardware floating-point execution as opposed to software-emulated soft-float.",
    example: "ABI flags must match or binaries trap/ call libgcc soft routines.",
  },
  "multi-Vt": {
    def: "Using several threshold-voltage cell flavors in one library to trade speed vs leakage.",
    example: "HVT on non-critical paths, LVT only where STA demands it.",
  },
  "body bias": {
    def: "Biasing the body/well terminal to raise or lower effective threshold at runtime.",
    example: "Reverse bias cuts leakage; forward bias can speed paths with latch-up risk.",
  },
  subthreshold: {
    def: "Operating transistors below Vt for ultra-low energy at high delay/variability cost.",
    example: "Near-/sub-threshold IoT designs need large timing margins.",
  },
  FIR: {
    def: "Finite impulse response filter — feedforward-only digital filter that is inherently stable.",
    example: "Linear-phase FIRs are common in audio/comms equalization.",
  },
  IIR: {
    def: "Infinite impulse response filter — uses feedback poles for sharper responses at lower order.",
    example: "Requires stability checks and careful fixed-point pole placement.",
  },
  FFT: {
    def: "Fast Fourier transform — factored DFT using butterfly stages (e.g., radix-2).",
    example: "Twiddle multiplies and bit-reversal/in-order variants dominate hardware cost.",
  },
  NCO: {
    def: "Numerically controlled oscillator — phase accumulator plus LUT/DDS for tone synthesis.",
    example: "Phase truncation creates spurs that spur-reduction techniques target.",
  },
  "sigma-delta": {
    def: "Oversampled converter architecture that noise-shapes quantization error.",
    example: "High OSR plus digital decimation yields high effective resolution.",
  },
  CAN: {
    def: "Controller Area Network — multi-master differential automotive bus with ID arbitration.",
    example: "Dominant bits win arbitration; CRC/ACK protect frames at the data link layer.",
  },
  "Montgomery multiplication": {
    def: "Modular multiply technique that replaces division with shifts/adds in Montgomery domain.",
    example: "Used inside constant-time RSA/ECC engines to speed modexp.",
  },
  LTSSM: {
    def: "Link Training and Status State Machine — PCIe PHY/link bring-up and recovery controller.",
    example: "Walks Detect→Polling→Configuration→L0 and re-enters Recovery on errors.",
  },
  TLP: {
    def: "Transaction Layer Packet — PCIe packet carrying memory/IO/config/message requests and completions.",
    example: "Flow-control credits gate how many TLPs a device may inject.",
  },
  DLLP: {
    def: "Data Link Layer Packet — PCIe ACK/NAK and flow-control updates between TLP hops.",
    example: "Ensures reliable delivery before retransmit.",
  },
  "Brent-Kung": {
    def: "Parallel-prefix adder topology optimized for lower wiring/area than Kogge-Stone.",
    example: "Slightly deeper than KS but often cheaper to route.",
  },
  Avalon: {
    def: "Intel/Altera FPGA interconnect family (memory-mapped and streaming).",
    example: "Avalon-ST uses ready/valid-style handshakes for data streams.",
  },
  BMC: {
    def: "Bounded model checking — searches a finite unrolling for property violations.",
    example: "Great for finding bugs quickly; alone it cannot prove unbounded safety.",
  },
  "k-induction": {
    def: "Proof method that combines a base BMC check with an inductive step over k frames.",
    example: "Used to push safety proofs beyond a pure bounded search.",
  },
  IC3: {
    def: "Property-directed reachability (PDR) — builds inductive clauses blocking bad states.",
    example: "Often scales better than deep BMC on hardware safety properties.",
  },
  "sequential equivalence": {
    def: "Proving two sequential designs match despite retiming/state encoding differences.",
    example: "Needs state mapping and can emit counterexample traces when they diverge.",
  },
  "reset synchronizer": {
    def: "Multi-flop chain that safely brings an async reset into a clock domain on deassert.",
    example: "Avoids recovery/removal violations when reset releases near a clock edge.",
  },
  pyuvm: {
    def: "Python implementation of UVM-style components for cocotb-like HDL verification.",
    example: "Agents and scoreboards in Python drive a compiled DUT.",
  },
  PLIC: {
    def: "Platform-Level Interrupt Controller — RISC-V block that prioritizes external IRQs.",
    example: "Hart software claims and completes interrupts through memory-mapped registers.",
  },
  CLINT: {
    def: "Core-Local Interruptor — RISC-V timer and software-IPI facility using mtime/mtimecmp.",
    example: "Provides local timer interrupts distinct from PLIC external IRQs.",
  },
  DMA: {
    def: "Direct memory access — hardware engine that moves data without CPU byte copies.",
    example: "Often paired with an IOMMU so devices cannot freely read all of DRAM.",
  },
  "watchdog timer": {
    def: "Hardware timer that resets the system if software fails to service it in time.",
    example: "Windowed watchdogs detect both too-early and too-late kicks.",
  },
  "bimodal predictor": {
    def: "Branch predictor using a per-branch saturating counter table.",
    example: "Simple and small, but weak on strongly correlated branch patterns.",
  },
  "indirect branch": {
    def: "Branch whose target is computed (calls/switches), needing target prediction not just direction.",
    example: "iBTBs/target caches store multiple targets per site.",
  },
  "memory dependence prediction": {
    def: "Predicting whether a load may bypass earlier stores without aliasing.",
    example: "Store sets track which stores a load has conflicted with before.",
  },
  "instruction retire": {
    def: "In-order commit of finished ops from the ROB, updating architectural state.",
    example: "Preserves precise exceptions even when execute was out-of-order.",
  },
  "pipeline squash": {
    def: "Flush of younger speculative work after mispredict or violation, restoring maps/checkpoints.",
    example: "Frequent squashes waste fetch/issue bandwidth.",
  },
  "exclusive cache": {
    def: "Hierarchy where a line resides in at most one level, maximizing capacity.",
    example: "Avoids duplicates between L2 and L3 at the cost of more complex moves.",
  },
  "nested paging": {
    def: "Hardware two-dimensional page walks (guest + host) for virtualization.",
    example: "EPT/NPT replace much of the old shadow-page-table overhead.",
  },
  "VM exit": {
    def: "Trap from guest mode into the hypervisor to handle a sensitive event.",
    example: "MMIO, hypercalls, and some interrupts cause expensive exits.",
  },
  ccNUMA: {
    def: "Cache-coherent non-uniform memory access across multi-socket systems.",
    example: "Remote DRAM is coherent but slower; first-touch placement matters.",
  },
  HLS: {
    def: "High-level synthesis — compiling C/C++/OpenCL into scheduled RTL pipelines.",
    example: "II and latency pragmas steer throughput versus area.",
  },
  CGRA: {
    def: "Coarse-grained reconfigurable array — PE mesh for DFG mapping with word-level ops.",
    example: "Less bit-flexible than FPGAs, often more energy efficient on regular kernels.",
  },
  MLIR: {
    def: "Multi-Level Intermediate Representation — progressive IR stack used by CIRCT and compilers.",
    example: "Hardware dialects lower toward FIRRTL/Verilog through passes.",
  },
  Bluespec: {
    def: "Rule-based HDL where atomic guarded rules synthesize to concurrent hardware.",
    example: "The scheduler resolves rule conflicts into a valid fire order.",
  },
  SystemC: {
    def: "C++ class library for system-level modeling from TLM to cycle-accurate.",
    example: "Used for architecture exploration before RTL is frozen.",
  },
  SpinalHDL: {
    def: "Scala-based HDL generator that emits Verilog/VHDL from software metaprogramming.",
    example: "Similar generator spirit to Chisel/Amaranth with different host language.",
  },
  Karatsuba: {
    def: "Divide-and-conquer multiplication using three half-size products instead of four.",
    example: "Helps wide crypto multiplies; overhead can dominate at small widths.",
  },
  CTLE: {
    def: "Continuous-time linear equalizer — RX front-end that boosts high-frequency content lost in the channel.",
    example: "Often paired with DFE for residual post-cursor ISI.",
  },
  DFE: {
    def: "Decision-feedback equalizer — cancels post-cursor ISI using previously decided symbols.",
    example: "Error propagation is a risk if early decisions are wrong.",
  },
  FFE: {
    def: "Feed-forward equalizer — usually TX pre-emphasis/de-emphasis across cursor taps.",
    example: "Shapes the launched spectrum before the channel attenuates highs.",
  },
  PRBS: {
    def: "Pseudo-random binary sequence used as a stressing data pattern for link test.",
    example: "Long PRBS polynomials expose pattern-dependent jitter and EQ limits.",
  },
  BERT: {
    def: "Bit-error-rate tester — measures BER under controlled patterns and impairments.",
    example: "Used with PRBS to qualify SERDES channels to a target BER.",
  },
  jitter: {
    def: "Timing deviation of edges; split into random (RJ) and deterministic (DJ) components.",
    example:
      "CDR bandwidth determines how much low-frequency jitter is tracked vs left as residual.",
  },
  GPIO: {
    def: "General-purpose I/O pin with configurable direction, pulls, and drive modes.",
    example: "Open-drain pins need pull-ups; push-pull fights can overcurrent pads.",
  },
  I2S: {
    def: "Inter-IC Sound bus carrying clocked stereo PCM with BCLK/LRCLK/SDATA.",
    example: "Sample-rate mismatch without ASRC causes drops or pitch errors.",
  },
  "SAR ADC": {
    def: "Successive-approximation ADC that binary-searches the input with a DAC and comparator.",
    example: "Common in MCUs for moderate speed/resolution at low power.",
  },
  "high-NA EUV": {
    def: "Higher numerical-aperture EUV tools that further improve resolution at added process complexity.",
    example: "Used for the densest metal/via layers at advanced nodes.",
  },
  CFET: {
    def: "Complementary FET — stacked n/p devices for denser standard cells beyond planar nanosheets.",
    example: "Forksheet and CFET variants target continued PPAC scaling.",
  },
  DTCO: {
    def: "Design-technology co-optimization of cells, tracks, and process knobs together.",
    example: "Track height, contacted poly pitch, and Vt flavors are chosen jointly.",
  },
  STCO: {
    def: "System-technology co-optimization extending DTCO up into architecture and packaging.",
    example: "Chiplet splits and memory hierarchies are chosen with the process node in mind.",
  },
  "multi-patterning": {
    def: "Splitting one drawn layer across multiple exposures or spacer steps (LELE/SADP).",
    example: "Imposes coloring/overlay rules on dense routing.",
  },
  LPDDR5: {
    def: "Low-power DDR5 mobile DRAM with high data rates and deep power-down features.",
    example: "Common main memory next to phone and laptop SoCs.",
  },
  "compute-in-memory": {
    def: "Performing compute (often MAC) inside memory arrays to cut data movement energy.",
    example: "Analog CIM faces noise/precision limits versus digital systolic engines.",
  },
  "co-packaged optics": {
    def: "Integrating optical engines in the same package as a switch/compute ASIC.",
    example: "Shortens electrical SERDES reach and can cut system power.",
  },
  "5-stage pipeline": {
    def: "Classic IF/ID/EX/MEM/WB overlap of instruction execution.",
    example: "Data hazards use forwarding/stalls; control hazards cost bubbles without prediction.",
  },
  "data hazard": {
    def: "Dependence where a younger instruction needs a result not yet written back.",
    example: "Forwarding paths bypass ALU outputs to younger EX stages.",
  },
  "litmus test": {
    def: "Tiny concurrent program used to probe which outcomes a memory model allows.",
    example: "Store-buffering litmus distinguishes TSO from sequential consistency.",
  },
  "weak memory model": {
    def: "ISA/hardware rules allowing more load/store reordering than sequential consistency or TSO.",
    example: "ARM and RISC-V require explicit fences for many multi-thread publish patterns.",
  },
  "page table entry": {
    def: "Leaf mapping from VPN to PPN plus permission and status bits.",
    example: "R/W/X/U and accessed/dirty bits drive faults and TLB management.",
  },
  "Muller C-element": {
    def: "Async gate that switches only when all inputs agree, storing the last consensus.",
    example: "Used to join request/acknowledge wires in bundled-data handshakes.",
  },
  "out-of-order execution": {
    def: "Executing ready instructions past stalled ones while retiring in program order.",
    example: "Rename, issue queues, and a ROB implement ILP extraction with precise state.",
  },
  "micro-op": {
    def: "Simple internal operation produced when complex ISA instructions are cracked.",
    example: "Decode/rename width often limits how many µops enter the OOO engine per cycle.",
  },
  "Dragon protocol": {
    def: "Update-based cache coherence that refreshes sharers instead of invalidating them.",
    example: "Can reduce misses on producer-consumer sharing versus pure invalidate protocols.",
  },
  "hybrid bonding": {
    def: "Cu-Cu direct bond stacking with ultra-fine interconnect pitch versus microbumps.",
    example: "Raises 3D bandwidth density; yield and thermal design become first-order.",
  },
  "backside PDN": {
    def: "Power delivery network routed on the wafer backside to free frontside metal.",
    example: "Improves IR drop and signal routing at advanced nodes with thinning/alignment cost.",
  },
  SEU: {
    def: "Single-event upset — a particle-induced transient bit flip in storage or logic.",
    example: "ECC plus scrubbing limits silent data corruption from soft errors.",
  },
  "soft error": {
    def: "Non-destructive incorrect state caused by radiation or noise, not a permanent defect.",
    example: "SER budgets drive ECC on caches and register files in large chips.",
  },
  ESD: {
    def: "Electrostatic discharge protection at pads and supplies to survive handling shocks.",
    example: "Diodes/clamps steer surge current away from thin-oxide transistors.",
  },
  "latch-up": {
    def: "Parasitic SCR turn-on that crowbars supplies until power is removed.",
    example: "Guard rings and well/tap spacing rules reduce latch-up susceptibility.",
  },
  OpenROAD: {
    def: "Open-source RTL-to-GDS tool chain for automated digital implementation.",
    example: "Often paired with OpenLane and SKY130 for academic/ASIC exploration.",
  },
  PDR: {
    def: "Property-directed reachability (IC3) — incremental clause learning for safety proofs.",
    example: "Avoids deep BMC unrolling by refining frame invariants.",
  },
  retire: {
    def: "In-order commit stage that frees rename state and presents precise exceptions.",
    example: "Narrow retire can cap IPC even when issue width is high.",
  },
  MIPI: {
    def: "Mobile Industry Processor Interface family (CSI/DSI and related PHYs).",
    example: "Serial camera/display links replace wide parallel RGB on phones.",
  },
  "memory scrubbing": {
    def: "Periodic ECC correct-and-writeback to clear latent correctable errors.",
    example: "Used in servers to keep multi-bit risk low over long uptimes.",
  },
  "signal integrity": {
    def: "Analysis of noise, coupling, and waveform quality affecting timing/function.",
    example: "SI signoff complements STA with crosstalk and supply-noise effects.",
  },
  "one-hot encoding": {
    def: "State encoding with exactly one flip-flop set per legal state.",
    example: "Simple next-state logic; needs illegal-state recovery for SEU safety.",
  },
  "sequence detector": {
    def: "FSM that asserts when a bit/symbol pattern is recognized, with or without overlap.",
    example: "Partial-match states reuse progress when patterns can overlap.",
  },
  "FSM coverage": {
    def: "Verification metrics for visited states, taken transitions, and sequences.",
    example: "Transition coverage finds arcs never exercised by directed tests.",
  },
  "four-phase handshake": {
    def: "Req/ack protocol that returns both wires to idle between transfers.",
    example: "Common bundled-data async style with explicit validity windows.",
  },
  "dead state": {
    def: "State that can be entered but lacks a path back to useful operation.",
    example: "Spec holes and incomplete reset maps create absorbing lockups.",
  },
  "safe FSM": {
    def: "Encoding/recovery scheme that handles illegal states without silent hang.",
    example: "Force idle on multi-hot one-hot encodings after soft errors.",
  },
  LIN: {
    def: "Local Interconnect Network — low-cost single-wire master/slave body bus.",
    example: "The master schedule polls slaves; no multi-master arbitration like CAN.",
  },
  FlexRay: {
    def: "Time-triggered automotive bus with TDMA slots plus an optional dynamic segment.",
    example: "Used historically for deterministic chassis/x-by-wire traffic.",
  },
  I3C: {
    def: "MIPI Improved Inter Integrated Circuit — faster two-wire successor ideas to I²C.",
    example: "Adds in-band interrupts and dynamic addressing for sensor hubs.",
  },
  "RISC-V vector": {
    def: "RISC-V V extension with strip-mined vectors configured by vsetvl/LMUL/SEW.",
    example: "Same binary can adapt to different VLEN implementations at runtime.",
  },
  "CSMA/CR": {
    def: "Carrier sense multiple access with collision resolution via bit arbitration (CAN).",
    example: "Losing transmitters drop out while the winner continues uninterrupted.",
  },
  "Boolean algebra": {
    def: "Algebra of 0/1 with AND, OR, NOT obeying identity, complement, and distributive laws.",
    example: "Used to rewrite gate networks without changing the truth table.",
  },
  "De Morgan's laws": {
    def: "NOT(A AND B)=NOT A OR NOT B and the dual for OR.",
    example: "Bubble pushing converts AND/OR clouds into NAND/NOR realizations.",
  },
  "K-map": {
    def: "Karnaugh map — visual grouping of minterms for two-level minimization.",
    example: "Power-of-two groups that wrap edges drop the changing variables.",
  },
  "forbidden region": {
    def: "Input voltage band between VIL and VIH where the level is not reliably 0 or 1.",
    example: "Slow edges and undersized drivers linger in the forbidden band.",
  },
  "level restoration": {
    def: "Active gates with gain push degraded voltages back to the rails.",
    example: "A long passive RC chain does not restore; a buffer does.",
  },
  "static CMOS": {
    def: "Complementary pull-up/pull-down networks that draw near-zero static current when idle.",
    example: "pMOS network is the dual of the nMOS network for ratioless full-rail outputs.",
  },
  "dynamic logic": {
    def: "Precharge/evaluate logic that computes with a conditional discharge path.",
    example: "Domino logic adds an inverting static stage and careful foot/keeper devices.",
  },
  OASIS: {
    def: "Open Artwork System Interchange Standard — compact mask stream format.",
    example: "Often smaller than GDSII for the same tapeout layers.",
  },
  KLayout: {
    def: "Open-source layout viewer/editor with DRC scripting used in open PDK flows.",
    example: "Inspect SKY130 GDS and debug rule hits before commercial signoff.",
  },
  ngspice: {
    def: "Open SPICE simulator for device-level DC/transient analysis.",
    example: "Sweep a CMOS inverter to extract VTC and delay.",
  },
  "absorption law": {
    def: "Boolean identity A + AB = A (and dual) removing redundant terms.",
    example: "Simplifies SOP/POS covers before mapping to gates.",
  },
  "Boolean duality": {
    def: "Principle that swapping AND/OR and 0/1 yields another valid theorem.",
    example: "Memorize one form; the dual comes for free.",
  },
  POS: {
    def: "Product-of-sums two-level form, natural for NOR-NOR realizations.",
    example: "Group 0s on a K-map to build a POS cover.",
  },
  "ratioed logic": {
    def: "Logic style where levels depend on device strength ratios (e.g., pseudo-nMOS).",
    example: "Trades static power for fewer transistors versus complementary CMOS.",
  },
  "unit interval": {
    def: "One symbol period on a serial link; eye width is measured in UIs.",
    example: "Jitter and ISI shrink the open portion of the eye.",
  },
  LVCMOS: {
    def: "Low-voltage CMOS I/O standard family used widely on-chip and on boards.",
    example: "Mixing with TTL may need level shifters.",
  },
  regeneration: {
    def: "Restoring degraded voltages to rails via high gain around the switch point.",
    example: "A steep inverter VTC regenerates; a passive RC ladder does not.",
  },
  HBM3: {
    def: "High Bandwidth Memory gen-3 stacked DRAM on interposer/base die.",
    example: "Feeds GPUs/accelerators when LPDDR bandwidth is insufficient.",
  },
  RRAM: {
    def: "Resistive RAM storing data in switchable resistance states.",
    example: "Candidate for dense NVM and analog compute-in-memory.",
  },
  "setup fix": {
    def: "ECO/logic changes that speed a too-slow path so data meets the setup edge.",
    example: "Upsize, buffer, retime, or useful-skew the capture clock.",
  },
  "hold fix": {
    def: "Adding delay on a too-fast path so data remains stable for hold time.",
    example: "Delay cells are often inserted after CTS at hold-critical corners.",
  },
  CPPR: {
    def: "Common-path pessimism removal (also CRPR) crediting shared clock uncertainty.",
    example: "Prevents double-counting OCV on the common launch/capture trunk.",
  },
  "power switch": {
    def: "Header/footer FET network that connects/disconnects a power domain.",
    example: "Staged enable limits inrush when waking large islands.",
  },
  "always-on": {
    def: "Logic kept powered to control wakes, RTC, and isolation while cores sleep.",
    example: "AON area is minimized because it always leaks.",
  },
  "UPF isolation": {
    def: "Power-intent rules clamping signals at off-domain crossings.",
    example: "Clamp polarity must match safe receiver values in UPF strategy.",
  },
  "stuck-at fault": {
    def: "Fault model where a node is permanently SA0 or SA1.",
    example: "ATPG seeks patterns that detect, propagate, and observe each stuck-at.",
  },
  "transition fault": {
    def: "Slow-to-rise/fall model requiring two-vector at-speed tests.",
    example: "Catches timing defects that stuck-at patterns miss.",
  },
  "scan compression": {
    def: "On-chip decompress/compact logic reducing ATE channels and time.",
    example: "EDT-style compactors need X-masking for unknowns.",
  },
  IJTAG: {
    def: "IEEE 1687 network accessing on-chip instruments from the TAP.",
    example: "Sensors and MBIST engines hang off reconfigurable segments.",
  },
  controllability: {
    def: "How easily a node can be driven to 0/1 from controllable points.",
    example: "Scan sharply improves controllability of sequential state.",
  },
  observability: {
    def: "How easily a node’s value can be seen at an observation point.",
    example: "Scan-out and test points raise observability of buried logic.",
  },
  "bridging fault": {
    def: "Defect model for shorts between nets with wired or dominant behavior.",
    example: "May need IDDQ or at-speed patterns beyond stuck-at.",
  },
  "cell-aware ATPG": {
    def: "ATPG using intra-cell defect models from library characterization.",
    example: "Raises coverage of opens/shorts inside standard cells.",
  },
  "fault diagnosis": {
    def: "Mapping fail data to likely defect sites for FA and yield learning.",
    example: "Volume diagnosis guides process fixes during ramp.",
  },
  "March test": {
    def: "MBIST algorithm family walking memory with ordered read/write phases.",
    example: "March C- targets stuck and coupling faults in SRAMs.",
  },
  "XY routing": {
    def: "Dimension-order policy: finish X hops, then Y, on a mesh.",
    example: "Simple and deadlock-free but limited path diversity.",
  },
  crossbar: {
    def: "Nonblocking switch fabric connecting free inputs to free outputs.",
    example: "Area/energy grow quickly with port count N.",
  },
  iSLIP: {
    def: "Iterative round-robin matching algorithm for input-queued switches.",
    example: "Request-grant-accept rounds converge toward high throughput.",
  },
  torus: {
    def: "Mesh with wrap-around links reducing average hop count.",
    example: "Longer wrap wires complicate layout versus an open mesh.",
  },
  "NoC deadlock": {
    def: "Cyclic resource wait among packets/VCs that halts forward progress.",
    example: "Prevented by turn rules, acyclic orders, or escape VCs.",
  },
  "router pipeline": {
    def: "Staged NoC router datapath (e.g., RC/VA/SA/ST/LT) often with speculation.",
    example: "Speculative SA can cut cycles but needs kill/replay on miss.",
  },
  "Clos network": {
    def: "Multi-stage fabric of smaller crossbars, often rearrangeably nonblocking.",
    example: "Scales port count better than one giant crossbar.",
  },
  ITTAGE: {
    def: "Tagged geometric-history predictor for indirect branch targets.",
    example: "Improves vtable/switch target prediction beyond a cold BTB.",
  },
  "loop predictor": {
    def: "Counts loop iterations then predicts the exit edge.",
    example: "Works well on tight counted loops; weaker on variable bounds.",
  },
  "stream prefetcher": {
    def: "Detects sequential runs and fetches the next lines/pages.",
    example: "Boosts sequential bandwidth; can pollute on short streams.",
  },
  GHB: {
    def: "Global history buffer linking miss addresses for irregular prefetch patterns.",
    example: "Helps repetitive linked structures at the cost of table pressure.",
  },
  runahead: {
    def: "Speculative execution during a long stall to warm caches, then rollback.",
    example: "Turns a blocking miss into useful prefetch work.",
  },
  "free list": {
    def: "Pool of physical registers available for rename allocation.",
    example: "Empty free list stalls rename until retire frees entries.",
  },
  "wakeup/select": {
    def: "Broadcast of result tags then priority pick among ready ops.",
    example: "CAM match wakes dependents; select arbitrates issue ports.",
  },
  "bypass network": {
    def: "Forwarding paths that send results to dependents before writeback.",
    example: "Cuts RAW stalls; grows costly as issue width increases.",
  },
  MSHR: {
    def: "Miss status holding register tracking outstanding cache misses.",
    example: "Merges secondary hits to the same line to exploit MLP.",
  },
  "load/store queue": {
    def: "Age-ordered buffers for memory ops, forwarding, and checks.",
    example: "Detects premature loads that violate store order.",
  },
  SRRIP: {
    def: "Static re-reference interval prediction cache replacement.",
    example: "Resists scan pollution better than classic LRU stacks.",
  },
  minterm: {
    def: "Product term that is 1 for exactly one input combination.",
    example: "Canonical SOP is the OR of ON-set minterms.",
  },
  maxterm: {
    def: "Sum term that is 0 for exactly one input combination.",
    example: "Canonical POS is the AND of OFF-set maxterms.",
  },
  unate: {
    def: "Function monotone in a variable (appears only true or only complemented).",
    example: "Unate variables simplify some synthesis and test algorithms.",
  },
  "Rent's rule": {
    def: "Empirical T ≈ t G^p relating gates to terminals/wiring demand.",
    example: "High Rent exponent implies heavy interconnect pressure.",
  },
  "two-flop synchronizer": {
    def: "Pair of flops sampling an async signal to improve MTBF.",
    example: "Still nonzero failure rate; never a proof of absolute safety.",
  },
  "trap entry": {
    def: "Hardware sequence saving PC/cause and vectoring to a handler.",
    example: "mepc/mcause/mtvec implement the machine-mode path.",
  },
  satp: {
    def: "Supervisor address translation/protection CSR selecting MODE/ASID/PPN.",
    example: "Changing satp switches the active page-table root.",
  },
  "SFENCE.VMA": {
    def: "Fence invalidating TLB entries after page-table updates.",
    example: "Can scope by ASID and/or virtual address.",
  },
  "vectored interrupt": {
    def: "mtvec mode that jumps to base+4×cause for interrupts.",
    example: "Cuts dispatch latency versus one shared handler.",
  },
  WFI: {
    def: "Wait-for-interrupt — hart idle until an enabled IRQ is pending.",
    example: "Used in idle loops; still needs a re-check after wake.",
  },
  AIA: {
    def: "Advanced Interrupt Architecture with IMSIC message-signaled IRQs.",
    example: "Scales better than wired PLIC lines across many harts.",
  },
  mtimecmp: {
    def: "Per-hart CLINT compare register scheduling timer interrupts.",
    example: "OS sets next tick; mtime is typically shared.",
  },
  AXI4: {
    def: "Five-channel memory-mapped AMBA protocol with bursts and IDs.",
    example: "AR/R and AW/W/B decouple command, data, and response.",
  },
  burst: {
    def: "Multi-beat transfer amortizing one address across many data words.",
    example: "INCR/FIXED/WRAP types; masters respect 4KB boundaries.",
  },
  "outstanding transaction": {
    def: "In-flight request not yet completed; tracked by AXI ID.",
    example: "Enables MLP; responses may reorder across different IDs.",
  },
  "gray code pointer": {
    def: "Pointer encoding with one-bit transitions for safe multi-bit CDC.",
    example: "Avoids transient illegal full/empty when sampled asynchronously.",
  },
  "elastic pipeline": {
    def: "Registered valid/ready stages that push backpressure cleanly.",
    example: "Improves STA versus combo ready chains.",
  },
  "toggle coverage": {
    def: "Structural metric that signals toggled 0↔1 during simulation.",
    example: "High toggle ≠ correct checking without assertions.",
  },
  "cross coverage": {
    def: "Joint bins across multiple coverpoints.",
    example: "Needs illegal/ignore bins to control combinatorial explosion.",
  },
  "combinational equivalence": {
    def: "Proof two netlists implement the same Boolean function.",
    example: "Used after synthesis or ECO against a golden model.",
  },
  RDC: {
    def: "Reset domain crossing analysis for async reset hazards.",
    example: "Complements CDC checks when resets release across clocks.",
  },
  "CDC lint": {
    def: "Structural scan for unsafe clock-domain crossings.",
    example: "Flags multi-bit buses without gray/handshake synchronizers.",
  },
  "RTL lint": {
    def: "Static style/semantic checks before heavy simulation.",
    example: "Catches width bugs, inferred latches, and fragile FSMs.",
  },
  "SVA assume": {
    def: "Property that constrains the formal/sim environment, not the DUT check.",
    example: "Keeps proofs inside legal input spaces.",
  },
  vacuity: {
    def: "Assertion passes only because its enabling condition never occurs.",
    example: "Cover/antecedent analysis exposes vacuous passes.",
  },
  "functionally complete": {
    def: "A gate set that can express any Boolean function.",
    example: "NAND alone is complete; XOR alone is not.",
  },
  "prime implicant": {
    def: "Product term that cannot drop a literal and remain an implicant.",
    example: "Essential primes must appear in every minimal SOP.",
  },
  "don't-care": {
    def: "Input combination whose output may be chosen 0 or 1 to aid minimization.",
    example: "K-map X cells enlarge legal groups when safe.",
  },
  "switching threshold": {
    def: "Inverter Vm where Vin equals Vout on the VTC.",
    example: "Skewed p/n strengths shift Vm and noise margins.",
  },
  keeper: {
    def: "Weak feedback device holding a dynamic node against leakage.",
    example: "Must lose the fight cleanly during evaluate.",
  },
  "power state table": {
    def: "UPF table of legal combinations of domain power states.",
    example: "Forbids illegal ON/OFF mixes during power-aware simulation.",
  },
  "secondary power": {
    def: "Always-on rail feeding retention/AON cells while primary VDD is gated.",
    example: "Retention flops keep state across power-gating.",
  },
  "half-cycle path": {
    def: "Timing path launched and captured on opposite edges of the same clock.",
    example: "Gets roughly half the period; sensitive to duty cycle.",
  },
  "clock-gating check": {
    def: "STA checks that ICG enables meet setup/hold around the clock pulse.",
    example: "Unstable enables glitch the gated clock.",
  },
  "corruption semantics": {
    def: "Power-aware sim marking off-domain outputs unknown unless clamped.",
    example: "Exposes missing isolation in UPF early.",
  },
  PLL: {
    def: "Phase-locked loop aligning an oscillator to a reference.",
    example: "Multiplies/cleans clocks for SerDes and SoC domains.",
  },
  "insertion loss": {
    def: "S21 attenuation of a channel versus frequency.",
    example: "Drives EQ choice and maximum reach at a given baud.",
  },
  "controlled impedance": {
    def: "Trace design targeting a characteristic Z0 to limit reflections.",
    example: "50Ω single-ended / 100Ω differential are common targets.",
  },
  "µop cache": {
    def: "Cache of decoded micro-ops that can skip legacy decode.",
    example: "Boosts frontend bandwidth on hot loops.",
  },
  "test point": {
    def: "DFT control/observe insert to raise ATPG coverage.",
    example: "Adds area/timing cost if overused.",
  },
  "path-delay fault": {
    def: "Fault model requiring a named path to meet a delay under two vectors.",
    example: "Stricter than transition faults; robust tests are hard.",
  },
  Foveros: {
    def: "Intel 3D face-to-face stacking technology using TSVs/micro-bumps.",
    example: "Stacks logic tiers for bandwidth and footprint.",
  },
  VOQ: {
    def: "Virtual output queueing — per-destination queues at a switch input.",
    example: "Reduces head-of-line blocking.",
  },
  DRRIP: {
    def: "Dynamic re-reference interval prediction cache replacement.",
    example: "Set-duels SRRIP insert policies for scan vs thrash.",
  },
  Hawkeye: {
    def: "Cache replacement that learns from Belady-like OPT on samples.",
    example: "Beats LRU on many mixed workloads.",
  },
  VCD: {
    def: "Value Change Dump waveform activity format.",
    example: "Simple but can be huge; FST/FSDB compress better.",
  },
  SAIF: {
    def: "Switching Activity Interchange Format for toggle/power estimates.",
    example: "Smaller than full VCD for average power.",
  },
  "Magic VLSI": {
    def: "Open-source layout editor with DRC and extraction.",
    example: "Common in sky130 educational flows beside KLayout.",
  },
  Netgen: {
    def: "Open-source layout-vs-schematic (LVS) netlist comparator.",
    example: "Catches missing devices and connectivity mismatches.",
  },
  GF180: {
    def: "GlobalFoundries 180nm open MCU/mixed-signal PDK.",
    example: "Companion open node alongside sky130-class flows.",
  },
  CCIX: {
    def: "Cache Coherent Interconnect for Accelerators over PCIe-like links.",
    example: "Predecessor mindshare later taken by CXL in many roadmaps.",
  },
  NPU: {
    def: "Neural-network processing unit specialized for tensor/matrix dataflow.",
    example: "Often paired with host offload and local SRAM reuse.",
  },
  MESIF: {
    def: "MESI plus Forward — one sharer can supply a line on snoop.",
    example: "Cuts memory hops on clean shared data.",
  },
  "CXL.mem": {
    def: "CXL protocol mode mapping device memory into the host cache/memory space.",
    example: "Expands capacity with NUMA-like latency tradeoffs.",
  },
  TRR: {
    def: "Target Row Refresh — Rowhammer mitigation refreshing neighbors of hot rows.",
    example: "Helps but sophisticated patterns can still stress DRAM.",
  },
  tRFC: {
    def: "Refresh cycle time — DRAM timing while a refresh completes.",
    example: "Refresh steals bank availability from demand traffic.",
  },
  "bank group": {
    def: "DDR grouping that enables more parallel ACT/PRE with spacing rules.",
    example: "Schedulers exploit groups for bandwidth.",
  },
  "patrol scrub": {
    def: "Background ECC read/correct pass over memory.",
    example: "Finds latent soft errors before they accumulate.",
  },
  "Icarus Verilog": {
    def: "Open event-driven Verilog simulator (iverilog).",
    example: "Common in coursework with VCD dumps.",
  },
  GHDL: {
    def: "Open-source VHDL simulator (often paired with GTKWave).",
    example: "Academic VHDL flows; NVC is a related modern option.",
  },
  "IHP PDK": {
    def: "Open IHP SG13-class BiCMOS/RF process design kit.",
    example: "Adds RF/BiCMOS options beyond pure digital CMOS PDKs.",
  },
  Xschem: {
    def: "Open schematic capture tool often used with ngspice.",
    example: "Analog/mixed-signal labs beside digital PnR.",
  },
  "AXI4-Lite": {
    def: "Simplified AXI for register-style MMIO without bursts/IDs.",
    example: "Common for CSR blocks; bulk DMA still wants full AXI.",
  },
  "AMBA CHI": {
    def: "Coherent Hub Interface for scalable coherent SoC fabrics.",
    example: "Home nodes track ownership beyond simple snoops.",
  },
  backpressure: {
    def: "Flow control that stalls a source when the sink cannot accept data.",
    example: "Ready/valid or credits prevent overruns.",
  },
  QSPI: {
    def: "Quad SPI — four data lines for higher flash bandwidth.",
    example: "Often used for execute-in-place boot flashes.",
  },
  "CAN FD": {
    def: "Controller Area Network with flexible data-rate after arbitration.",
    example: "Higher payload/bitrate for modern vehicles.",
  },
  TSN: {
    def: "Time-Sensitive Networking — scheduled Ethernet traffic classes.",
    example: "Targets bounded latency/jitter with time sync.",
  },
  PTP: {
    def: "Precision Time Protocol (IEEE 1588) for network clock sync.",
    example: "Hardware timestamping beats pure software stamps.",
  },
  MDIO: {
    def: "Management Data Input/Output bus for Ethernet PHY registers.",
    example: "Configures link speed/duplex beside the MAC data path.",
  },
  RGMII: {
    def: "Reduced Gigabit Media Independent Interface (MAC–PHY).",
    example: "DDR data cuts pins vs GMII; board skew matters.",
  },
  SWD: {
    def: "Serial Wire Debug — two-pin debug alternative to JTAG.",
    example: "Common on Cortex-M; boundary scan still needs JTAG-like pins.",
  },
  OCC: {
    def: "On-chip clock controller for scan shift vs at-speed capture.",
    example: "Lets transition tests use PLL clocks safely.",
  },
  "IEEE 1687": {
    def: "IJTAG — networked access to embedded instruments.",
    example: "Retargetable tests beyond plain boundary scan.",
  },
  "IEEE 1500": {
    def: "Standard core test wrapper for SoC blocks.",
    example: "Gives each core a consistent WSP/WPP-style access.",
  },
  "header switch": {
    def: "Sleep transistor in VDD (header) or VSS (footer) path for power gating.",
    example: "Sized for leakage vs IR drop and inrush at wake.",
  },
  Razor: {
    def: "Timing-error detection with shadow flops for speculative voltage/frequency.",
    example: "Detect late arrivals; recover and optionally adapt DVFS.",
  },
  AVFS: {
    def: "Adaptive voltage/frequency scaling driven by monitors, not only static tables.",
    example: "Responds to temp, aging, and critical-path sensors.",
  },
  "device aging": {
    def: "Long-term shifts such as NBTI/HCI that move timing/power over life.",
    example: "Mission profile feeds reliability margins.",
  },
  SLM: {
    def: "Silicon lifecycle management — in-field health monitoring after tapeout.",
    example: "Combines sensors, MBIST/IJTAG data, and analytics.",
  },
  CPF: {
    def: "Common Power Format — older power-intent language largely superseded by UPF/1801.",
    example: "Modern flows standardize on IEEE 1801 UPF.",
  },
  RMO: {
    def: "Relaxed Memory Order — aggressive load/store reordering within rules.",
    example: "Software inserts fences/atomics for publish/subscribe patterns.",
  },
  MOB: {
    def: "Memory Order Buffer / load-store queue tracking in-flight memory ops.",
    example: "Forwards stores to loads and detects order violations.",
  },
  "LR/SC": {
    def: "Load-reserved/store-conditional atomics used in RISC-V/ARM-style code.",
    example: "Implements lock-free updates; can spuriously fail.",
  },
  DSB: {
    def: "Decoded Stream Buffer / uop-cache delivery path for hot code.",
    example: "Skips legacy decode when uops hit in the DSB.",
  },
  "microcode assist": {
    def: "Sequencer expansion of complex ops into multi-uop flows.",
    example: "Rare/complex ISA corners cost more than simple ops.",
  },
  SSB: {
    def: "Speculative Store Bypass — speculative loads bypassing older stores.",
    example: "Can create covert channels; mitigations may disable bypass.",
  },
  Meltdown: {
    def: "Speculative permission bypass that leaves cache side effects before squash.",
    example: "Mitigated by isolation techniques such as KPTI-class approaches.",
  },
  CET: {
    def: "Control-flow Enforcement Technology — IBT and/or shadow stacks in hardware.",
    example: "Hardens ROP/JOP-style control-flow attacks when enabled.",
  },
  "end-to-end credit": {
    def: "Flow-control credits tracking downstream buffer space across a hop/VC.",
    example: "Return latency bounds effective throughput.",
  },
  scratchpad: {
    def: "Software-managed local memory without automatic cache tags.",
    example: "Predictable latency; programmer places data explicitly.",
  },
  "recovery time": {
    def: "Min time async reset must be stable before the clock edge after release.",
    example: "Analogous to setup for reset pins.",
  },
  "removal time": {
    def: "Min time async reset must remain asserted after a clock edge.",
    example: "Analogous to hold for reset pins.",
  },
  "min pulse width": {
    def: "Shortest legal high or low phase of a clock at a flop.",
    example: "Duty/jitter/skew can erode pulses.",
  },
  "spread-spectrum clocking": {
    def: "Frequency modulation that spreads EMI peaks.",
    example: "Adds effective jitter that timing must absorb.",
  },
  Sv39: {
    def: "RISC-V three-level virtual memory scheme with 39-bit VAs.",
    example: "Common Linux Sv39 page tables with ASIDs.",
  },
  "Zba/Zbb": {
    def: "RISC-V bitmanip subsets for address math and bit operations.",
    example: "shNadd-style ops shrink hot addressing sequences.",
  },
  OpenSBI: {
    def: "Open supervisor binary interface firmware in M-mode.",
    example: "Services ecalls from S-mode kernels.",
  },
  DMI: {
    def: "Debug Module Interface in the RISC-V debug architecture.",
    example: "External probes halt harts and access CSRs.",
  },
  "device tree": {
    def: "Hardware description passed to the OS at boot (DTB).",
    example: "Describes MMIO, IRQs, and clocks without hard-coding.",
  },
  "two-stage translation": {
    def: "Guest VA→IPA then IPA→PA under a hypervisor.",
    example: "G-stage + VS-stage walks cost extra TLB pressure.",
  },
  CoreSight: {
    def: "ARM-class embedded trace/debug fabric (conceptually similar SoC trace).",
    example: "Funnels PC/data trace for bring-up.",
  },
  "LUT packing": {
    def: "Mapping multiple small functions into one FPGA LUT/fracturable LUT.",
    example: "Raises utilization; bad packing can lengthen routes.",
  },
  "BRAM inference": {
    def: "Synthesis mapping of memories onto FPGA block RAM tiles.",
    example: "Async-read coding styles often force distributed RAM.",
  },
  "DSP slice": {
    def: "Hard multiplier/accumulator block in FPGAs.",
    example: "Pipelined MACs beat soft-logic arithmetic.",
  },
  "partial reconfiguration": {
    def: "Rewriting an FPGA region while a static shell keeps running.",
    example: "Needs isolation and clean handoff of the PR boundary.",
  },
  "routing congestion": {
    def: "Local shortage of tracks forcing detours and delay.",
    example: "Shows up as overflow maps and setup regressions.",
  },
  "dummy fill": {
    def: "Non-functional metal/poly inserted for density/CMP.",
    example: "Adds capacitance; driven by foundry density rules.",
  },
  eFuse: {
    def: "One-time programmable fuse bits for keys/trim/config.",
    example: "Irreversible; used in secure provisioning.",
  },
  "secure boot": {
    def: "Chain of trust verifying signed images from immutable ROM outward.",
    example: "First stage must be immutable and minimal.",
  },
  "fault injection": {
    def: "Glitching clock/voltage/EM to induce faulty secure behavior.",
    example: "Redundant checks and sensors harden against skips.",
  },
  "CLFLUSH/CLWB": {
    def: "Instructions that write back (and optionally invalidate) a cache line.",
    example: "Used for persistence and some I/O coherency protocols.",
  },
  "non-temporal store": {
    def: "Store that minimizes cache allocation/pollution for streaming data.",
    example: "Huge copies keep working sets warmer in cache.",
  },
  "snoop filter": {
    def: "Structure that suppresses coherence snoops a cache cannot need.",
    example: "Scales meshes better than pure broadcast.",
  },
  "CXL.cache": {
    def: "CXL protocol mode allowing a device to cache host memory.",
    example: "Distinct from .mem capacity expansion.",
  },
  "write-combining": {
    def: "Buffering that merges stores to improve device-memory throughput.",
    example: "Weaker visibility than write-back cacheable DRAM.",
  },
  "home agent": {
    def: "Coherence endpoint that completes transactions for an address home/slice.",
    example: "Directory-like ownership tracking in meshes.",
  },
  TrustZone: {
    def: "ARM-class secure/non-secure world split for memory and devices.",
    example: "Monitor software switches worlds carefully.",
  },
  "SEV/TDX": {
    def: "Confidential VM tech with memory encryption/attestation vs host.",
    example: "Shifts trust away from the hypervisor.",
  },
  SPDM: {
    def: "Security Protocol and Data Model for device auth on links.",
    example: "Pairs with link encryption ideas like IDE.",
  },
  "6T SRAM": {
    def: "Six-transistor SRAM cell with cross-coupled inverters and access FETs.",
    example: "Read stability fights write ability via device sizing.",
  },
  SNM: {
    def: "Static noise margin — noise a cell can take before flipping.",
    example: "Read butterflies shrink when access devices are strong.",
  },
  "8T SRAM": {
    def: "SRAM cell with a decoupled read port for better read stability.",
    example: "Common in low-voltage RF/cache designs at area cost.",
  },
  CAM: {
    def: "Content-addressable memory matching keys in parallel.",
    example: "TLBs and some network tables use CAM/TCAM.",
  },
  "charge sharing": {
    def: "Charge redistribution that droops dynamic nodes via intermediate caps.",
    example: "Mitigated by keepers and careful topology.",
  },
  "pulse synchronizer": {
    def: "CDC circuit that preserves or expands narrow events across clocks.",
    example: "Toggle sync avoids lost one-cycle pulses.",
  },
  "Tomasulo tag": {
    def: "Operand readiness token broadcast on result completion.",
    example: "Stations match tags instead of arch register names.",
  },
  PRF: {
    def: "Physical register file backing renamed architectural registers.",
    example: "Free list recycles entries at retire after squash-safe reclaim.",
  },
  "issue queue": {
    def: "Structure holding ops until wakeup/select issues them to EUs.",
    example: "Full IQ back-pressures rename/dispatch.",
  },
  interlock: {
    def: "Hardware stall inserted when a hazard cannot be forwarded away.",
    example: "Classic load-use bubbles in 5-stage pipes.",
  },
  "pipeline flush": {
    def: "Squash of younger ops on mispredict/trap with state rollback.",
    example: "Precise exceptions retire older ops first.",
  },
  NMI: {
    def: "Non-maskable interrupt for critical faults.",
    example: "Bypasses ordinary enable masks; handlers must be robust.",
  },
  AMO: {
    def: "Atomic memory operation performing RMW in the memory system.",
    example: "Needs coherent path visibility to all agents.",
  },
  "H-tree": {
    def: "Balanced clock tree topology equalizing insertion delay.",
    example: "Mirrors branches to cut systematic skew.",
  },
  DLL: {
    def: "Delay-locked loop aligning edges without frequency multiplication.",
    example: "Common for deskew and DRAM-style delay control.",
  },
  "frac-N PLL": {
    def: "PLL using fractional division for fine frequency steps.",
    example: "Adds spur/jitter tradeoffs versus integer-N.",
  },
  set_case_analysis: {
    def: "SDC constant/mode setting that prunes impossible STA paths.",
    example: "Useful for scan enable; dangerous if overused functionally.",
  },
  LVF: {
    def: "Liberty Variation Format for slew/load-dependent timing sigma.",
    example: "Feeds POCV-class statistical STA.",
  },
  "glitch consumption": {
    def: "Receiver filtering of narrow noise pulses below upset width.",
    example: "Peak height alone does not decide functional SI fails.",
  },
  "inrush current": {
    def: "Current spike when charging a newly powered domain.",
    example: "Needs soft-start sequencing through header switches.",
  },
  POR: {
    def: "Power-on reset holding logic until supplies are valid.",
    example: "Prevents running from unknown rails at boot.",
  },
  BOD: {
    def: "Brown-out detector tripping on sagging supply voltage.",
    example: "Forces reset/safe state in the field.",
  },
  "jitter budget": {
    def: "Allocation of period/phase jitter across PLL, supply, and SI.",
    example: "Period jitter primarily taxes setup margin.",
  },
  "clock mesh": {
    def: "Grid-like clock network that averages local skew.",
    example: "Burns power/metal versus a pure tree.",
  },
  scrambler: {
    def: "Whitener that ensures transition density for CDR lock.",
    example: "Self-synchronous forms can multiply bit errors.",
  },
  "Go-Back-N": {
    def: "ARQ that rewinds the send window after a NAK.",
    example: "Simpler than selective repeat; wastes bandwidth on long RTT.",
  },
  "WRR/DRR": {
    def: "Weighted/deficit round-robin schedulers for class fairness.",
    example: "Avoids pure priority starvation of low classes.",
  },
  "TC/VC": {
    def: "Traffic class to virtual channel mapping for ordered flows.",
    example: "Too few VCs revive head-of-line blocking.",
  },
  "clock compensation": {
    def: "Elastic-buffer insert/delete of skip ordered sets for ppm drift.",
    example: "Prevents underrun/overrun between slightly different clocks.",
  },
  "hot reset": {
    def: "In-band directed reset that retrains a link without full power loss.",
    example: "Software often sees devices re-enumerate partially.",
  },
  ATS: {
    def: "Address Translation Services caching IOMMU maps at the device.",
    example: "PRI handles page faults; IOMMU stays authoritative.",
  },
  PASID: {
    def: "Process Address Space ID tagging multi-context DMA.",
    example: "Enables shared virtual memory behind one device BDF.",
  },
  "flit CRC": {
    def: "Per-flit integrity check enabling hop or e2e retry.",
    example: "Retry buffers add latency on store-and-forward links.",
  },
  "load replay": {
    def: "Re-execution of a load after a failed forward or order check.",
    example: "Often triggered by size/alignment mismatches.",
  },
  "move elimination": {
    def: "Rename-time removal of register moves without an EU.",
    example: "Saves issue bandwidth on copy chains.",
  },
  "zero idiom": {
    def: "Instruction pattern recognized as writing zero without dependence.",
    example: "xor reg,reg is a classic x86 case.",
  },
  LSD: {
    def: "Loop stream detector streaming tiny decoded loops.",
    example: "Cuts frontend fetch power/bandwidth.",
  },
  "memory disambiguation": {
    def: "Allowing loads past unknown stores when predicted independent.",
    example: "Checked when store addresses resolve.",
  },
  "branch confidence": {
    def: "Estimate of prediction certainty used to throttle speculation.",
    example: "Low confidence may take safer slower paths.",
  },
  pLRU: {
    def: "Pseudo-LRU replacement approximating LRU with fewer bits.",
    example: "Tree-PLRU is common in highly associative caches.",
  },
  "skewed-associative": {
    def: "Cache using different indexes/hashes per way.",
    example: "Reduces systematic conflict misses versus one hash.",
  },
  "non-inclusive cache": {
    def: "Outer cache not required to contain all inner-cache lines.",
    example: "Raises effective capacity; complicates snoop filtering.",
  },
  "sectored cache": {
    def: "One tag shared by multiple independently valid sectors.",
    example: "Saves tag area; partial use can waste bandwidth.",
  },
  "FR-FCFS": {
    def: "DRAM schedule preferring ready row hits over older conflicts.",
    example: "High throughput; can starve low-locality threads.",
  },
  "PAR-BS": {
    def: "Batch scheduling that bounds unfairness while keeping row hits.",
    example: "Forms batches so requests make forward progress.",
  },
  "critical-word first": {
    def: "Return the demanded beat of a line fill before the rest.",
    example: "Cuts load-to-use latency on misses.",
  },
  "first-touch NUMA": {
    def: "Place a page on the node that first faults/writes it.",
    example: "Init-on-one-thread can accidentally remote all data.",
  },
  "write drain": {
    def: "Burst drain of DRAM write queue to unclog reads.",
    example: "Balances read latency against write bursts.",
  },
  RRIP: {
    def: "Re-reference interval prediction cache replacement family.",
    example: "Insert-as-distant resists scan pollution better than LRU.",
  },
  "Booth encoding": {
    def: "Multiplier recoding that reduces partial-product rows.",
    example: "Radix-4 Booth is common in modern multipliers.",
  },
  "SRT division": {
    def: "Digit-recurrence division with redundant remainders.",
    example: "Higher radix needs wider quotient-digit tables.",
  },
  bfloat16: {
    def: "16-bit float keeping fp32 exponent range with fewer fraction bits.",
    example: "Popular in ML training/inference datapaths.",
  },
  "Q-format": {
    def: "Fixed-point format with implicit fractional scaling.",
    example: "Qm.n needs aligned binary points before add.",
  },
  NaN: {
    def: "Not-a-Number floating value; quiet vs signaling variants.",
    example: "Propagation rules affect reproducible numerics.",
  },
  "Petrick's method": {
    def: "Boolean enumeration of prime-implicant covers after essentials.",
    example: "Finds a minimum cover when K-maps do not scale.",
  },
  "dynamic hazard": {
    def: "Multiple output transitions for one input change.",
    example: "Needs multi-level path analysis beyond static covers.",
  },
  "contamination delay": {
    def: "Minimum delay until an output may begin to change.",
    example: "Pairs with hold checks as t_cd / t_hold.",
  },
  "inertial delay": {
    def: "Delay model that rejects pulses narrower than the delay.",
    example: "Filters sim glitches; differs from pure transport shift.",
  },
  "transport delay": {
    def: "Delay model that time-shifts the entire waveform.",
    example: "Preserves narrow pulses that inertial would drop.",
  },
  "four-value logic": {
    def: "0/1/X/Z abstraction for digital simulation.",
    example: "X is unknown; Z is undriven high-impedance.",
  },
  "drive strength": {
    def: "Strong/weak/Z resolution model for multi-driver nets.",
    example: "Strong 0 beats a weak pull-up in sim.",
  },
  "wired-OR": {
    def: "Shared net combining open-drain/open-collector drivers.",
    example: "Needs a pull-up; push-pull attachment contends.",
  },
  "delta cycle": {
    def: "Zero-time iteration ordering events inside one timestamp.",
    example: "Exposes NBA/zero-delay races in HDL sim.",
  },
  "pass transistor": {
    def: "Single FET passing a level with threshold drop on one polarity.",
    example: "nMOS passes strong 0, degraded 1.",
  },
  "sense amplifier": {
    def: "Amp that resolves small bitline differentials on read.",
    example: "Enables low-swing bitlines in SRAM.",
  },
  MTCMOS: {
    def: "Multi-threshold CMOS using sleep FETs to gate power.",
    example: "High-Vt headers with fast low-Vt logic.",
  },
  "SV interface": {
    def: "SystemVerilog bundle of signals with modport views.",
    example: "Cleans DUT/TB connectivity versus long port lists.",
  },
  "clocking block": {
    def: "TB construct sampling/driving at defined clock skews.",
    example: "Removes same-time races with the DUT.",
  },
  "assume-guarantee": {
    def: "Formal style: assumes bound env, asserts check DUT.",
    example: "Over-assume hides bugs; under-assume false fails.",
  },
  BIRA: {
    def: "Built-in redundancy analysis mapping faults to spare rows/cols.",
    example: "Pairs with MBIST for repairable memories.",
  },
  "power intent": {
    def: "UPF/CPF side-file describing domains, isolation, retention.",
    example: "Kept consistent with RTL and implementation.",
  },
  CRPR: {
    def: "Common path pessimism removal in STA clock paths.",
    example: "Credits shared launch/capture uncertainty carefully.",
  },
  "UVM agent": {
    def: "Sequencer + driver + monitor bundle for an interface.",
    example: "Standard reuse unit in UVM testbenches.",
  },
  "sequence item": {
    def: "Randomizable transaction object driven by a sequence.",
    example: "Copied/compared in scoreboards.",
  },
  "UVM factory": {
    def: "Create/override mechanism for swapping TB components.",
    example: "Test-level overrides without editing parents.",
  },
  config_db: {
    def: "Hierarchical set/get for VIFs and configuration knobs.",
    example: "set before get across build phases.",
  },
  RV32I: {
    def: "RISC-V 32-bit base integer ISA with 32 GPRs and x0=0.",
    example: "Only loads/stores touch memory in the base.",
  },
  mtvec: {
    def: "Machine trap-vector base CSR for exceptions/interrupts.",
    example: "Works with mcause and mepc on traps.",
  },
  placement: {
    def: "Assigning cell locations under WL/timing/congestion.",
    example: "Legalization snaps to sites after global place.",
  },
  "density fill": {
    def: "Dummy shapes meeting foundry CMP density rules.",
    example: "Can add unwanted parasitic near critical nets.",
  },
  SSN: {
    def: "Simultaneous switching noise / ground bounce from IO di/dt.",
    example: "Package inductance and weak return paths worsen it.",
  },
  "restorative logic": {
    def: "Stages with gain that regenerate levels toward rails.",
    example: "Resistive dividers lack regeneration.",
  },
  "valid voltage band": {
    def: "Recognized high/low regions in the digital abstraction.",
    example: "Invalid band links to metastability risk.",
  },
  "Gray pointer CDC": {
    def: "Gray-coded multi-bit pointers for async FIFO CDC.",
    example: "Single-bit change eases synchronizer safety.",
  },
  CLB: {
    def: "FPGA configurable logic block: LUTs, carry, and FFs.",
    example: "Packing balances LUT vs FF pressure.",
  },
  bitstream: {
    def: "FPGA configuration image programming fabric at boot.",
    example: "SRAM FPGAs lose it on power-down.",
  },
  "timing slack": {
    def: "Margin between required and arrival times in STA.",
    example: "Negative slack means a failing path.",
  },
  "setup closure": {
    def: "Edits/constraints that make setup slack non-negative.",
    example: "Rewrite, upsize, skew, or multicycle with care.",
  },
  "hold closure": {
    def: "Edits that satisfy min-delay hold requirements.",
    example: "Buffers help; overfix can break setup.",
  },
  XDC: {
    def: "Xilinx-style timing constraint file (SDC family).",
    example: "create_clock and exceptions steer STA.",
  },
  ILA: {
    def: "On-chip logic analyzer capturing probes post-place.",
    example: "Trigger quality beats dumping all nets.",
  },
  "timing window": {
    def: "Early/late path bounds under variation for setup/hold.",
    example: "IO windows need board flight times.",
  },
  "IO bank": {
    def: "FPGA pin group sharing VCCO and compatible standards.",
    example: "Mixed voltages in one bank are illegal.",
  },
  "read-during-write": {
    def: "BRAM behavior when the same address is read and written.",
    example: "Must be specified for true dual-port modes.",
  },
  "np-domino": {
    def: "Alternating N/P dynamic stages (zipper) without extra invs.",
    example: "Noisier than static CMOS; footed vs footless tradeoffs.",
  },
  "release consistency": {
    def: "Release publishes; acquire observes prior writes.",
    example: "Pairs with fences/atomics in weak models.",
  },
  "K-map don't-care": {
    def: "X cells usable to enlarge power-of-two groups.",
    example: "Do not force X into the onset blindly.",
  },
  "unity-gain point": {
    def: "VTC point where |dVout/dVin|=1 defining VIL/VIH.",
    example: "Sets static noise-margin corners.",
  },
  fanout: {
    def: "Number of loads a gate drives; raises delay.",
    example: "Buffer chains restore edges on huge nets.",
  },
  "register rename": {
    def: "Map arch regs to physical regs to remove WAR/WAW.",
    example: "Mispredicts restore the rename map.",
  },
  "ROB commit": {
    def: "In-order retirement of OOO results to architected state.",
    example: "Enables precise exceptions at the head.",
  },
  "ILP wall": {
    def: "Limits on instruction-level parallelism from true deps/control/mem.",
    example: "Rename cannot remove true RAW.",
  },
  "VLIW bundle": {
    def: "Compiler-packed long instruction with independent ops.",
    example: "Simpler HW; NOPs on unpredictable stalls.",
  },
  "SIMD lane": {
    def: "Parallel datapath element operating on packed elements.",
    example: "Exploits DLP; may need gather/predication.",
  },
  "nonblocking assignment": {
    def: "Verilog NBA (<=) updates after the active region.",
    example: "Standard for edge-triggered flop coding.",
  },
  "generate block": {
    def: "Elaboration-time hardware replication/parameterization.",
    example: "Not a runtime simulation loop.",
  },
  "ASM chart": {
    def: "Algorithmic state machine chart linking control and datapath.",
    example: "State boxes, decisions, conditional outputs.",
  },
  "datapath-controller": {
    def: "Split between operative units and sequenced control enables.",
    example: "Freeze ready/valid contracts early.",
  },
  "SOP/POS duality": {
    def: "Minterm sum-of-products vs maxterm product-of-sums forms.",
    example: "De Morgan and AOI/OAI map between them.",
  },
  "MOESI Owned": {
    def: "Dirty-sharing state that can source data without writeback first.",
    example: "Cuts bandwidth versus forced WB-to-S.",
  },
  "write-invalidate": {
    def: "Coherence style that drops sharers on a write.",
    example: "Good for migratory writers; opposite of update.",
  },
  "write-back cache": {
    def: "Defers memory writes until dirty-line eviction.",
    example: "Saves bandwidth versus write-through.",
  },
  "two's complement": {
    def: "Integer encoding with negative MSB weight; neg=not+1.",
    example: "Same adder does add and subtract.",
  },
  "sign-magnitude": {
    def: "Sign bit plus magnitude; awkward arithmetic/dual zero.",
    example: "Less common in ALU datapaths than two's.",
  },
  "exponent bias": {
    def: "Stored exponent = true + bias for unsigned compare.",
    example: "IEEE reserves all0/all1 patterns.",
  },
  "control hazard": {
    def: "Uncertainty of next PC around branches/jumps.",
    example: "Predict + flush on mispredict.",
  },
  "structural hazard": {
    def: "Resource port conflict between pipeline stages.",
    example: "Harvard I/D or multi-port MEM helps.",
  },
  "essential prime": {
    def: "Prime implicant that uniquely covers a minterm.",
    example: "Must appear in every minimal cover.",
  },
  demux: {
    def: "Steers one data input to one of many outputs.",
    example: "Selects destination; dual idea to mux.",
  },
  "leading-zero count": {
    def: "Count top zeros until first 1; aids normalize.",
    example: "Built from priority encode + tree reduce.",
  },
  "arithmetic shift": {
    def: "Right shift that replicates the sign bit (SRA).",
    example: "Differs from zero-fill logical SRL.",
  },
  "byte enable": {
    def: "Per-byte write strobes on a data bus.",
    example: "Needed for sub-word stores.",
  },
  "DMA descriptor": {
    def: "Memory structure describing a DMA transfer.",
    example: "Engines walk rings/queues of descriptors.",
  },
  "UART frame": {
    def: "Start/data/parity/stop bit packing on async serial.",
    example: "Baud mismatch causes framing errors.",
  },
  involution: {
    def: "Double complement cancels: ¬¬x=x.",
    example: "With De Morgan, enables bubble pushing.",
  },
  "VTC regions": {
    def: "Low, transition, high bands on voltage transfer curve.",
    example: "Cascade sharpens digital thresholds.",
  },
  "master-slave FF": {
    def: "Edge-triggered flop from two series latches on opposite phases.",
    example: "Single latch alone is only level-sensitive.",
  },
  "JK flip-flop": {
    def: "FF with J/K inputs for set, reset, hold, and toggle.",
    example: "J=K=1 toggles on the active edge.",
  },
  LFSR: {
    def: "Linear-feedback shift register for pseudo-random sequences.",
    example: "Primitive poly → period 2^n−1.",
  },
  "clock enable": {
    def: "Sync qualify of flops without glitchy AND on clk.",
    example: "ICG or recirculate mux is preferred.",
  },
  "stick diagram": {
    def: "Symbolic CMOS topology before real geometry.",
    example: "Euler paths keep diffusion continuous.",
  },
  latchup: {
    def: "Parasitic SCR crowbar between supplies in CMOS.",
    example: "Well/substrate taps raise holding current.",
  },
  "velocity saturation": {
    def: "Carrier speed limits at high E-fields.",
    example: "Idsat weaker L-dependence than long-channel.",
  },
  GIDL: {
    def: "Gate-induced drain leakage in off MOSFETs.",
    example: "Worse at high Vdg / thin oxide.",
  },
  "hot-carrier injection": {
    def: "Energetic carriers damaging gate oxide near drain.",
    example: "Ages devices; derate V and L.",
  },
  "cover overlap": {
    def: "Shared onset among SOP products.",
    example: "Consensus overlap can kill static-1 hazards.",
  },
  associativity: {
    def: "Number of lines per cache set (1=direct-mapped).",
    example: "Higher assoc cuts conflict misses; costs tags.",
  },
  VIPT: {
    def: "Virtually indexed, physically tagged cache access.",
    example: "Overlaps TLB; watch synonyms if index escapes page offset.",
  },
  "stride prefetch": {
    def: "Hardware prefetch learning constant address strides.",
    example: "Helps streams; can pollute on bad strides.",
  },
  JTAG: {
    def: "IEEE 1149.1 TAP for boundary scan and debug.",
    example: "TCK/TMS/TDI/TDO; cells between pin and core.",
  },
  "SPI mode": {
    def: "CPOL/CPHA pair defining SPI clock idle and sample edge.",
    example: "Full-duplex MOSI/MISO with chip selects.",
  },
  "I2C open-drain": {
    def: "Wired-AND bus with pull-ups for multi-master sharing.",
    example: "Clock stretching and START/STOP on SDA.",
  },
  "functional decomposition": {
    def: "Express f as g(h(X),Y) when structure allows.",
    example: "Ashenhurst–Curtis charts guide multilevel logic.",
  },
  "implication table": {
    def: "Pairwise state compatibility table for FSM minimization.",
    example: "Implied pairs can force incompatibility.",
  },
  "static discipline": {
    def: "Valid outs must land in receiver valid-ins with margin.",
    example: "Forbidden zone aligns with VTC transition.",
  },
  "synchronous counter": {
    def: "Counter where every flop shares one common clock edge.",
    example: "Avoids ripple intermediate decode glitches.",
  },
  "up/down counter": {
    def: "Binary counter with a direction select for ±1 steps.",
    example: "Often pairs with load and terminal-count.",
  },
  prescaler: {
    def: "Clock divider producing slower ticks for timers/baud.",
    example: "UART baud generators use integer divides.",
  },
  debounce: {
    def: "Filter that ignores mechanical switch bounce edges.",
    example: "Stable-sample counters or shift votes.",
  },
  "one-shot": {
    def: "Circuit producing one pulse per triggering edge.",
    example: "Edge detector FF pair or monostable.",
  },
  "AOI gate": {
    def: "AND-OR-INVERT complex CMOS gate in one stage.",
    example: "Fewer stages than discrete NAND trees.",
  },
  "open-drain": {
    def: "Driver that only sinks; high via external pull-up.",
    example: "Enables wired buses like I2C.",
  },
  "Schmitt trigger": {
    def: "Buffer with hysteresis between rise/fall thresholds.",
    example: "Cleans slow or noisy digital inputs.",
  },
  XNOR: { def: "Equality / even-parity gate; complement of XOR.", example: "1 iff inputs match." },
  "ties-to-even": {
    def: "IEEE default rounding on exact halfway cases.",
    example: "Picks the even LSB to reduce bias.",
  },
  qNaN: {
    def: "Quiet NaN that propagates without signaling invalid.",
    example: "Preferred default for many missing results.",
  },
  "dual-rail": {
    def: "Async encoding with 01/10 data and spacer nulls.",
    example: "Supports completion detection handshakes.",
  },
  ESOP: {
    def: "Exclusive sum of products (XOR of conjunctions).",
    example: "Natural for parity-heavy logic.",
  },
  "sync chain": {
    def: "Series of flops used to resynchronize an async input.",
    example: "Depth trades MTBF vs latency.",
  },
  "async FIFO flags": {
    def: "Full/empty from compared Gray read/write pointers.",
    example: "Often wastes one slot for clean full detect.",
  },
  "Gray code": {
    def: "Unit-distance code; adjacent values differ by one bit.",
    example: "g=b⊕(b>>1); good for async pointers.",
  },
  "canonical SOP": {
    def: "Sum of all onset minterms from a truth table.",
    example: "Starting point before minimization.",
  },
  always_ff: {
    def: "SystemVerilog proc intended for clocked sequential logic.",
    example: "Pairs with nonblocking assignments.",
  },
  "unique case": {
    def: "SV case that checks item mutual exclusion.",
    example: "Catches overlapping case items.",
  },
  "carry chain": {
    def: "FPGA hard resources accelerating binary carry.",
    example: "Inferred by adders/counters in HDL.",
  },
  "mux tree": {
    def: "Log-depth tree of muxes for wide selection.",
    example: "Binary select vs one-hot styles.",
  },
  "context switch": {
    def: "Saving/restoring thread architectural state on a core.",
    example: "GPRs, PC, status; TLB/ASID costs matter.",
  },
  IPI: {
    def: "Inter-processor interrupt between harts/cores.",
    example: "Used for TLB shootdown and reschedule.",
  },
  CAS: {
    def: "Atomic compare-and-swap read-modify-write.",
    example: "Foundation for locks; watch ABA.",
  },
  spinlock: {
    def: "Busy-wait lock for short critical sections.",
    example: "Ping-pongs cache lines under contention.",
  },
  HLSM: {
    def: "High-level state machine with datapath actions in states.",
    example: "Natural for multi-cycle ready/valid flows.",
  },
  "lambda rules": {
    def: "Scalable layout rules in units of process λ.",
    example: "Abstracts geometry; foundries still check nm.",
  },
  "antenna effect": {
    def: "Charge damage risk on gates tied to large metal during etch.",
    example: "Diodes/jumps and area ratios mitigate.",
  },
  "Boolean difference": {
    def: "∂f/∂x = f_x ⊕ f_{x'} sensitivity measure.",
    example: "Used in test and unateness checks.",
  },
  "consensus theorem": {
    def: "xy + x'z = xy + x'z + yz identity.",
    example: "Adds hazard-covering product yz.",
  },
  "fundamental mode": {
    def: "Async FSM assumption: one input change, then settle.",
    example: "Simplifies hazard analysis; limits concurrency.",
  },
  "burst mode": {
    def: "Async spec allowing a defined multi-input burst.",
    example: "Richer than fundamental mode; still needs hazard-free logic.",
  },
  "race-free assignment": {
    def: "State codes avoiding critical races on multi-bit changes.",
    example: "Prefer adjacent single-bit transitions.",
  },
  "unit load": {
    def: "Normalized DC fanout budget (classic TTL).",
    example: "Limits how many inputs one output may drive.",
  },
  "level translation": {
    def: "Shifting logic thresholds between voltage domains.",
    example: "TTL↔CMOS and 1.8↔3.3 need care.",
  },
  "differential I/O": {
    def: "Pair signaling rejecting common-mode noise.",
    example: "LVDS-style low swing with termination.",
  },
  "multilevel factoring": {
    def: "Extracting shared cubes across a Boolean network.",
    example: "Cuts literals; may add logic levels.",
  },
  "technology mapping": {
    def: "Covering a gate graph with library cells.",
    example: "Optimizes delay/area using cell drives.",
  },
  "pass-transistor logic": {
    def: "Steering logic with pass devices, fewer transistors.",
    example: "Needs restore against Vt drop.",
  },
  "np-CMOS": {
    def: "Zipper dynamic logic alternating n and p stages.",
    example: "Fast but noise-sensitive vs static CMOS.",
  },
  "stage effort": {
    def: "ρ = g·h·b product guiding gate sizing.",
    example: "Near-optimal ρ often around 4.",
  },
  "electrical effort": {
    def: "H = Cout/Cin load ratio of a stage.",
    example: "Part of path effort F=GBH.",
  },
  "parasitic delay": {
    def: "p·τ self-loading delay independent of H.",
    example: "Diffusion cap; NORs worse than inverters.",
  },
  "flow table": {
    def: "Async FSM table of total/stable states vs inputs.",
    example: "Primitive tables before compatible merge.",
  },
  "prime closed cover": {
    def: "Maximal compatibles closed under next-state maps.",
    example: "Used in incompletely specified FSM minimization.",
  },
  "unate covering": {
    def: "Covering problem whose matrix is unate.",
    example: "Easier than binate exact cover.",
  },
  "period jitter": {
    def: "Long-term clock period variation about nominal.",
    example: "Erodes setup margin across cycles.",
  },
  ISI: {
    def: "Intersymbol interference from dispersive channels.",
    example: "Equalizers reopen the eye.",
  },
  AWE: {
    def: "Asymptotic waveform evaluation via higher moments.",
    example: "Improves on first-moment Elmore.",
  },
  "indirect predictor": {
    def: "Predicts targets of indirect branches/calls.",
    example: "iBTB/path hash; RAS only covers returns.",
  },
  tRCD: {
    def: "DRAM timing: ACTIVATE to READ/WRITE delay.",
    example: "Pairs with tRP precharge and tRAS window.",
  },
  "DRAM refresh": {
    def: "Periodic restore of DRAM capacitor charge.",
    example: "Steals bandwidth; rate rises with temperature.",
  },
  "encoding tradeoff": {
    def: "One-hot vs binary FSM codes for area/speed/safety.",
    example: "One-hot simple NSL; binary fewer FFs.",
  },
  "output encoding": {
    def: "State assignment aimed at simple output logic.",
    example: "May conflict with async race-free needs.",
  },
  "buffer insertion": {
    def: "Placing repeaters to linearize long RC delay.",
    example: "Beyond critical length delay blows up.",
  },
  "wire tapering": {
    def: "Widening wire near the driver to cut Elmore delay.",
    example: "Limited by congestion and vias.",
  },
  "load-hit-store": {
    def: "Forwarding a younger load from an older store data.",
    example: "Needs address/size match in the buffer.",
  },
  "Sheffer stroke": {
    def: "NAND as a sole functionally complete connective.",
    example: "NOT/AND/OR all buildable from NAND.",
  },
  ITE: {
    def: "If-then-else Boolean operator; mux semantics.",
    example: "ITE(x,f1,f0)=x?f1:f0; Shannon building block.",
  },
  "horizontal microcode": {
    def: "Wide, lightly encoded control words enabling parallelism.",
    example: "Larger ROM; fewer decode levels.",
  },
  "vertical microcode": {
    def: "Narrow encoded control expanded by a decoder.",
    example: "Smaller store; more sequencing.",
  },
  "skewed logic": {
    def: "Asymmetric sizing favoring one transition direction.",
    example: "HI-skew speeds rises; watch the slow edge.",
  },
  CVSL: {
    def: "Cascode voltage-switch dual-rail logic family.",
    example: "Cross-coupled loads; costly vs static CMOS.",
  },
  "link budget": {
    def: "Power accounting from launch to receiver sensitivity.",
    example: "Includes loss and ISI/XTALK penalties.",
  },
  "Peirce arrow": {
    def: "NOR connective; also a universal singleton basis.",
    example: "Dual to NAND via De Morgan.",
  },
  "latch vs FF": {
    def: "Level-transparent latch vs edge-sampled flip-flop.",
    example: "Latches enable time borrow; long open windows hurt hold.",
  },
  "setup inequality": {
    def: "Tclk ≥ Tcq + Tpd + Tsu (±skew terms).",
    example: "Fails when logic is too slow for the period.",
  },
  "positive skew": {
    def: "Capture clock later than launch; helps setup, hurts hold.",
    example: "CTS may add useful skew intentionally.",
  },
  "combinational loop": {
    def: "Cycle of pure combo logic without a clocked break.",
    example: "Illegal in standard sync RTL; often accidental latches.",
  },
  "bubble pushing": {
    def: "De Morgan rewrite moving inversions through a network.",
    example: "Converts AND/OR clouds toward NAND/NOR.",
  },
  "K-map group": {
    def: "Power-of-two adjacent 1/X rectangle on a Karnaugh map.",
    example: "Larger groups drop more literals.",
  },
  "Boolean dual": {
    def: "Identity after swapping +/· and 0/1.",
    example: "Dual theorems come in free pairs.",
  },
  "Mealy timing": {
    def: "Outputs depend on state and current inputs.",
    example: "Faster reaction; more glitch exposure.",
  },
  "state merge": {
    def: "Combining equivalent/compatible FSM states.",
    example: "Partition refinement or implication tables.",
  },
  "TTL-CMOS interface": {
    def: "Level mismatch risks between TTL and CMOS families.",
    example: "5 V highs into 3.3 V inputs need care.",
  },
  "restoring stage": {
    def: "Gate that regenerates valid levels with gain.",
    example: "Required by static discipline chains.",
  },
  "pseudo-nMOS ratio": {
    def: "Sized p-load vs n-stack setting VOL and speed.",
    example: "Burns static power when output is low.",
  },
  "round-robin arbiter": {
    def: "Rotating-priority grant to avoid starvation.",
    example: "Updates a pointer after each grant.",
  },
  "ring oscillator": {
    def: "Odd inverter loop used as a delay/PVT sensor.",
    example: "f ≈ 1/(2N tp).",
  },
  SOI: {
    def: "Silicon-on-insulator with buried oxide under devices.",
    example: "Lower parasitics; watch self-heating.",
  },
  "token ring": {
    def: "Arbitration by circulating exclusive token.",
    example: "Mutex-safe; latency grows with ring size.",
  },
  "2-SAT": {
    def: "SAT with ≤2 literals/clause; poly-time via SCCs.",
    example: "Unlike NP-complete 3-SAT.",
  },
  "Horn-SAT": {
    def: "SAT where clauses have ≤1 positive literal.",
    example: "Solved by unit propagation/forward chaining.",
  },
  "synchronizer cookbook": {
    def: "2FF controls; Gray/handshake multi-bit data.",
    example: "Never bare-sync a whole bus bit-wise.",
  },
  retiming: {
    def: "Moving registers across combo logic to balance delay.",
    example: "Cuts min clock period; respect reset/init.",
  },
  "wave pipelining": {
    def: "Multiple data waves in combo logic without mid flops.",
    example: "Needs tight delay matching across PVT.",
  },
  "mousetrap pipeline": {
    def: "Async transition-signaled elastic pipeline style.",
    example: "Local handshake replaces global clock.",
  },
  AIG: {
    def: "And-inverter graph for multi-level Boolean networks.",
    example: "Structural hashing; cuts map to LUTs.",
  },
  MIG: {
    def: "Majority-inverter graph for arithmetic-friendly logic.",
    example: "Uses majority(a,b,c) primitives.",
  },
  "LUT mapping": {
    def: "Covering a subject graph with k-input LUTs.",
    example: "Cut enumeration trades depth vs area.",
  },
  ODT: {
    def: "On-die termination inside the receiver/DRAM pin.",
    example: "Calibrated impedance reduces reflections.",
  },
  SSTL: {
    def: "Stub-series terminated mid-rail referenced I/O family.",
    example: "Common in DDR; uses Vref.",
  },
  "DJ/RJ": {
    def: "Deterministic vs random jitter components of TJ.",
    example: "Dual-Dirac DJ; RJ drives BER tails.",
  },
  "Davio expansion": {
    def: "XOR-based Shannon-like expansions (pos/neg Davio).",
    example: "Links to Reed–Muller/AND-XOR forms.",
  },
  CLICK: {
    def: "Standard-cell async controller template family.",
    example: "Phase decoding eases QDI-ish design.",
  },
  "silent upgrade": {
    def: "E→M without fetching data when the line is exclusive clean.",
    example: "MESI bandwidth win; S still needs invalidate/upgrade.",
  },
  "false sharing fix": {
    def: "Pad/align independent writable fields onto separate lines.",
    example: "Stops coherence ping-pong on hot counters.",
  },
  "TSO litmus": {
    def: "Allowed store-buffer reorderings under total store order.",
    example: "Store→load may need a fence for SC.",
  },
  "RISC-V WMO": {
    def: "RV weak memory order with explicit FENCE bits.",
    example: "Maps acquire/release onto atomics+fences.",
  },
  "essential hazard": {
    def: "Delay hazard in race-free async machines after input change.",
    example: "Inertial path races; d-trios/HOGs matter.",
  },
  "required cube": {
    def: "Product that must appear to cover a hazard-free transition.",
    example: "1→1 transitions need a holding cube.",
  },
  "unity-gain points": {
    def: "VTC points where |gain|=1 defining VIL/VIH.",
    example: "Set static noise-margin corners.",
  },
  tautology: {
    def: "Boolean formula true under every assignment.",
    example: "UNSAT of ¬f proves tautology.",
  },
  "binate variable": {
    def: "Appears both true and complemented in f.",
    example: "Makes covering matrices harder.",
  },
  "FMA align": {
    def: "Shift addend to product exponent before fused add/round.",
    example: "Uses G/R/S bits through the aligner.",
  },
  "fill buffer": {
    def: "Assembles miss return data into a line before install.",
    example: "Pairs with MSHRs under outstanding misses.",
  },
  "stack effect": {
    def: "Series off FETs cut subthreshold leakage super-linearly.",
    example: "Intermediate voltages choke leakage; stacks slow.",
  },
  "Ashenhurst chart": {
    def: "Compatibility table for simple disjoint decomposition.",
    example: "Bound vs free sets; bad columns block.",
  },
  "skid stage": {
    def: "Extra data reg absorbing ready backpressure cleanly.",
    example: "Avoids combo ready loops.",
  },
  TLAST: {
    def: "AXI-Stream beat flag marking end of packet.",
    example: "Pairs with TKEEP/TVALID/TREADY.",
  },
  "ASM to RTL": {
    def: "Map state boxes/decisions/outputs to sequential+combo RTL.",
    example: "Registered outputs ease timing.",
  },
  "excitation table": {
    def: "Maps present/next state pairs to FF input equations.",
    example: "D=Q+; JK pairs encode set/reset/toggle.",
  },
  "transition table": {
    def: "FSM table: present state × input → next/outputs.",
    example: "Mealy cells carry outputs; Moore often separate.",
  },
  ANF: {
    def: "Algebraic normal form: XOR of AND monomials over GF(2).",
    example: "Unique Reed–Muller expansion of f.",
  },
  "level restorer": {
    def: "Weak keeper restoring degraded pass levels to rails.",
    example: "Fights noise; must lose to strong drivers.",
  },
  "tri-state": {
    def: "Driver with 0/1/Z enables shared buses.",
    example: "Overlapping enables cause contention X.",
  },
  "weighted RR": {
    def: "Round-robin variant granting by configurable weights.",
    example: "Deficit RR banks unused quanta.",
  },
  ABI: {
    def: "Application binary interface: regs, stack, calls.",
    example: "Arg/return regs and callee-saved sets.",
  },
  "stack frame": {
    def: "Per-call activation record on the stack.",
    example: "RA/FP, spills, outgoing args.",
  },
  "addressing mode": {
    def: "Rule to form effective addresses from regs/imms.",
    example: "Base+offset; PC-relative branches.",
  },
  alignment: {
    def: "Natural address multiple for operand size.",
    example: "Avoids split accesses and faults.",
  },
  "T excitation": { def: "T=Q⊕Q+ for toggle flops.", example: "Natural for binary counter bits." },
  "bus keeper": {
    def: "Weak feedback holding last bus value in Z.",
    example: "Beats pure float; yields to strong drive.",
  },
  "static-0 hazard": {
    def: "Dual glitch 0→1→0 on an intended steady 0.",
    example: "POS/0-cover consensus dual of static-1.",
  },
  "isochronic fork": {
    def: "QDI assumption that some forked wires stay timing-matched.",
    example: "Skewed forks break weak/strong isochronic rules.",
  },
  "dual-rail DI": {
    def: "True/false wires + NULL spacers for delay-insensitive data.",
    example: "Detects completeness; 2× wires vs bundled.",
  },
  "LFSR/MISR": {
    def: "BIST pattern generator and signature compressor.",
    example: "Primitive poly period; MISR aliasing risk.",
  },
  "JTAG TAP": {
    def: "16-state TMS/TCK FSM steering IR/DR scan.",
    example: "Boundary-scan independent of func clocks.",
  },
  "one-hot counter": {
    def: "Counter/FSM encoding with exactly one bit set.",
    example: "Rotate next; plan illegal multi-hot recovery.",
  },
  "async FIFO Gray": {
    def: "Gray pointer CDC for multi-bit FIFO status.",
    example: "2FF sync pointers; compare in binary locally.",
  },
  "toggle synchronizer": {
    def: "CDC that crosses edges as toggles then re-pulses.",
    example: "Can drop back-to-back pulses.",
  },
  "true dual-port": {
    def: "BRAM with two fully independent ports/clocks.",
    example: "Define same-address write collision policy.",
  },
  "BRAM read mode": {
    def: "write-first / read-first / no-change collision behavior.",
    example: "Must match sim and synth.",
  },
  "LUT RAM": {
    def: "Distributed memory built from LUTs/SRLs.",
    example: "Shallow async-read tables; deep → BRAM.",
  },
  "BCD counter": {
    def: "Decade counter rolling 0–9 with decade cascade.",
    example: "Recover illegal 1010–1111 codes.",
  },
  "bitline precharge": {
    def: "Equalize/charge BL pair before differential read.",
    example: "Sets sense-amp start point; costs power.",
  },
  "row decoder": {
    def: "Address → one-hot wordline driver tree.",
    example: "Predecode + heavy WL buffering for RC.",
  },
  "1T1C DRAM": {
    def: "One access FET + storage capacitor per bit.",
    example: "Destructive read; needs restore/refresh.",
  },
  "tRAS/tRP/tRC": {
    def: "Row active, precharge, and full row-cycle times.",
    example: "tRC ≥ tRAS+tRP; banks overlap work.",
  },
  "SerDes PCS": {
    def: "Digital encode/align/scramble layer above analog PMA.",
    example: "8b/10b or 64b/66b live here.",
  },
  "line scrambler": {
    def: "Self-sync whitener for long run-length control.",
    example: "Helps CDR; can multiply errors.",
  },
  "state assignment": {
    def: "Encoding of FSM states (binary/Gray/one-hot/…).",
    example: "Gray helps adjacent; one-hot needs illegal traps.",
  },
  "NML/NMH": {
    def: "Low/high static noise margins from VIL/VOL, VOH/VIH.",
    example: "Need |gain|>1 to regenerate levels.",
  },
  "result bypass": {
    def: "Forward results before RF writeback.",
    example: "ALU→ALU muxes; long ops still stall.",
  },
  "Hamming state code": {
    def: "Space state encodings for detectable bit flips.",
    example: "SEC on state reg; costs extra FFs.",
  },
  "Quine–McCluskey": {
    def: "Tabular prime-implicant generation + covering minimize.",
    example: "Don't-cares enter PI gen; Petrick finishes cover.",
  },
  "Tseitin encoding": {
    def: "Linear CNF via one new var per gate.",
    example: "Equisatisfiable; CDCL-friendly sparsity.",
  },
  "I/O delay": {
    def: "SDC external path model to/from ports.",
    example: "Source- vs system-synchronous boards.",
  },
  "GCD HLSM": {
    def: "Classic subtract/compare loop as teaching HLSM.",
    example: "Hold A/B in regs; done when A=B.",
  },
  "wor/wand": {
    def: "Verilog net types with wired-OR/AND resolution.",
    example: "Prefer explicit gates in modern RTL.",
  },
  "overlapping sequence": {
    def: "Accept state keeps suffix as next prefix.",
    example: "Pattern 1011 needs extra arcs.",
  },
  "force/release": {
    def: "TB override of a net until explicitly released.",
    example: "Debug only — not synthesizable RTL.",
  },
  "nMOS pass VT drop": {
    def: "High level degrades by ~VT through n-pass.",
    example: "Restorer/TG/bootstrap recover rail.",
  },
  "carry-save": {
    def: "3:2 compress keeping carry vector explicit.",
    example: "Multi-op add; final CPA required.",
  },
  "PLL jitter": {
    def: "Edge timing uncertainty from PLL/VCO noise.",
    example: "Eats setup/hold; SSC adds intentional jitter.",
  },
  "sequential EQ": {
    def: "Equivalence allowing state retiming/pipelining.",
    example: "Needs more than combo keypoint maps.",
  },
  "cover property": {
    def: "Reachability goal: show a scenario can happen.",
    example: "Failed cover ⇒ hole in stimulus/testplan.",
  },
  "constant-time": {
    def: "No secret-dependent control flow or memory indexes.",
    example: "Use cmov/bitwise selects; avoid table lookups.",
  },
  "AES S-box": {
    def: "Byte substitution nonlinear core of AES SubBytes.",
    example: "LUT or composite field; mask against DPA.",
  },
  DPA: {
    def: "Differential power analysis over many traces.",
    example: "HW/HD models; masking/hiding defenses.",
  },
  "memory encryption": {
    def: "Inline crypto on the memory controller path.",
    example: "XTS tweaks; add integrity trees.",
  },
  "boolean masking": {
    def: "Split secrets into random shares against probes.",
    example: "Refresh shares; mind higher-order DPA.",
  },
  "capability memory": {
    def: "Tagged pointers with HW bounds/permissions.",
    example: "CHER-like spatial safety.",
  },
  "EPT/NPT": {
    def: "Nested HW page tables for guest physical→host.",
    example: "Beats classic shadow PT exits.",
  },
  "SR-IOV VF": {
    def: "Lightweight PCIe function for direct guest I/O.",
    example: "Bypasses hypervisor datapath; needs IOMMU.",
  },
  "load-use hazard": {
    def: "Consumer needs load data before it is forwardable.",
    example: "Interlock bubble or schedule hide.",
  },
  "FP align": {
    def: "Shift significands to a common exponent before add.",
    example: "Guard/sticky track lost bits.",
  },
  denormal: {
    def: "Subnormal IEEE values below the smallest normal.",
    example: "Gradual underflow; often slow or FTZ.",
  },
  "traffic-light FSM": {
    def: "Timed phase machine plus request inputs.",
    example: "Timer in datapath; safe power-up state.",
  },
  "UART framing": {
    def: "Start/data/parity/stop bit-time FSM.",
    example: "Oversample center; flag bad stop.",
  },
  "VGA timing": {
    def: "H/V counters making sync, blanking, active video.",
    example: "Porches bound the pixel window.",
  },
  "R-2R ladder": {
    def: "DAC resistor network with R and 2R legs.",
    example: "Regular impedance; matching limits INL.",
  },
  "inferred latch": {
    def: "Comb process that omits a path keeps prior value.",
    example: "Add defaults; always_comb should not latch.",
  },
  generate: {
    def: "Compile-time looped/conditional hierarchy elab.",
    example: "genvar is not a runtime variable.",
  },
  modport: {
    def: "Interface view with explicit signal directions.",
    example: "Prevents wrong-way bus hookups.",
  },
  "context-determined width": {
    def: "Operand widths follow the expression context.",
    example: "Self-det vs context-det pitfalls abound.",
  },
  "logic type": {
    def: "SV 4-state single-driver net/var workhorse.",
    example: "Multi-driver nets still want wire.",
  },
  "enum FSM": {
    def: "Typed state names instead of raw bit codes.",
    example: "Pairs with unique case; still handle illegal.",
  },
  casez: {
    def: "Case with Z/? as don't-care wildcards.",
    example: "Safer decode DC than casex X-optimism.",
  },
  "reduction XOR": { def: "Unary ^ folds a bus to parity.", example: "Quick odd/even parity bit." },
  always_comb: {
    def: "SV process kind for pure combinational intent.",
    example: "Errors if you infer a flop/latch wrongly.",
  },
  "streaming operator": {
    def: "{<<{}}/{>>{}} bit-stream pack and unpack.",
    example: "Endian swaps; packed struct serialize.",
  },
  OCV: {
    def: "On-chip variation timing margins/derates.",
    example: "AOCV/POCV; CRPR credits common path.",
  },
  "crosstalk SI": {
    def: "Aggressor-induced delay/glitch on victims.",
    example: "Delta-delay; shield or space critical nets.",
  },
  "flip-chip": {
    def: "Die bumped face-down to package substrate.",
    example: "Lower inductance than long wirebonds.",
  },
  "power-grid EM": {
    def: "Electromigration risk on supply metals/vias.",
    example: "Via arrays; wide straps.",
  },
  "metal fill": {
    def: "Dummy metal for density/CMP uniformity.",
    example: "Watch coupling if fill floats.",
  },
  SSA: {
    def: "Static single assignment IR with φ at joins.",
    example: "Sparse dataflow; pressure after many ranges.",
  },
  "register allocation": {
    def: "Map virtual temps to K physical regs / spills.",
    example: "Coloring or linear scan; ABI save classes.",
  },
  "PLT/GOT": {
    def: "Procedure linkage + global offset for dynamic links.",
    example: "Lazy resolve; PIE keeps relative refs.",
  },
  "stack canary": {
    def: "Secret cookie guarding the saved return address.",
    example: "Pairs with NX; leaks enable bypass.",
  },
  "Ethernet FCS": {
    def: "Frame check sequence CRC on the wire.",
    example: "Bad FCS frames are dropped.",
  },
  "instruction selection": {
    def: "Lower IR tiles into concrete ISA ops.",
    example: "Peephole + legalize wide types.",
  },
  "tail call": {
    def: "Call in tail position reusing the frame.",
    example: "Sibling calls; ABI must match.",
  },
  "DWARF CFI": {
    def: "Unwind tables for CFA and callee-saves.",
    example: "Exceptions and debuggers walk stacks.",
  },
  ASLR: {
    def: "Randomize load/stack bases each run.",
    example: "Needs PIE/PIC; weakened by leaks.",
  },
  ARP: {
    def: "IPv4 to MAC resolution on a LAN.",
    example: "Cache replies; spoofable without auth.",
  },
  varargs: {
    def: "ABI for functions with variable arguments.",
    example: "Overflow to stack; va_list walks slots.",
  },
  "path effort": {
    def: "Logical-effort F = GBH along a path.",
    example: "Stage ρ≈4; include branching.",
  },
  "domino keeper": {
    def: "Weak feedback holding dynamic evaluate levels.",
    example: "Fights leakage/charge share.",
  },
  CPL: {
    def: "Complementary pass-transistor logic dual-rail family.",
    example: "Needs swing restore; wiring heavy.",
  },
  "restoring logic": {
    def: "Gates that amplify/restore digital levels.",
    example: "Unity-gain VIL/VIH on the VTC.",
  },
  "tapered buffer": {
    def: "Geometrically scaled inverter chain to big loads.",
    example: "Too few: RC wall; too many: self load.",
  },
  "boolean difference": {
    def: "f_x ⊕ f_x' sensitivity of f to x.",
    example: "1 means x is care for that minterm.",
  },
  "branching effort": {
    def: "Path load factor from off-path capacitance.",
    example: "Part of H in F=GBH.",
  },
  "merger graph": {
    def: "Graph of compatible states; cliques → superstates.",
    example: "Completes implication-table minimize.",
  },
  "3C misses": {
    def: "Compulsory, capacity, conflict cache miss classes.",
    example: "Assoc helps conflict; prefetch cold.",
  },
  "NUMA first-touch": {
    def: "Place page on the node of the first faulting CPU.",
    example: "Locality win; can imbalance.",
  },
  "page coloring": {
    def: "OS aligns PFNs to cache-set index bits.",
    example: "Cuts conflicts; fragments freelist.",
  },
  "SIMT divergence": {
    def: "Warp lanes taking different branches execute serially.",
    example: "Reconvergence stacks; hurts occupancy.",
  },
  "shared bank conflict": {
    def: "Multiple lanes hit one shared-memory bank.",
    example: "Serialize; pad power-of-two strides.",
  },
  "FIR filter": {
    def: "Finite impulse response tapped delay + MAC sum.",
    example: "Symmetric coeffs → linear phase.",
  },
  "FFT butterfly": {
    def: "Radix unit combining twiddle-rotated pairs.",
    example: "Bit-reverse; SDF/MDC streaming.",
  },
  "CIC filter": {
    def: "Integrator-comb rate changer without multipliers.",
    example: "Bit growth; FIR droop fix.",
  },
  "4-phase handshake": {
    def: "RTZ req/ack bundled-data protocol.",
    example: "Isochronic forks; vs 2-phase.",
  },
  LEDR: {
    def: "Level-encoded dual-rail async data+spacer.",
    example: "Indication strength; QDI validity.",
  },
  "safe one-hot": {
    def: "FSM encoding that traps multi/zero-hot.",
    example: "Default IDLE; or Hamming codes.",
  },
  "glitch-free ICG": {
    def: "Latched-enable clock gate without enable glitches.",
    example: "AND-only is unsafe; scan override.",
  },
  "edge detector": {
    def: "One-cycle pulse on rise/fall of a level.",
    example: "Sync first; debounce separately.",
  },
  "vending FSM": {
    def: "Coin-total datapath + dispense/change control.",
    example: "Clamp credit; Mealy dispense pulse.",
  },
  "elevator FSM": {
    def: "Floor-request queue with motion/door interlocks.",
    example: "Priority scan; sensor before move.",
  },
  interleaver: { def: "Permutes symbols to spread burst errors.", example: "Depth costs latency." },
  syndrome: {
    def: "H·r error fingerprint for linear codes.",
    example: "0 ⇒ valid; SEC maps bit flips.",
  },
  "I2C ACK": {
    def: "Receiver pulls SDA low after a byte on open-drain bus.",
    example: "Stretch SCL to pause; multi-master ARB.",
  },
  "CAN arbitration": {
    def: "Wired-AND ID priority; dominant wins without damage.",
    example: "Lower ID wins; error frames signal faults.",
  },
  "PCIe credits": {
    def: "DLLP flow control of TLP buffer space.",
    example: "LTSSM trains the SERDES link.",
  },
  "USB enumeration": {
    def: "Host reads descriptors and assigns an address.",
    example: "SETUP/IN/OUT tokens to endpoints.",
  },
  "NVMe doorbell": {
    def: "MMIO ring to submit/complete queue entries.",
    example: "Deep SQ/CQ; PRP/SGL pointers.",
  },
  "brown-out detect": {
    def: "Circuit that trips when VDD sags unsafely.",
    example: "Hysteresis; pairs with POR.",
  },
  "CRC engine": {
    def: "HW LFSR folding bytes for frame check sequences.",
    example: "Poly/init/xorout; DMA offload.",
  },
  PFD: {
    def: "Phase-frequency detector generating UP/DN for a charge pump.",
    example: "Avoids dead zone; drives type-II PLL lock.",
  },
  "flash ADC": {
    def: "Parallel comparator ADC with thermometer code.",
    example: "Fast; area explodes with bits.",
  },
  "delta-sigma ADC": {
    def: "Oversampled noise-shaped converter + decimator.",
    example: "OSR buys SNR; digital filter heavy.",
  },
  "current-steering DAC": {
    def: "Switched current sources into a differential load.",
    example: "Segment MSBs; watch midcode glitch.",
  },
  bandgap: { def: "PTAT+CTAT voltage reference ≈1.2 V.", example: "Feeds LDOs; PSRR matters." },
  "diff pair": {
    def: "Tail-biased differential input transconductor.",
    example: "Slew∝Itail/C; mirror loads.",
  },
  "switched-cap": {
    def: "MOS switch + C networks for precise ratios.",
    example: "kT/C noise; nonoverlap clocks.",
  },
  "pipeline ADC": {
    def: "Cascaded low-res stages with residue MDACs.",
    example: "Digital correction; multi-cycle latency.",
  },
  "lock detect": {
    def: "Monitor that flags PLL lock/unlock.",
    example: "Cycle-slip counters; false-lock care.",
  },
  "De Morgan": {
    def: "Duality laws relating bubbled AND/OR networks.",
    example: "Enables all-NAND mapping.",
  },
  absorption: {
    def: "x+xy=x (and dual) cover simplification identity.",
    example: "Drops redundant product terms.",
  },
  "Paull-Unger": {
    def: "Compatible-class state minimization method.",
    example: "Prime-closed covers; nontransitive pairs.",
  },
  "Mealy-Moore conversion": {
    def: "Transform between edge and state-held outputs.",
    example: "Moore grows states; easier timing.",
  },
  "series stack": {
    def: "Series FETs raising resistance and stack effort.",
    example: "Body effect; buffer wide ANDs.",
  },
  tCQ: { def: "Library clock-to-Q cell delay arc.", example: "Max for setup; min for hold." },
  "fine-grain MT": {
    def: "Thread switch every cycle among HW contexts.",
    example: "Hides short stalls; less port pressure than SMT.",
  },
  iBTB: {
    def: "Indirect-branch target buffer with multi-targets.",
    example: "Vtables/switches; RAS still for returns.",
  },
  "ROB retire": {
    def: "In-order commit freeing rename state precisely.",
    example: "Head stalls; stores drain at retire.",
  },
  "decode width": {
    def: "How many ISA ops the frontend can crack per cycle.",
    example: "x86 complex ops limit effective width.",
  },
  "stride value pred": {
    def: "Last+delta value speculation for regular sequences.",
    example: "Loop inds; weak on irregular.",
  },
  "7-segment": {
    def: "Digit display driven by segment bit patterns.",
    example: "Time-mux digits; suppress leading zeros.",
  },
  "keypad matrix": {
    def: "Row-drive/column-sense scanned switch array.",
    example: "Debounce; diodes stop ghosting.",
  },
  "rotary encoder": {
    def: "Quadrature A/B Gray pair encoding rotation.",
    example: "4× edge decode; bounce-tolerant.",
  },
  "MIPI D-PHY": {
    def: "HS/LP lane PHY for CSI/DSI packets.",
    example: "HS for pixels; LP escape control.",
  },
  "SerDes EQ": {
    def: "TX pre-emphasis + RX CTLE/DFE eye opening.",
    example: "Fights channel loss; adapts taps.",
  },
  "link FEC": {
    def: "Forward error correction on high-speed links.",
    example: "Latency vs residual BER trade.",
  },
  "MUX logic": {
    def: "Implement Boolean functions via Shannon MUXes.",
    example: "BDD-like; FPGA friendly.",
  },
  LVDS: { def: "Low-voltage differential signaling pair.", example: "100Ω term; CMRR on cables." },
  "PWM audio": {
    def: "Class-D style duty-cycle audio reconstruction.",
    example: "LC filter; soft start vs clicks.",
  },
  "ANF degree": {
    def: "Highest monomial order in algebraic normal form.",
    example: "S-box crypto metric.",
  },
  "timing diagram": {
    def: "Wave sketch of clk/D/Q with setup/hold/tCQ.",
    example: "Shows meta window risk.",
  },
  "bus enable": {
    def: "One-hot driver enables on a shared net.",
    example: "Overlap → contention X.",
  },
  SIC: {
    def: "Single-input-change async operating assumption.",
    example: "Simplifies race analysis.",
  },
  "overlapping detector": {
    def: "Sequence FSM reusing suffix as next prefix.",
    example: "1101 needs extra arcs.",
  },
  "pin capacitance": {
    def: "Cin seen by the previous driving stage.",
    example: "Enters logical effort g.",
  },
  CCS: {
    def: "Current-source Liberty receiver/driver model.",
    example: "Better than NLDM under SI.",
  },
  coverpoint: {
    def: "Functional coverage sampler with value/transition bins.",
    example: "Cross multiplies axes; illegal_bins carve.",
  },
  "constrained random": {
    def: "rand variables solved under declarative constraints.",
    example: "dist weights; avoid over-constraint.",
  },
  "virtual interface": {
    def: "Class handle to a static SV interface instance.",
    example: "Required for OOP testbenches.",
  },
  "fork-join": {
    def: "Parallel thread spawn with join/join_any/join_none.",
    example: "disable fork; wait fork.",
  },
  mailbox: {
    def: "Thread-safe TB queue for transactions.",
    example: "Bounded put blocks; pairs with semaphore.",
  },
  "DPI-C": {
    def: "SV import/export of C functions.",
    example: "pure limits; marshal arrays/strings.",
  },
  "UVM objection": {
    def: "Phase keepalive until all drop objections.",
    example: "Extends run_phase.",
  },
  "automatic lifetime": {
    def: "Per-activation locals for tasks/functions.",
    example: "Needed when forking re-entrant tasks.",
  },
  "SV event": {
    def: "Sync object with trigger and wait semantics.",
    example: "Use .triggered to avoid missed edges.",
  },
  "Shannon entropy": {
    def: "H(X)=−Σp log p uncertainty in bits.",
    example: "Fair coin → 1 bit; drives coding.",
  },
  "channel capacity": {
    def: "Max mutual information reliable rate C.",
    example: "BSC: 1−H(p); codes approach C.",
  },
  "Huffman code": {
    def: "Greedy optimal prefix code from frequencies.",
    example: "Kraft-ok; arithmetic can beat on skew.",
  },
  "Landauer limit": {
    def: "≥kT ln2 energy to erase one irreversible bit.",
    example: "CMOS ≫ kT; motivates reversible research.",
  },
  "Toffoli gate": {
    def: "Reversible CCNOT; classical universal with ancilla.",
    example: "Fredkin is CSWAP; Bennett uncomputes.",
  },
  qubit: {
    def: "Two-amplitude quantum bit on the Bloch sphere.",
    example: "Measure collapses; no-cloning.",
  },
  CNOT: { def: "Controlled-NOT entangling two-qubit gate.", example: "H+CNOT → Bell pair." },
  teleportation: {
    def: "Move qubit via Bell pair + 2 classical bits.",
    example: "Needs pre-shared entanglement.",
  },
  "surface code": {
    def: "Lattice stabilizer code for FT quantum memory.",
    example: "Error threshold; needs magic states.",
  },
  "Hamming bound": {
    def: "Sphere-packing limit on t-error-correcting codes.",
    example: "Perfect codes meet it; MDS/Singleton related.",
  },
  "adiabatic logic": { def: "Slow ramps recycle CV² energy.", example: "E∝RC/T; hard SoC-wide." },
  NISQ: {
    def: "Noisy intermediate-scale quantum devices.",
    example: "VQE hybrids; decoherence limits depth.",
  },
  "unate recursive": {
    def: "Cofactor minimization toward unate subfunctions.",
    example: "Espresso core; expand don't-cares.",
  },
  "static hazard": {
    def: "Momentary glitch while steady F is constant.",
    example: "Add consensus implicant.",
  },
  NCL: {
    def: "NULL convention logic with dual-rail DATA/NULL waves.",
    example: "Completion detect; DI-ish, area-heavy.",
  },
  "Euler path layout": {
    def: "Share diffusion via dual Euler paths in P/N graphs.",
    example: "Fewer breaks → denser cell.",
  },
  "Goldschmidt division": {
    def: "Iterate mul of num/den toward reciprocal 1.",
    example: "Pairs with NR; needs seed.",
  },
  "sticky bit": {
    def: "OR of bits lost beyond the round bit.",
    example: "Decides raise on inexact.",
  },
  CLZ: { def: "Count leading zeros from MSB.", example: "Normalize and priority encode." },
  CRT: { def: "Chinese remainder theorem residue reconstruction.", example: "RNS reverse map." },
  "lock-free": {
    def: "System-wide progress despite contention.",
    example: "CAS loops; wait-free is stronger.",
  },
  RCU: {
    def: "Lockless readers; reclaim after grace period.",
    example: "Quiescent states; UAF if early free.",
  },
  MSI: {
    def: "Message-signaled interrupts over the fabric.",
    example: "MSI-X scales vectors; pairs with IOMMU.",
  },
  APIC: {
    def: "x86 local/IO interrupt + IPI controllers.",
    example: "Affinity routing; virt injection.",
  },
  "snoopy coherence": {
    def: "Caches watch a shared bus and filter probes.",
    example: "Bandwidth wall → directories.",
  },
  "multi-level synthesis": {
    def: "Factor/share logic beyond two-level SOP/POS.",
    example: "Kernels, algebraic vs Boolean division.",
  },
  "ABC script": {
    def: "rewrite/refactor/balance/resub/fraig pass recipes.",
    example: "Iterate for area-delay; not one-shot.",
  },
  "k-feasible cut": {
    def: "Cut with ≤k leaves for LUT mapping.",
    example: "Priority-cuts trade depth vs area.",
  },
  miter: {
    def: "XOR dual outputs for equivalence checking.",
    example: "SAT/BDD prove constant 0.",
  },
  "IC3/PDR": {
    def: "Incremental inductive safety proving over frames.",
    example: "Blocks bad cubes; scales past BMC often.",
  },
  "kernel extraction": {
    def: "Cube-free divisors for multi-level factoring.",
    example: "Rectangle covers on cube-literal matrix.",
  },
  FRAIG: { def: "Functionally reduced AIG via sim+SAT merge.", example: "Shrinks CEC miters." },
  "tree-cover mapping": {
    def: "DP best library matches on subject trees.",
    example: "DAG map shares vs duplicates.",
  },
  "implication chart": {
    def: "Pairwise state compatibility table for minimization.",
    example: "Merger graph cliques → compatible classes.",
  },
  "Y-chart": {
    def: "Gajski–Kuhn behavior/structure/physical × levels.",
    example: "Guides vertical refinement.",
  },
  VTC: {
    def: "Voltage transfer curve Vout vs Vin of a gate.",
    example: "Unity-gain points define VIL/VIH.",
  },
  "Miller capacitance": {
    def: "Cgd multiplied by gain while switching.",
    example: "Inflates effective input C.",
  },
  "propagation delay": {
    def: "Max path delay for setup checks (tpd).",
    example: "Slow corner setup fails.",
  },
  "twos complement": {
    def: "Signed encoding: negate = invert + 1.",
    example: "Unified add/sub; watch overflow≠carry.",
  },
  "ones complement": {
    def: "Signed encoding with ±0 and end-around carry.",
    example: "Mostly historical vs 2's.",
  },
  "excess bias": {
    def: "Offset encoding so FP exponents compare as ints.",
    example: "bias=2^(k-1)-1 common.",
  },
  BCD: { def: "Binary-coded decimal; one nibble per digit.", example: "Human I/O; wastes codes." },
  "AOI/OAI": {
    def: "And-or-invert / or-and-invert complex CMOS.",
    example: "One stage; Euler layout.",
  },
  TCAM: { def: "CAM with stored don't-care X bits.", example: "IP longest-prefix; costly." },
  "multi-port RF": {
    def: "Regfile with concurrent read/write ports.",
    example: "Area grows steeply with ports.",
  },
  latch: {
    def: "Level-sensitive storage; transparent when enabled.",
    example: "Hold risk if mixed carelessly with FFs.",
  },
  "edge-triggered FF": {
    def: "Samples D only on a clock edge.",
    example: "Master-slave latches build it.",
  },
  "master-slave": { def: "Opposite-phase latch pair → edge FF.", example: "Blocks race-through." },
  "req/ack": { def: "Two-wire async data handshake.", example: "4-phase RTZ or 2-phase." },
  ICG: { def: "Integrated clock-gating cell, glitch-safe.", example: "Latch + AND style." },
  "Gustafson scaling": {
    def: "Grow problem with p so serial fraction shrinks.",
    example: "Weak scaling contrast to Amdahl.",
  },
  "work-span": { def: "T1 work and T∞ span bound Tp.", example: "Brent: Tp≥max(T1/p,T∞)." },
  "strong scaling": {
    def: "Fixed problem, more processors.",
    example: "Comm often kills efficiency.",
  },
  PRAM: { def: "Ideal sync shared-memory parallel steps.", example: "EREW/CRCW variants." },
  "essential PI": {
    def: "Prime implicant unique to some minterm; must keep.",
    example: "Cyclic cores need Petrick.",
  },
  PAL: { def: "Programmable AND, fixed OR plane PLD.", example: "Fewer product flex than PLA." },
  BLE: { def: "FPGA basic logic element: LUT + FF (+ carry).", example: "Packing densifies CLBs." },
  "global route": { def: "Coarse gcell paths before tracks.", example: "Finds congestion early." },
  "detailed route": { def: "Exact tracks/vias with DRC.", example: "Preferred-direction layers." },
  LELE: { def: "Litho-etch-litho-etch double patterning.", example: "Coloring conflicts." },
  "track height": {
    def: "Stdcell row height in M1 tracks (6T/7.5T/9T).",
    example: "Fin depop tunes drive.",
  },
  "M-mode": {
    def: "Machine privilege; firmware/highest traps.",
    example: "Owns PMP; mret returns.",
  },
  "S-mode": { def: "Supervisor privilege for OS + VM.", example: "satp; sret; ecall from U." },
  ecall: { def: "Environment-call trap to higher mode.", example: "Syscalls via a7/a0–a5." },
  "FENCE.I": { def: "Sync I-fetch after text stores.", example: "JIT/self-mod code." },
  "Pelgrom's law": {
    def: "σ(ΔP) ∝ 1/√(WL) for random mismatch.",
    example: "Bigger devices match better.",
  },
  "common-centroid": {
    def: "Matched layout around a shared center.",
    example: "Cancels linear gradients.",
  },
  "current mirror": {
    def: "Matched FETs copy Iref to another branch.",
    example: "Cascode boosts rout.",
  },
  WPE: { def: "Well-proximity effect on Vth near edges.", example: "Dummy OD/poly helps." },
  "R-2R DAC": { def: "Resistor ladder using only R and 2R.", example: "INL limited by matching." },
  "switched-capacitor": { def: "Charge steering on C under clocks.", example: "kT/C noise floor." },
  "Monte Carlo": {
    def: "Random mismatch sampling for yield.",
    example: "Distinct from PVT corners.",
  },
  "guard ring": {
    def: "Diffused ring tying well/substrate.",
    example: "Latchup and noise isolation.",
  },
  CTL: {
    def: "Branching-time logic with path quantifiers.",
    example: "AG, EF over computation trees.",
  },
  bisimulation: {
    def: "Two-way step matching preserving observations.",
    example: "Stronger than trace equiv.",
  },
  ZDD: { def: "Zero-suppressed DD for sparse combination sets.", example: "Family algebra ops." },
  "SMT bit-vector": { def: "Word-level theory BV (+ arrays).", example: "Richer than pure SAT." },
  fairness: { def: "Enabled events occur infinitely often.", example: "Liveness for arbiters." },
  "inductive invariant": { def: "I closed under T and avoids Bad.", example: "IC3 strengthens I." },
  "unsat core": { def: "Minimal unsat clause subset.", example: "Explains conflicts." },
  interpolant: { def: "Separator of unsat A∧B for CEGAR.", example: "Abstraction refine." },
};

export function glossaryTermsIn(text: string): { term: string; def: string; example: string }[] {
  const lower = text.toLowerCase();
  const hits: { term: string; def: string; example: string }[] = [];
  for (const [term, entry] of Object.entries(GLOSSARY)) {
    if (lower.includes(term.toLowerCase()))
      hits.push({ term, def: entry.def, example: entry.example ?? "" });
  }
  return hits.slice(0, 4);
}

const GLOSSARY_PT: Record<string, GlossaryEntry> = {
  mux: {
    def: "Multiplexador — desvia uma de várias entradas à saída usando bits de select.",
    example: "2:1: Y = S ? B : A. Select de op da ALU é um mux de unidades de função.",
  },
  "register file": {
    def: "Array de registradores com portas de endereço para leitura/escrita — armazenamento ID/WB da CPU.",
    example: "Portas de leitura rs1/rs2 + write-enable de rd na borda do clock.",
  },
  "one-hot": {
    def: "Codificação em que exatamente um bit é 1; multi-hot costuma ser ilegal em saídas de FSM.",
    example: "Semáforo G,Y,R nunca deve acender duas cores — SAFE monitora isso.",
  },
  "setup time": {
    def: "Os dados devem estar estáveis antes da borda de captura do clock.",
    example: "T_clk ≥ t_clk→q + t_pd + t_setup no caminho mais longo.",
  },
  "clk-to-q": {
    def: "Lei: atraso clk-to-q da borda ativa do clock até a saída válida do flip-flop nas lâmpadas do Dispositivo Vivo.",
    example: "T_clk ≥ t_clk-to-q + t_pd + t_setup no caminho mais longo.",
  },

  "hold time": {
    def: "Os dados devem permanecer estáveis depois da borda de captura do clock.",
    example: "Caminhos rápidos precisam de atraso suficiente para D não correr no próximo flop.",
  },
  hazard: {
    def: "Situação de pipeline em que a próxima instrução depende de dado ainda não pronto.",
    example: "Load-use: lw depois add usando rt precisa de stall ou forward de MEM.",
  },
  forwarding: {
    def: "Caminho de bypass que manda um resultado a um estágio anterior sem esperar WB.",
    example: "Bypass EX/MEM → EX corrige a maioria das dependências ALU→ALU.",
  },
  "critical path": {
    def: "Maior atraso combinacional que limita o período mínimo de clock.",
    example: "CPU single-cycle: clock ≥ instrução mais lenta (muitas vezes load).",
  },
  "write enable": {
    def: "Controle que permite a um registrador ou célula de memória atualizar no clock.",
    example: "Regfile só escreve no WB quando a instrução de fato escreve rd.",
  },
  datapath: {
    def: "Os barramentos e unidades funcionais que movem e transformam dados de instrução.",
    example: "Loop PC → imem → decode → ALU/mem → writeback.",
  },
  uart: {
    def: "Receptor/transmissor assíncrono universal — linha serial com framing start/data/stop.",
    example: "RX amostra num shift register ao ver o start bit.",
  },
  float: {
    def: "Ponto flutuante IEEE empacota sinal, expoente viesado e fração.",
    example: "Comparar padrão de bits como inteiro não é um < de float válido.",
  },
  cla: {
    def: "Somador carry-lookahead — calcula generate/propagate em grupo para encurtar o carry vs ripple.",
    example: "Gi=Ai∧Bi, Pi=Ai⊕Bi; árvore de Cout em vez de ripple bit a bit.",
  },
  metastability: {
    def: "Saída de flop presa entre 0/1 quando dados violam setup/hold — nível digital inválido.",
    example: "Sincronizador de 2 flops: o 1º pode ir meta; o 2º amostra valor assentado.",
  },
  mealy: {
    def: "FSM cujas saídas dependem do estado atual e das entradas atuais.",
    example: "Detector de sequência Y=1 no padrão 10 usa A e o estado anterior.",
  },
  moore: {
    def: "FSM cujas saídas dependem só do estado atual (não das entradas instantâneas).",
    example: "Cores do semáforo decodificadas só de Q1Q0.",
  },
  ripple: {
    def: "Carry (ou enable) em cadeia por bit — atraso cresce com a largura.",
    example: "Somador 4 bits espera cada estágio baixo; CLA encurta o caminho.",
  },
  "noise margin": {
    def: "Folga contra ruído: NMH=VOH−VIH, NML=VIL−VOL.",
    example: "Composição exige VOH do driver ≥ VIH da carga.",
  },
  "priority encoder": {
    def: "Codifica a entrada ativa de maior prioridade em índice binário (+ valid).",
    example: "A ganha de B: Y1=A, Y0=¬A∧B, V=A∨B.",
  },
  pipeline: {
    def: "Divide o trabalho em estágios clockados para subir throughput; latência pode ficar parecida.",
    example: "IF/ID/EX/MEM/WB; hazards pedem stall ou forwarding.",
  },
  branch: {
    def: "Fluxo de controle que pode redirecionar o PC — mux de next-PC escolhe sequencial vs alvo.",
    example: "NEXT = TAKEN ? TGT : PC+4; mispredict custa flush/stall no CPI.",
  },
  axi: {
    def: "Barramento on-chip AMBA AXI: canais separados de endereço/dado com handshake valid/ready e bursts opcionais.",
    example: "O master mantém VALID até READY; READY baixo é backpressure, não erro.",
  },
  jtag: {
    def: "Boundary-scan IEEE 1149.1 (TAP) para deslocar dados de teste nos pinos sem cama de pregos.",
    example:
      "Pinos TAP obrigatórios: TCK, TMS, TDI, TDO (TRST opcional). Scan interno alcança lógica mais profunda.",
  },
  cdc: {
    def: "Clock-domain crossing — mover sinais entre clocks não relacionados arrisca metastabilidade e rasgar multi-bit.",
    example: "Controle 1 bit: sincronizador de 2 flops. Ponteiros multi-bit: Gray + async FIFO.",
  },
  secded: {
    def: "Código ECC que corrige 1 bit e detecta 2 bits em linhas de memória/cache.",
    example:
      "Flip de 1 bit corrige em silêncio; double error incorrigível gera machine check em vez de dado sujo silencioso.",
  },
  noc: {
    def: "Network-on-chip — interconexão em pacotes (muitas vezes mesh) no lugar de barramentos compartilhados em escala.",
    example:
      "Canais virtuais com crédito reduzem head-of-line blocking; curvas ruins podem deadlock sem regras de roteamento.",
  },
  rob: {
    def: "Reorder buffer — rastreia instruções em voo para executar fora de ordem e ainda commit na ordem do programa.",
    example: "Store especulado não pode atualizar memória arquitetural até o ROB fazer commit.",
  },
  mesi: {
    def: "Estados de coerência de cache: Modified, Exclusive, Shared, Invalid.",
    example:
      "Linha dirty write-back está Modified; um snoop pode forçar writeback antes de outro core ler.",
  },
  "ll/sc": {
    def: "Atômicos load-linked / store-conditional: SC só sucede se a linha ficou exclusive desde o LL.",
    example:
      "Loop CAS: LL; calcula; SC — escrita remota no meio faz SC falhar e o loop tenta de novo.",
  },
  prefetch: {
    def: "Busca especulativa de linhas de cache antes do miss de demanda para esconder latência de memória.",
    example:
      "Prefetch de stride ajuda streams; acessos aleatórios podem poluir o cache e gastar banda.",
  },
  simd: {
    def: "Single instruction, multiple data — um opcode dirige várias lanes paralelas (ops vetoriais/packed).",
    example:
      "Unidade 128 bits faz quatro adds de 32 bits; divergência/máscara pode ociar lanes vs quatro ALUs escalares.",
  },
  "async fifo": {
    def: "FIFO com clocks de escrita/leitura diferentes; ponteiros Gray cruzam domínios com segurança.",
    example: "Evita rasgar ponteiro multi-bit que um sync de 2 flops sozinho não resolve.",
  },
  tlb: {
    def: "Translation lookaside buffer — cacheia traduções virtual→física de página.",
    example: "Miss de TLB caminha page tables antes da cache de dados completar o acesso.",
  },
  dma: {
    def: "Direct memory access — motor de dispositivo move blocos sem load/store da CPU por palavra.",
    example: "CPU programa descritores; DMA escreve DRAM enquanto o core segue outro trabalho.",
  },
  "branch predictor": {
    def: "Palpite de hardware da direção/alvo do branch para o pipe buscar antes de resolver.",
    example:
      "Contadores saturantes de 2 bits; mispredict faz flush de ops mais jovens e custa CPI.",
  },
  "write-through": {
    def: "Política de escrita de cache que atualiza a memória inferior a cada store hit (muitas vezes sem dirty bit).",
    example: "Coerência mais simples, mais tráfego de memória que write-back com linhas dirty.",
  },
  superscalar: {
    def: "Largura de issue >1 — várias ops independentes podem começar no mesmo ciclo.",
    example: "Dual-issue precisa de rename e ALUs suficientes ou sofre stall estrutural.",
  },
  "store buffer": {
    def: "Fila de stores retiradas esperando atualizar cache/memória para o core continuar executando.",
    example:
      "Um core pode fazer forward do próprio store buffer antes de outro core enxergar a escrita.",
  },
  "memory fence": {
    def: "Barreira que restringe reordenação/visibilidade de loads e stores ao redor dela.",
    example:
      "Store release / fence garante que escritas anteriores fiquem visíveis antes da flag de unlock.",
  },
  iommu: {
    def: "I/O memory management unit — traduz e protege endereços DMA de dispositivos como uma MMU da CPU para devices não confiáveis.",
    example:
      "Sem IOMMU, uma NIC maliciosa pode fazer DMA em qualquer página física; com ela, só I/O VAs mapeados são alcançáveis.",
  },
  pll: {
    def: "Phase-locked loop — gera clock de frequência mais alta estável e travado a uma referência.",
    example:
      "Ref 100 MHz ×10 no feedback → 1 GHz; unlock/jitter pode corromper domínios síncronos.",
  },
  virtio: {
    def: "Padrão de I/O paravirtual: rings compartilhados + notificações entre guest e device/backend.",
    example:
      "Guest acorda o device; MSI acorda o driver para colher descritores used em vez de polling apertado.",
  },
  watchdog: {
    def: "Timer que reseta ou interrompe o sistema a menos que software saudável dê kick periodicamente.",
    example: "Core travado que não roda o kick dispara o watchdog e força recuperação.",
  },
  pcie: {
    def: "Interconexão serial PCI Express com protocolo em camadas, créditos e semântica de completion.",
    example:
      "Writes posted não precisam de completion; reads non-posted esperam um TLP de completion.",
  },
  numa: {
    def: "Non-uniform memory access — latência/banda de memória depende de qual socket é dono da DRAM.",
    example:
      "First-touch coloca páginas no nó que primeiro escreve; placement errado força hops remotos.",
  },
  dvfs: {
    def: "Dynamic voltage and frequency scaling — troca desempenho por potência movendo pontos V/f.",
    example: "Subir f antes de V assentar pode violar timing; limites térmicos ainda capam turbo.",
  },
  rowhammer: {
    def: "Erro de distúrbio em DRAM em que ativar uma linha repetidamente flipa bits em linhas vizinhas.",
    example:
      "Mitigações TRR/refresh e ECC reduzem risco; hammers multi-bit ainda podem vencer SECDED.",
  },
  apb: {
    def: "AMBA Peripheral Bus — barramento simples de baixa banda estilo CSR, muitas vezes bridged de AXI/AHB.",
    example:
      "Fases setup/enable do APB fecham timing mais fácil que um manager AXI completo na folha.",
  },
  "wallace tree": {
    def: "Árvore de compressão de produtos parciais com CSAs antes de um CPA final.",
    example: "Corta profundidade CSA vs multiply em array; o CPA final ainda domina o atraso.",
  },
  "tlb shootdown": {
    def: "Invalidação entre cores de entradas TLB velhas após mudanças na page table.",
    example: "OS manda IPIs para cores remotos largarem traduções antigas antes de reusar o frame.",
  },
  "write combining": {
    def: "Bufferizar/coalescer stores em memória WC ou MMIO para reduzir transações no barramento.",
    example:
      "Uma fence descarrega buffers WC para a ordem visível ao device bater com a intenção do programa.",
  },
  "interrupt latency": {
    def: "Atraso da asserção da interrupção até o handler fazer trabalho útil.",
    example:
      "Pipelines profundos, masking e empilhamento de prioridade esticam a latência de IRQ no pior caso.",
  },
  "brown-out": {
    def: "Queda de tensão de alimentação abaixo do limiar confiável; detectores podem forçar reset.",
    example: "Após evento BOD, trate conteúdo SRAM/FF como suspeito até reinicializar.",
  },
  "speculative store bypass": {
    def: "Otimização de microarch que permite loads mais jovens usarem valores de stores ainda não retiradas.",
    example:
      "SSB pode criar canais estilo spectre; SSBD/barriers restringem forwarding especulativo.",
  },
  "load buffer": {
    def: "Estrutura que rastreia loads em voo para ordenação, forwarding e checagem de violação.",
    example: "Load jovem que executou antes de store conflituosa mais velha é squashed e replayed.",
  },
  "barrel shifter": {
    def: "Rede de mux de profundidade log que desloca qualquer distância em O(log n) estágios.",
    example: "Arithmetic right shift replica o bit de sinal; logical preenche zeros.",
  },
  meltdown: {
    def: "Classe de ataque de execução transitória em que loads com fault ainda deixam estado microarch dependente de segredo.",
    example:
      "Código user pode medir cache de dados de kernel tocados na janela especulativa com fault.",
  },
  retpoline: {
    def: "Construção de software que prende especulação de branch indireto numa sequência de return controlada.",
    example:
      "Limita gadgets Spectre-v2 de poisoning de BTB com algum custo em indirect calls quentes.",
  },
  "page fault": {
    def: "Trap quando um acesso à memória não tem tradução válida ou viola permissões.",
    example:
      "Kernel salva PC/endereço do fault, corrige o mapping ou mata o processo, então retoma.",
  },
  spectre: {
    def: "Família de ataques de execução especulativa que vazam via canais laterais microarch após misprediction.",
    example: "Spectre-v1: bounds check mal previsto + fill de cache dependente de segredo.",
  },
  asid: {
    def: "Identificador de espaço de endereços que tagueia entradas TLB para context switch sem flush total.",
    example: "Unmap ainda exige shootdown no ASID certo para não reusar tags velhas.",
  },
  popcount: {
    def: "Population count — número de bits 1 numa palavra; muitas vezes árvore SWAR ou opcode da ISA.",
    example: "Cardinalidade de bitset e alguns loops de Hamming weight usam popcount pesado.",
  },
  "shadow stack": {
    def: "Stack secundária de return addresses checada pela CPU para derrotar muitos ataques ROP.",
    example:
      "CET verifica alvos de RET na shadow stack mesmo se a stack principal estiver corrompida.",
  },
  ibrs: {
    def: "Indirect Branch Restricted Speculation — modo de hardware que limita uso de BTB entre contextos.",
    example:
      "IBRS/STIBP reduzem poisoning sibling/kernel de preditores indiretos com algum custo de throughput.",
  },
  clz: {
    def: "Count leading zeros — acha a posição do bit 1 mais alto; alimenta normalize e caminhos de prioridade.",
    example: "Normalize de FP e alguns early-outs de divisão inteira começam do CLZ da magnitude.",
  },
  cxl: {
    def: "Compute Express Link — protocolos cache/mem sobre camada física estilo PCIe para devices/memória anexos.",
    example: "CXL.mem expõe memória load/store com latência/coerência diferentes de DIMMs locais.",
  },
  hbm: {
    def: "High Bandwidth Memory — DRAM empilhada perto do die com banda muito alta e capacidade modesta.",
    example: "Padrões stream/tiled alimentam HBM; tráfego aleatório fino pode desperdiçar banda.",
  },
  ptp: {
    def: "Precision Time Protocol (IEEE 1588) para sync de clock sub-microsegundo em rede de pacotes.",
    example:
      "Timestamping em hardware perto do PHY e correções de residence-time no switch apertam o erro de sync.",
  },
  ucie: {
    def: "Universal Chiplet Interconnect Express — padrão PHY/protocolo die-to-die para pacotes multi-chip.",
    example:
      "Links short-reach on-package vencem caminhos long-reach com retimer em latência; lanes de reparo sobem yield.",
  },
  enclave: {
    def: "Ambiente de execução isolado em hardware que sela segredos do OS/hypervisor rico.",
    example:
      "Partes remotas exigem attestation antes de confiar no resultado; side channels podem restar.",
  },
  "transactional memory": {
    def: "Mecanismo hardware/software que faz commit atômico de uma região ou aborta em conflito/capacidade.",
    example:
      "Aborts HTM/RTM forçam fallback com lock; I/O dentro de transações costuma ser proibido.",
  },
  cheri: {
    def: "Hardware de capability que marca bounds/permissões de ponteiro para inteiros forjados não dereferenciar.",
    example:
      "Cast integer→pointer sem tag válida falha; para muitos bugs de spatial memory safety.",
  },
  "row buffer": {
    def: "Conteúdo sense-amp da row DRAM aberta; hits são baratos até outra row forçar precharge/activate.",
    example:
      "Open-page favorece localidade; closed-page pode cortar thrash de conflito em tráfego aleatório.",
  },
  serdes: {
    def: "Serializer/deserializer para links multi-Gb/s com clock recovery embutido e equalização.",
    example: "CTLE/DFE abrem o eye; CRC/FEC ainda pegam bit errors residuais que o eye esconde.",
  },
  scrub: {
    def: "Varredura em background da memória que lê/corrige linhas com ECC antes de acumular multi-bit.",
    example:
      "Patrol scrub rouba um pouco de banda de DRAM para subir resiliência a soft error em grande capacidade.",
  },
  "cache coloring": {
    def: "Técnica de OS que escolhe cores de página física para páginas quentes não thrasharem os mesmos sets de cache.",
    example: "Conflict misses caem quando o alocador espalha páginas pelos bits de índice.",
  },
  nmi: {
    def: "Non-maskable interrupt — evento de alta prioridade que ignora máscaras comuns de IRQ.",
    example: "Handlers RAS de firmware usam NMI/SMI que o OS não desliga à toa.",
  },
  gddr: {
    def: "Graphics DDR — DRAM de alta banda otimizada para streaming mais do que baixa latência de CPU.",
    example: "Ótima para bursts GPU/AI; mau default para working sets de CPU com pointer-chasing.",
  },
  lfsr: {
    def: "Linear-feedback shift register que gera sequências pseudo-aleatórias longas com estado compacto.",
    example: "Padrões BIST e scramblers de link; taps ruins colapsam o período da sequência.",
  },
  "scan chain": {
    def: "Caminho DFT que desloca valores por flops costurados para ATPG controlar/observar estado interno.",
    example:
      "Full-scan sobe cobertura stuck-at; scan-enable e power de shift são custos de design.",
  },
  "power gating": {
    def: "Desligar alimentação de blocos ociosos para cortar leakage, com isolation/retention nas bordas.",
    example:
      "Latência de wake-up e flops de retention dominam orçamentos de power island interativos.",
  },
  virtqueue: {
    def: "Ring de descritores virtio compartilhado entre driver guest e device/backend.",
    example:
      "Updates de índices available/used precisam de barreiras; nunca reutilize cedo um descritor do device.",
  },
  mbist: {
    def: "Memory built-in self-test — controladores on-die rodam algoritmos march em SRAM/DRAM.",
    example: "MBIST at-speed pega faults de transition/coupling que padrões scan lentos perdem.",
  },
  watchpoint: {
    def: "Trap de debug em acesso a endereço/faixa programada sem single-step de cada instrução.",
    example:
      "Slots de watchpoint em hardware são finitos; excesso cai para checagens lentas em software.",
  },
  credit: {
    def: "Token de flow control que representa espaço livre de buffer no receptor num link ou caminho e2e.",
    example:
      "Créditos perdidos podem deadlockar um canal até um protocolo de recovery/replay restaurar a conta.",
  },
  "head-of-line": {
    def: "Patologia de fila em que um pacote bloqueado na cabeça trava tráfego não relacionado atrás.",
    example:
      "Virtual channels / VOQs deixam outros fluxos contornar um HOL preso rumo a saídas livres.",
  },
  "cut-through": {
    def: "Modo de switching que começa a encaminhar antes do frame inteiro ser bufferizado e checado.",
    example:
      "Menor latência que store-and-forward, mas frames ruins podem propagar antes do CRC falhar.",
  },
  iddq: {
    def: "Teste de corrente quiescente que procura leakage anormal de bridging/curtos em dies CMOS.",
    example: "Leakage em nanômetros sobe o piso de ruído do IDDQ; costuma ir com LBIST/ATPG.",
  },
  wormhole: {
    def: "Switching que faz pipeline de flits do pacote entre routers sem montar o pacote inteiro em cada hop.",
    example:
      "Baixa latência por hop; esperas cíclicas de buffer ainda podem deadlockar sem escape.",
  },
  "xy routing": {
    def: "Roteamento mesh por ordem de dimensão que percorre X depois Y (ou similar) sob restrições de curva.",
    example:
      "Proibições do turn-model quebram ciclos de dependência; rotas adaptativas podem precisar de escape VCs.",
  },
  "token bucket": {
    def: "Shaper de tráfego que mede taxa média e permite bursts limitados via tokens acumulados.",
    example:
      "Molda fluxos a um contrato; links downstream oversubscribed ainda adicionam atraso de fila.",
  },
  rdma: {
    def: "Remote direct memory access — NIC move dados de/para memória remota com CPU mínima no host.",
    example:
      "Doorbells/completions ainda sincronizam; memory regions stale após deregister são perigosas.",
  },
  ecmp: {
    def: "Roteamento multipath de custo igual que espalha fluxos em links paralelos, em geral por hash.",
    example:
      "Hash per-flow evita reorder TCP; elephants ainda podem aquecer um único membro do grupo.",
  },
  "optical link": {
    def: "Interconexão em fibra com conversão E/O, muitas vezes com DSP/retimers e FEC forte em alto baud.",
    example: "Maior reach que cobre; latência de conversão/DSP e overhead de FEC sobem com a taxa.",
  },
  aba: {
    def: "Bug lock-free em que um CAS sucede porque o endereço foi reusado após free, escondendo mudanças no meio.",
    example: "Hazard pointers, epochs ou tags de ponteiro param ABA em loops CAS de freelist.",
  },
  crc: {
    def: "Cyclic redundancy check — resto polinomial para detectar (nem sempre corrigir) erros de bit.",
    example: "LFSRs em streaming calculam CRC no fio; mais forte que parity contra burst errors.",
  },
  "gray code": {
    def: "Codificação em que valores adjacentes diferem por um bit — mais segura em amostragem assíncrona.",
    example: "FIFOs dual-clock codificam ponteiros R/W em Gray antes de cruzar domínios.",
  },
  "thermometer code": {
    def: "Código unário com as primeiras k linhas ativas para o inteiro k; comum em flash ADCs.",
    example: "Bubble errors precisam ser limpos antes da conversão thermometer→binário.",
  },
  "prefix adder": {
    def: "Rede de carry parallel-prefix (Kogge–Stone, Brent–Kung, …) feita de células generate/propagate.",
    example:
      "Prefixes densos cortam profundidade lógica mas sobem fio/área; a soma final ainda precisa de XOR com carry.",
  },
  "valiant routing": {
    def: "Roteamento aleatorizado em duas fases via nó intermediário para balancear tráfego adversarial.",
    example: "Espalha congestão melhor que XY mínimo ao custo de caminhos mais longos.",
  },
  "multicycle path": {
    def: "Exceção de timing que permite N ciclos entre launch e capture num caminho lento.",
    example:
      "Multicycle SDC ainda precisa alinhar bordas launch/capture; false_path pode esconder bugs reais.",
  },
  "async reset": {
    def: "Reset amostrado de forma assíncrona no assert; no deassert costuma sincronizar para evitar recovery/removal.",
    example:
      "Cadeias sincronizadoras só liberam reset depois que flops veem deassert estável no clock.",
  },
  "glitch-free clock mux": {
    def: "Célula de troca de clock que evita pulsos curtos quando o select muda entre fontes.",
    example:
      "Clock gates/muxes integrados qualificam enables para flops a jusante nunca verem borda parcial.",
  },
  "useful skew": {
    def: "Deslocamento intencional de borda de clock que empresta tempo a um caminho de dados lento (setup) e exige rechecagem de hold.",
    example:
      "Capture tarde ajuda combo longa; hold no mesmo par de bordas pode falhar se o skew for excessivo.",
  },
  ocv: {
    def: "Derates de timing por on-chip variation que modelam mismatch local de processo/tensão/temperatura.",
    example:
      "OCV aperta margens além do STA nominal; CRPR remove pessimismo contado em dobro no clock compartilhado.",
  },
  "generated clock": {
    def: "Clock SDC definido como função de um clock source (divisor, PLL, derivado muxado).",
    example:
      "Tools precisam da relação de bordas com a source; clock groups async cortam timing entre domínios não relacionados.",
  },
  tomasulo: {
    def: "Escalonamento dinâmico com reservation stations e CDB broadcastando resultados com tag.",
    example: "Rename via tags elimina WAR/WAW; RAW verdadeiro ainda espera a unidade produtora.",
  },
  scoreboard: {
    def: "Tabela central que rastreia unidades/registradores busy para issue in-order com stalls de hazard.",
    example: "Diferente de Tomasulo, sem tags/CDB distribuídos; RAW costuma forçar stall completo.",
  },
  "register renaming": {
    def: "Mapeamento de registradores arquiteturais para um arquivo físico maior para remover dependências falsas.",
    example:
      "Free list cheia faz stall de rename; retirement do ROB devolve regs físicos à free list.",
  },
  "precise exception": {
    def: "Modelo de exceção em que ops mais velhas parecem completas e as mais jovens não iniciadas no PC do fault.",
    example:
      "Commit in-order do ROB permite restart; escritas cedo na memória quebram precisão se não bufferizadas.",
  },
  "load-store queue": {
    def: "Estrutura que ordena ops de memória, permitindo forward store→load e detecção de violação.",
    example:
      "Endereços de store desconhecidos podem bloquear ou especular loads; violações fazem replay do load.",
  },
  "return stack": {
    def: "Pilha preditora de endereços de return para pares CALL/RET, separada do BTB geral.",
    example:
      "Calls aninhados empilham/desempilham a RAS; recovery de wrong-path desfaz pushes especulativos.",
  },
  "uop cache": {
    def: "Cache de micro-ops já decodificadas que pode contornar o decoder legado em caminhos quentes.",
    example:
      "Misses recarregam do decoder; expansão/fusão de macro-ops x86 pressiona a capacidade da uop cache.",
  },
  "issue width": {
    def: "Número máximo de ops independentes que a máquina pode renomear/issuar num ciclo.",
    example: "Um core 4-wide ainda vê IPC < 4 por dependências e limites estruturais de FU.",
  },
  "wake and select": {
    def: "Estágios do scheduler que marcam ops ready quando operandos chegam e escolhem entre ready sob portas limitadas.",
    example:
      "Fanout de wake-up é pesado em fio; select arbitra quando o número de ready excede as portas.",
  },
  pfc: {
    def: "Priority Flow Control — frames de pause por prioridade para classes Ethernet lossless.",
    example:
      "PFC pode espalhar congestão via pause HOL; marcas ECN costumam ser mais seguras se loss é OK.",
  },
  "macro-fusion": {
    def: "Combinação no front-end de um compare/test com o branch condicional seguinte numa só uop.",
    example: "Pares cmp/jcc costumam macro-fundir, economizando banda de decode/issue no x86.",
  },
  "fetch width": {
    def: "Bytes ou instruções que o front end pode puxar da I-cache/uop cache a cada ciclo.",
    example: "Fetch largo ainda passa fome se branches, misses ou decode limitam o pipe.",
  },
  "loop stream detector": {
    def: "Hardware que trava um loop pequeno decodificado num buffer e faz replay sem re-fetch.",
    example:
      "LSD economiza power de front-end em loops apertados até call/muitas uops desqualificarem.",
  },
  "harvard architecture": {
    def: "Organização de máquina com memórias/caminhos separados de instrução e dados.",
    example: "Muitos MCUs usam Harvard para fetch e acesso a dados em paralelo.",
  },
  endianness: {
    def: "Ordem de bytes de valores multi-byte na memória — little vs big endian.",
    example: "Protocolos de rede costumam fixar big-endian; mismatch corrompe campos multi-byte.",
  },
  "calling convention": {
    def: "Regras de ABI para regs de argumento, conjuntos caller-/callee-saved e layout de stack frame.",
    example:
      "Leaf functions podem pular saves; frames devem preservar return address/FP conforme a ABI.",
  },
  "fixed-point": {
    def: "Formato numérico com ponto binário implícito separando bits inteiros e fracionários (ex. Qm.n).",
    example:
      "Multiplies DSP alargam e depois rescalam; casts saturantes fazem clamp em vez de wrap.",
  },
  "round-to-even": {
    def: "Arredondamento padrão IEEE-754: empates vão para o bit menos significativo par mais próximo.",
    example: "Evita viés sistemático para cima do always-round-away-from-zero em empates.",
  },
  "saturating arithmetic": {
    def: "Aritmética que faz clamp do resultado no min/max representável no overflow em vez de wrap.",
    example: "Caminhos de áudio preferem saturação para evitar clicks duros de wrap-around.",
  },
  mesochronous: {
    def: "Domínios de clock com a mesma frequência mas offset de fase desconhecido/constante.",
    example:
      "Links mesochronous costumam usar FIFOs tolerantes a fase ou delay calibrado em vez de CDC async completo.",
  },
  MTBF: {
    def: "Mean time between failures — em sincronizadores, quanto tempo até metastabilidade escapar de forma não confiável.",
    example:
      "Uma cadeia 2-FF multiplica o MTBF; clocks mais rápidos ou toggle alto podem precisar de mais estágios ou async FIFO.",
  },
  "row hammer": {
    def: "Erro de disturb em DRAM onde martelar uma linha vaza carga das linhas vizinhas.",
    example:
      "Targeted row refresh (TRR) e refresh mais agressivo mitigam row hammer; flash precisa de wear-leveling.",
  },
  "wear-leveling": {
    def: "Gestão de mídia que espalha writes para nenhuma célula flash/NVDIMM atingir endurance cedo.",
    example:
      "Diferente do refresh de DRAM, mídia persistente precisa de wear-leveling e muitas vezes flush/fence explícito.",
  },
  "injection limit": {
    def: "Teto de quão rápido um nó pode injetar pacotes na rede para proteger fairness sob congestionamento.",
    example:
      "Baldes de crédito/token limitam endpoints quentes para um fluxo não matar a mesh de fome.",
  },
  "escape path": {
    def: "Subconjunto livre de deadlock de rotas ou VCs para o qual o tráfego adaptativo pode cair.",
    example:
      "Turn models west-first mantêm o subnetwork de escape acíclico permitindo atalhos adaptativos.",
  },
  "carry-select": {
    def: "Somador que calcula em paralelo somas Cin=0 e Cin=1 e faz mux no carry real.",
    example:
      "Mais área que ripple; menos delay em larguras médias antes de CLA/prefix completo vencer.",
  },
  "Han-Carlson": {
    def: "Família de prefix adder esparso entre a densidade Kogge-Stone e a esparsidade Brent-Kung.",
    example:
      "Menos fios longos que Kogge-Stone com custo moderado de profundidade vs prefixes mais densos.",
  },
  "residue number system": {
    def: "Representação de inteiros como resíduos módulo um conjunto de módulos coprimos, permitindo aritmética em canais paralelos.",
    example:
      "Canais de add/multiply rodam independentes; compare e divisão costumam precisar de conversão inversa.",
  },
  "NoC QoS": {
    def: "Controles de qualidade de serviço (prioridade, VCs reservados, aging) que limitam latência de tráfego crítico.",
    example: "Preempção por prioridade sem aging pode matar de fome flits best-effort sob carga.",
  },
  "store-to-load forwarding": {
    def: "Encaminhar dados de store a um load mais jovem dependente quando o LSQ prova o mesmo endereço, evitando ida à cache.",
    example:
      "Endereços de store desconhecidos bloqueiam forward seguro e podem forçar replay do load após desambiguação.",
  },
  "hybrid branch predictor": {
    def: "Preditor que mistura histórico local e global (muitas vezes com chooser), às vezes com pesos de perceptron.",
    example:
      "Preditores tournament escolhem o melhor entre local e global por branch para cortar mispredicts por aliasing.",
  },
  MMIO: {
    def: "Memory-mapped I/O — registradores de device acessados com loads/stores ordinários no mapa de endereços físicos.",
    example:
      "Drivers usam MMIO uncached/ordered para writes chegarem ao device em ordem de programa sem hits de cache velhos.",
  },
  "value prediction": {
    def: "Especular o resultado de dados de uma instrução para liberar trabalho dependente antes do valor verdadeiro.",
    example:
      "Predizer valor de load com alta confiança corta stalls RAW; mispredicts precisam de repair como branches.",
  },
  "scatter-gather": {
    def: "Modo DMA que encadeia vários segmentos de memória não contíguos numa lista de transferência.",
    example:
      "Evita bounce buffers para páginas fragmentadas; IOMMU ainda traduz cada segmento com segurança.",
  },
  "interrupt coalescing": {
    def: "Agrupar vários eventos de completion do device em menos interrupts de CPU.",
    example:
      "Timers de coalesce em NIC sobem throughput sob carga mas adicionam latência ao primeiro pacote do lote.",
  },
  "IR drop": {
    def: "Queda local de tensão de supply pela corrente na resistência da power grid durante switching.",
    example:
      "Toggles simultâneos podem atrasar células o bastante para queimar slack de setup; STA pode cornerar IR drop.",
  },
  "duty-cycle distortion": {
    def: "Desbalanceamento high/low do clock que encurta um meio-ciclo disponível para paths de launch/capture.",
    example:
      "Fase high curta prejudica paths armados naquela borda; correção de duty no PLL devolve margem.",
  },
  "way prediction": {
    def: "Adivinhar qual way da cache dará hit para ler só um array de dados antes das tags terminarem.",
    example:
      "Predicts corretos economizam energia; mispredicts fazem replay da way correta antes de usar o dado.",
  },
  electromigration: {
    def: "Desgaste de reliability do metal onde alta densidade de corrente cria voids/hillocks ao longo da vida.",
    example:
      "Alargue fios, adicione vias e limite densidade de corrente; signoff EM anda com análise de IR drop.",
  },
  "hardware prefetcher": {
    def: "Motor que aprende padrões de miss stream/stride e busca linhas de cache antes da demanda.",
    example: "Over-prefetch desperdiça banda e polui caches; para perto de limites de page/TLB.",
  },
  "trace cache": {
    def: "Cache de traces de uops decodificadas ao longo de paths de controle preditos.",
    example:
      "Evita re-decode x86 em paths quentes; traces terminam em branches taken ou limite de capacidade.",
  },
  "carry-save adder": {
    def: "Forma de somador que mantém vetores de sum e carry separados, adiando o propagate completo até um CPA final.",
    example:
      "Árvores CSA de multiplier comprimem partial products em O(log n) níveis antes de um add carry-propagate.",
  },
  "conditional-sum adder": {
    def: "Somador que pré-computa somas de bloco para Cin=0/1 e seleciona com o carry de entrada verdadeiro.",
    example: "Parente do carry-select; overhead de mux/wiring cresce conforme os blocos alargam.",
  },
  "redundant binary": {
    def: "Conjunto de dígitos com redundância que permite adição carry-free paralela por dígito antes da conversão a binário.",
    example:
      "Útil dentro de multipliers; voltar a two's-complement precisa de um estágio final não redundante.",
  },
  "clock jitter": {
    def: "Variação de curto prazo na borda do clock — period e cycle-to-cycle — que erode margens de setup/hold.",
    example:
      "Period jitter positivo encolhe o ciclo para setup; launch cedo em relação a capture estressa hold.",
  },
  "Booth recoding": {
    def: "Recodificação de bits do multiplicador (ex. modified Booth radix-4) que reduz linhas de partial product via múltiplos com sinal.",
    example: "Corta altura da árvore CSA vs array AND ingênuo ao custo de recoder e muxes −1/−2×.",
  },
  roofline: {
    def: "Modelo de performance que plota flops atingíveis vs intensidade operacional contra tetos de compute e bandwidth.",
    example:
      "Kernels memory-bound ficam sob a diagonal; subir flops/byte (reuso) desliza em direção ao teto de compute.",
  },
  "directory coherence": {
    def: "Coerência de cache que rastreia sharers num diretório em vez de broadcast de snoops a todas as caches.",
    example:
      "Escala além de snoop em barramento; paga armazenamento de diretório e latência de lookup em misses.",
  },
  "false sharing": {
    def: "Bug de performance onde writes não relacionados compartilham uma cache line e forçam tráfego de coerência.",
    example:
      "Faça pad/align de campos per-core para cada um ter sua line; coerência ainda age na line inteira.",
  },
  SIMT: {
    def: "Execução single-instruction multiple-thread — warps/wavefronts compartilham um PC em lockstep.",
    example:
      "Divergência de branch serializa paths; endereços coalescidos mantêm loads de warp eficientes.",
  },
  "systolic array": {
    def: "Grade de PEs com fluxo rítmico de dados que reutiliza operandos em ops densas como matmul.",
    example:
      "Pipelines estilo tensor-core cortam tráfego de memória; tiling precisa casar com a geometria do array.",
  },
  flit: {
    def: "Flow-control digit — fragmento de pacote que routers wormhole encaminham independentemente.",
    example: "Head flits carregam info de rota; body/tail seguem o caminho reservado.",
  },
  "virtual cut-through": {
    def: "Modo de switching que pode encaminhar após o header quando há espaço de buffer downstream para o pacote.",
    example:
      "Menor latência que store-and-forward; mais hold de buffer que wormhole puro por flit.",
  },
  "dimension-order routing": {
    def: "Roteamento livre de deadlock em mesh que termina uma dimensão antes da próxima (ex. XY).",
    example:
      "Simples e acíclico em canais; menos adaptativo a congestionamento que rotas fully adaptive com turn model.",
  },
  TSO: {
    def: "Total Store Order — modelo de memória que permite reorder store→load preservando store→store e ordem de loads.",
    example:
      "x86 é TSO-like; muitos programas pulam fences que ISAs RMO mais fracas ainda precisam para MMIO.",
  },
  "Dadda tree": {
    def: "Árvore de redução de partial products com compressors CSA e schedule de altura mínima (prima de Wallace).",
    example:
      "Menos estágios de compressor que redução ingênua; um CPA final ainda produz o produto binário.",
  },
  "Baugh-Wooley": {
    def: "Organização de array-multiplier signed que posiciona partial products complementados para operandos two's-complement.",
    example:
      "Diferente de arrays AND unsigned, bits de sinal adicionam correções ponderadas antes da redução CSA.",
  },
  "release-acquire": {
    def: "Par de ordens de memória: release publica writes anteriores; acquire as observa em sync com esse release.",
    example:
      "Unlock de mutex é store release; lock é load/RMW acquire para a critical section ficar visível.",
  },
  "sequential consistency": {
    def: "Ordem atômica comum mais forte — todas as ops seq-cst aparecem numa única ordem total global.",
    example:
      "Seq-cst é mais simples de raciocinar mas costuma precisar de fences mais pesadas que release/acquire.",
  },
  "array multiplier": {
    def: "Multiplier unsigned que forma partial products com ANDs e soma rows deslocadas (baseline de ensino).",
    example: "Simples mas mais alto/mais área que Booth recoding mais árvores de redução CSA.",
  },
  MFENCE: {
    def: "Fence completa de memória x86 que ordena loads e stores através da barreira (LFENCE/SFENCE são unilaterais).",
    example:
      "Mesmo no x86 TSO-like, algumas sequências MMIO/driver ainda precisam de MFENCE ou ops locked para drenar tudo.",
  },
  "dark silicon": {
    def: "Fração do chip que precisa ficar off ou underclock porque orçamentos de potência/térmica proíbem atividade total.",
    example:
      "Power wall impulsiona especialização, DVFS e power gating em vez de all-cores-max-GHz.",
  },
  "clock gating": {
    def: "Parar clocks de elementos sequenciais ociosos para economizar potência dinâmica.",
    example:
      "Enables com glitch arriscam corrupção; ICG/enables com latch são o estilo seguro usual.",
  },
  "Amdahl's law": {
    def: "Limite de speedup pela fração serial: 1 / ((1−p) + p/s) conforme o speedup paralelo s cresce.",
    example:
      "Mesmo speedup paralelo infinito não passa de 1/(1−p); Gustafson escala o trabalho paralelo com os cores.",
  },
  "Little's law": {
    def: "L = λW — itens médios num sistema estável = taxa de chegada × tempo médio no sistema.",
    example:
      "Ocupação de buffer NoC ≈ taxa de injeção × latência enquanto a rede permanece estável.",
  },
  "pipeline bubble": {
    def: "Slot nop/stall inserido que mantém a ordem do pipe quando um hazard ainda não pode avançar.",
    example:
      "Load-use sem forwarding, ou refill após mispredict de branch, aparece como bubbles no pipe.",
  },
  "Quine-McCluskey": {
    def: "Minimização booleana tabular que enumera prime implicants e seleciona uma cobertura mínima.",
    example:
      "Escala além de K-maps manuais mas ainda é exponencial em variáveis; primes essenciais entram na cobertura.",
  },
  "static-1 hazard": {
    def: "Glitch momentâneo a 0 numa saída que deveria permanecer 1 durante mudança de uma entrada.",
    example: "Adicione um produto consensus para dois cubos se sobreporem na transição.",
  },
  "odd-even turn model": {
    def: "Regras de turn adaptativas em mesh que diferem em colunas ímpares/pares para manter dependências de canal acíclicas.",
    example:
      "Mais escolhas de path que XY puro, ainda proibindo turns que fecham ciclos de dependência.",
  },
  "state minimization": {
    def: "Fundir estados equivalentes de FSM que compartilham saídas e classes de sucessores equivalentes.",
    example:
      "Implication charts acham pares para fundir, cortando flip-flops e portas de next-state.",
  },
  "critical race": {
    def: "Race em FSM async em que o próximo estado estável depende de qual variável de estado vence a transição.",
    example:
      "Encodings one-hot ou adjacentes com cuidado evitam mudanças multi-bit simultâneas em fundamental mode.",
  },
  MESI: {
    def: "Protocolo de coerência por snoop com estados de line Modified, Exclusive, Shared, Invalid.",
    example:
      "Uma line shared invalida no write de outro core; MOESI Owned permite dirty sharing sem writeback imediato.",
  },
  "domino logic": {
    def: "Estilo CMOS dinâmico: pré-carrega um nó dinâmico e depois avalia por um stack nMOS, muitas vezes com keeper.",
    example:
      "Charge sharing no evaluate pode derrubar o nó dinâmico; keepers restauram níveis contra leakage.",
  },
  "pseudo-nMOS": {
    def: "Porta ratioed com pull-up pMOS fraco sempre on lutando contra uma rede pull-down nMOS.",
    example:
      "Menos transistores que CMOS complementar, mas corrente estática quando a saída é forçada low.",
  },
  "Mealy machine": {
    def: "FSM cujas saídas podem depender do estado atual e das entradas atuais (vs Moore: só estado).",
    example:
      "Mealy pode reagir um ciclo antes; saídas Moore mudam só em transições de estado, em geral mais limpas.",
  },
  "write-back": {
    def: "Política de write de cache que atualiza a line na cache e escreve na memória só na eviction (muitas vezes com dirty bit).",
    example:
      "Corta tráfego DRAM repetido vs write-through; coerência precisa rastrear ownership dirty.",
  },
  "inclusive cache": {
    def: "Conteúdo da cache de nível inferior é subset de um nível superior (ex. L1 ⊆ L2).",
    example:
      "Inclusion simplifica snoop filtering; designs exclusive liberam capacidade evitando duplicatas.",
  },
  "voltage transfer characteristic": {
    def: "Curva Vout vs Vin de uma porta; lógica restoring cruza pontos de unity-gain para regenerar níveis.",
    example: "Inversores em cascata puxam entradas mid-level ruidosas de volta aos rails válidos.",
  },
  "victim cache": {
    def: "Cache pequena fully-assoc que guarda lines evicted recentemente para recuperar conflict misses barato.",
    example: "Um conflito ping-pong num L1 low-assoc pode dar hit na victim em vez de ir ao L2.",
  },
  "subthreshold leakage": {
    def: "Corrente off-state do MOSFET abaixo de Vt; sobe com Vt menor e temperatura maior.",
    example:
      "Nós avançados precisam de células HVt, stacking ou power gating para conter potência idle.",
  },
  "body effect": {
    def: "Deslocamento de Vt quando a tensão source-body muda o reverse bias da junção body.",
    example:
      "Stacks nMOS em série atrasam devices de cima quando seus sources sobem acima do body.",
  },
  "logical effort": {
    def: "Framework de sizing/delay de portas: stage effort f = g·h·b com efforts lógico, elétrico e de branching.",
    example:
      "Paths costumam ser mais rápidos quando cada estágio tem effort similar perto do ótimo ~4.",
  },
  "Elmore delay": {
    def: "Estimativa de delay de árvore RC somando cada resistência vezes a capacitância downstream.",
    example:
      "Bound simples de fio/árvore; bufferizar fios longos em segmentos corta o crescimento do Elmore.",
  },
  "Valiant routing": {
    def: "Roteamento oblivious em duas fases via um nó intermediário aleatório antes do destino.",
    example: "Balanceia tráfego adversarial melhor que XY fixo ao custo de hops/latência extras.",
  },
  DIBL: {
    def: "Drain-induced barrier lowering — Vds alto reduz a barreira da source e o Vt efetivo em canais curtos.",
    example: "Piora leakage off-state e Vt roll-off conforme o comprimento de gate encolhe.",
  },
  "skewed-associative cache": {
    def: "Design set-associative que faz hash diferente por way para espalhar conflict misses.",
    example:
      "Duas lines que colidem na way0 podem mapear separado na way1, cortando thrash com algum custo de hash.",
  },
  FO4: {
    def: "Delay de inversor fanout-of-4 — unidade normalizada por processo para comparar delays de circuito.",
    example:
      "Papers de microarquitetura costumam cotar delay de estágio de pipeline em FO4s entre nós de tecnologia.",
  },
  "time borrowing": {
    def: "Usar transparência de latches/pulsos para um estágio lento roubar tempo do próximo ciclo.",
    example:
      "Pulsed latches absorvem lógica desbalanceada mas apertam hold quando o pulso é largo.",
  },
  "source routing": {
    def: "O pacote carrega a sequência explícita de hops/portas em vez de lookups de tabela por router.",
    example:
      "Simplifica switches; headers crescem e paths são mais difíceis de adaptar em redes dinâmicas grandes.",
  },
  "Miller effect": {
    def: "Amplificação da capacitância de feedback (ex. Cgd) pelo ganho do estágio durante swings de tensão.",
    example:
      "Aumenta a carga efetiva no meio da transição em inversores CMOS, esticando delay em estágios de alto ganho.",
  },
  "master-slave flip-flop": {
    def: "Armazenamento edge-triggered a partir de dois latches em série com fases opostas.",
    example:
      "Master amostra enquanto slave segura (e vice-versa), criando uma janela de captura numa só borda.",
  },
  "page table walk": {
    def: "Walk de hardware/OS em page tables multi-nível após TLB miss para calcular PA a partir de VA.",
    example:
      "Árvores multi-nível economizam memória vs mapas flat; ASID/base de page table trocam no context switch.",
  },
  "Karnaugh map": {
    def: "Grade codificada em Gray para minimizar funções booleanas à mão circulando minterms adjacentes.",
    example:
      "Grupos devem inverter um bit por vez; além de ~6 variáveis, métodos tabulares dominam.",
  },
  "FPGA LUT": {
    def: "Célula lógica lookup-table que realiza qualquer função de n entradas a partir de uma truth table programada.",
    example:
      "LUTs SRAM mais bitstream compram flexibilidade ao custo de área/delay vs standard cells ASIC.",
  },
  "Early voltage": {
    def: "Parâmetro que captura ro finito da channel-length modulation em saturação (Ids sobe com Vds).",
    example:
      "Limita ganho intrínseco em analógico; digital ainda trata FETs saturados como switches fortes.",
  },
  microcode: {
    def: "Sequências internas de controle (muitas vezes ROM/WCS) que expandem ops complexas da ISA em passos do datapath.",
    example:
      "Words horizontais são largas/simples; verticais são mais densas com decoder de controle.",
  },
  PLA: {
    def: "Programmable logic array com planos AND e OR programáveis para realizações SOP.",
    example:
      "Mais flexível que a estrutura OR fixa da PAL; historicamente usada em decode e glue logic.",
  },
  "decode ROM": {
    def: "ROM que mapeia opcode/campos para feixes de sinais de controle como alternativa a decode pure hardwired.",
    example:
      "Mais fácil de patchar que gates aleatórias; cores modernas ainda hardwire paths quentes e microcode ops raras.",
  },
  "branch delay slot": {
    def: "Instrução exposta na arquitetura após um branch que sempre executa enquanto o branch resolve.",
    example:
      "Compiladores preenchem com trabalho útil ou nops; pipelines OOO profundos tornaram slots expostos obsoletos.",
  },
  "pipeline interlock": {
    def: "Lógica de stall de hardware que segura issue/execute até o hazard limpar.",
    example:
      "Interlocks load-use pausam dependentes a menos que forwarding entregue o valor a tempo.",
  },
  ECMP: {
    def: "Equal-cost multipath — balanceamento de carga entre múltiplos shortest paths, em geral com hash por fluxo.",
    example:
      "Um fluxo elephant gruda num path; latência desigual entre membros pode reordenar pacotes.",
  },
  "adaptive routing": {
    def: "Roteamento que escolhe entre turns produtivos usando sinais locais de congestionamento em runtime.",
    example:
      "Precisa de subnetwork de escape ou regras de turn para permanecer livre de deadlock sob carga.",
  },
  "memory dependence predictor": {
    def: "Preditor que chuta se um load aliasa um store mais velho para poder fazer issue antes dos endereços resolverem.",
    example: "Predicts corretos liberam ILP; mispredicts forçam replay do load/repair do pipe.",
  },
  BTB: {
    def: "Branch target buffer — cacheia PCs de target preditos para branches e transfers de controle indiretos.",
    example:
      "Jumps indiretos precisam de predição de target; returns costumam usar RAS junto do BTB.",
  },
  "writable control store": {
    def: "Store de microcode/nanocode em RAM que pode ser patchado após a fabricação.",
    example: "Ajuda fixes em campo; produção muitas vezes trava read-only por integridade.",
  },
  Spectre: {
    def: "Classe de ataques que desalinham especulação de controle/dados para segredos afetarem estado microarquitetural (ex. caches).",
    example:
      "Mitigações incluem fencing, retpoline e reduzir preditor compartilhado entre domínios de confiança.",
  },
  "TLB shootdown": {
    def: "Invalidação cross-core de entradas TLB velhas depois que outra CPU muda uma tradução compartilhada.",
    example:
      "Tempestades de IPI doem em sistemas grandes; ASIDs/PCIDs evitam flushes globais a cada switch.",
  },
  "async FIFO": {
    def: "FIFO dual-clock que cruza pointers gray-coded para mover dados multi-bit entre domínios de clock.",
    example:
      "Compares full/empty em cada domínio previnem overflow/underflow sem compartilhar um único clock.",
  },
  "AXI handshake": {
    def: "Protocolo de canal valid/ready: a transferência ocorre só quando ambos estão assertados no mesmo ciclo.",
    example: "Ready low aplica backpressure; valid não deve ser função combo de ready.",
  },
  "2FF synchronizer": {
    def: "Dois flops em série que amostram um bit async para melhorar MTBF contra metastabilidade.",
    example:
      "Serve para controles de 1 bit; barramentos multi-bit precisam de gray coding ou async FIFO.",
  },
  IOMMU: {
    def: "Unidade de gerenciamento de memória de I/O que traduz e protege endereços DMA de devices.",
    example:
      "Impede que uma NIC com bug escreva memória física arbitraria; adiciona custo de I/O TLB.",
  },
  "scatter-gather DMA": {
    def: "DMA que percorre uma lista de descritores de páginas não contíguas em vez de um buffer enorme.",
    example: "Anéis de NIC apontam para muitos sk_buffs pequenos sem forçar RAM física contígua.",
  },
  BHT: {
    def: "Tabela de história de branch com contadores saturantes usada para prever direção de branches condicionais.",
    example:
      "Um contador de 2 bits resiste a um único desfecho incomum melhor que um preditor de 1 bit.",
  },
  "copy-on-write": {
    def: "Compartilhamento de memória em que páginas ficam shared e read-only até um writer fazer fault e ganhar cópia privada.",
    example: "fork() é barato até filho ou pai escrever; então o OS aloca um novo frame.",
  },
  "pipeline hazard": {
    def: "Condição que impede a próxima instrução de executar no seu ciclo de clock designado.",
    example:
      "Data (RAW), control (branches) e structural (conflito de recurso) são as classes clássicas.",
  },
  "RAW hazard": {
    def: "Dependência verdadeira read-after-write: o consumidor precisa esperar o valor do produtor.",
    example: "Forwarding costuma corrigir RAW ALU-para-ALU; load-use ainda precisa de stall.",
  },
  "acquire-release": {
    def: "Par de ordens de memória em que release publica writes anteriores e acquire sincroniza com esse release.",
    example: "Unlock de mutex é release; o próximo lock acquire vê as stores da seção crítica.",
  },
  TAGE: {
    def: "Preditor de branch TAgged GEometric history com múltiplas tabelas em comprimentos de história diferentes.",
    example:
      "Tabelas de história longa pegam branches correlacionados; um preditor base cobre misses cold/partial-tag.",
  },
  "LL/SC": {
    def: "Par load-linked/store-conditional que constrói atomics via reserva em vez de bus lock.",
    example:
      "SC falha se a linha foi escrita (ou perdeu reserva) desde o LL; o software faz retry do loop.",
  },
  AMAT: {
    def: "Tempo médio de acesso à memória = hit time + miss rate × miss penalty.",
    example:
      "Caches multi-level cortam a penalidade; maior associatividade costuma cortar a taxa de miss.",
  },
  VLIW: {
    def: "Arquitetura very long instruction word que emite operações independentes empacotadas pelo compilador.",
    example:
      "VLIW de DSP desloca o scheduling de hazards para o compilador em vez de hardware OOO pesado.",
  },
  "transmission gate": {
    def: "Par CMOS (nMOS+pMOS) que passa 0 e 1 fortes quando habilitado.",
    example: "Melhor full-swing que um pass transistor sozinho; precisa de enables complementares.",
  },
  "Shannon expansion": {
    def: "Decomposição booleana f = x·f_x + x'·f_x' usada para montar estruturas MUX/BDD.",
    example: "Um MUX com select x implementa os dois cofatores nas entradas de dados.",
  },
  "crossbar allocator": {
    def: "Lógica de router que casa virtual channels de input a portas de output através de um crossbar.",
    example:
      "Alocação separável de VC e depois switch; grant especulativo pode esconder latência do alocador.",
  },
  "virtual channel": {
    def: "Múltiplas faixas lógicas com buffers separados compartilhando um link físico.",
    example:
      "VCs reduzem head-of-line blocking e podem oferecer escape paths para liberdade de deadlock.",
  },
  "perceptron predictor": {
    def: "Preditor de branch que aprende um vetor de pesos sobre bits de história de branch.",
    example:
      "Captura correlações lineares mais longas que um contador de 2 bits ao custo de armazenar pesos.",
  },
  RoCC: {
    def: "Interface de acelerador tightly coupled estilo Rocket Custom Coprocessor ao lado de um core.",
    example:
      "Menor latência que um device PCIe, mas ops custom precisam respeitar o pipeline do core.",
  },
  STA: {
    def: "Static timing analysis: verifica paths de setup/hold sem vetores de simulação.",
    example:
      "Slack negativo em um path significa que o endpoint não pode ser garantido no tempo exigido.",
  },
  SDC: {
    def: "Formato Synopsys Design Constraints para clocks, delays de I/O e exceções de timing.",
    example: "set_false_path e set_multicycle_path dizem ao STA quais checks relaxar.",
  },
  CTS: {
    def: "Clock tree synthesis que insere/balanceia buffers para cumprir metas de skew e transição.",
    example: "Hold pós-CTS pode quebrar quando skew real substitui clocks ideais de skew zero.",
  },
  DFT: {
    def: "Técnicas de design for test (scan, compressão, BIST) que melhoram teste de fabricação.",
    example:
      "Scan chains sobem controlabilidade/observabilidade para o ATPG atingir falhas stuck-at.",
  },
  ATPG: {
    def: "Automatic test pattern generation que cria vetores para modelos de falha estrutural.",
    example: "Mira falhas stuck-at ou de transição no netlist com scan inserido.",
  },
  BIST: {
    def: "Hardware de built-in self-test que gera e checa padrões on-chip.",
    example: "Memory BIST varre arrays densos sem enviar cada padrão do ATE.",
  },
  SVA: {
    def: "Linguagem SystemVerilog Assertions para propriedades temporais immediate e concurrent.",
    example: "assert property (@(posedge clk) req |-> ##[1:3] ack);",
  },
  "formal verification": {
    def: "Prova ou falsificação matemática de propriedades, frequentemente via model checking.",
    example:
      "Encontra um counterexample se uma propriedade de safety pode ser violada sob constraints.",
  },
  "equivalence checking": {
    def: "Comparação formal de dois designs (RTL vs netlist ou RTL vs RTL) quanto à equivalência funcional.",
    example:
      "Usado após síntese ou ECO para garantir que o netlist ainda casa com a intenção do RTL.",
  },
  floorplan: {
    def: "Layout físico inicial de blocos/macros que define comprimento de fios e topologia da power grid.",
    example: "Um floorplan ruim força nets críticos longos e corredores congestionados de IR drop.",
  },
  "place and route": {
    def: "Estágio de implementação que posiciona células e roteia metais para realizar a geometria do netlist.",
    example:
      "Hotspots de congestion forçam desvios; timing closure pode redimensionar ou bufferizar paths críticos.",
  },
  DRC: {
    def: "Design rule check que verifica a geometria do layout contra regras de spacing/width/via da foundry.",
    example: "Violações de espaçamento mínimo de metal precisam limpar antes do tapeout.",
  },
  LVS: {
    def: "Layout versus schematic: confere se devices/nets extraídos casam com o netlist pretendido.",
    example:
      "Um device mismatch de LVS significa que os transistors desenhados não são o que RTL/schematic especificou.",
  },
  UPF: {
    def: "Unified Power Format que descreve power domains, isolation, retention e level shifting.",
    example: "Isolation prende saídas para evitar floating quando um domínio está power-gated off.",
  },
  "level shifter": {
    def: "Célula que transfere com segurança um sinal lógico entre domínios de tensão de supply diferentes.",
    example: "Um bloco 0.7V dirigindo um bloco 1.0V precisa de um shifter no cruzamento.",
  },
  UVM: {
    def: "Universal Verification Methodology para testbenches SystemVerilog em camadas e reutilizáveis.",
    example:
      "Agents agrupam sequencer/driver/monitor; scoreboards checam transações do DUT vs o previsto.",
  },
  "functional coverage": {
    def: "Métricas que registram se cenários funcionais especificados foram exercitados na simulação.",
    example:
      "Coverpoints podem ser hit enquanto uma assertion de corner-case ainda falha—ou nunca dispara.",
  },
  "eye diagram": {
    def: "Sobreposição de muitos unit intervals mostrando margem de tensão e timing de um link serial.",
    example:
      "Um eye fechando significa que ISI/jitter comeu a margem de amostragem; EQ pode reabri-lo.",
  },
  CDR: {
    def: "Circuito de clock-data recovery que extrai um clock de amostragem do stream serial de entrada.",
    example: "Longas corridas de bits idênticos empobrecem bordas e podem destravar o CDR.",
  },
  "8b/10b": {
    def: "Line code que mapeia dados de 8 bits para símbolos de 10 bits para DC balance e transições suficientes.",
    example: "Controle de disparity mantém a disparity corrente limitada com ~25% de overhead.",
  },
  "64b/66b": {
    def: "Line code de menor overhead usado em taxas SerDes mais altas com header de sync de 2 bits.",
    example:
      "Cerca de 3% de overhead vs 25% do 8b/10b, dependendo mais de scrambling para transições.",
  },
  PAM4: {
    def: "Modulação por amplitude de pulso de quatro níveis carregando dois bits por símbolo.",
    example:
      "O mesmo baud que NRZ move o dobro dos bits mas encolhe a altura do eye e precisa de melhor SNR/EQ.",
  },
  SECDED: {
    def: "Codificação de correção de erro simples e detecção de erro duplo (frequentemente Hamming estendido).",
    example:
      "ECC de DRAM corrige falhas de 1 bit e sinaliza erro incorrigível em falhas de 2 bits.",
  },
  BER: {
    def: "Bit error rate — fração de bits recebidos incorretamente em uma janela de medição.",
    example:
      "FEC pode cumprir um alvo de BER pós-FEC enquanto o BER raw pré-FEC continua bem mais alto.",
  },
  FPGA: {
    def: "Field-programmable gate array feita de LUTs, FFs e routing programável.",
    example: "Bring-up e re-spin rápidos sem máscara; em geral mais potência que um ASIC afinado.",
  },
  ASIC: {
    def: "Circuito integrado application-specific com função fixa após tapeout.",
    example: "Melhor power/perf/área quando o volume justifica NRE e custo de máscara.",
  },
  "standard cell": {
    def: "Célula lógica pré-desenhada em biblioteca com LEF abstrato e modelos Liberty de timing/power.",
    example: "A síntese mapeia RTL para células estilo NAND2_X1 / DFF_X2 da biblioteca.",
  },
  Liberty: {
    def: "Formato texto de biblioteca de timing/power com tabelas NLDM/CCS sobre slew e load.",
    example:
      "O STA busca o delay da célula a partir da transição de input e da capacitância de output.",
  },
  SPEF: {
    def: "Standard Parasitic Exchange Format com RC extraído dos metais roteados.",
    example: "STA post-route com SPEF é bem mais preciso que wire-load models pré-route.",
  },
  SDF: {
    def: "Standard Delay Format que anota delays de gate/net na simulação gate-level.",
    example: "Sims com SDF back-annotated pegam problemas de hold/setup sob delays reais.",
  },
  BDD: {
    def: "Binary decision diagram — DAG canônico de cofatores de Shannon de uma função booleana.",
    example:
      "A ordem das variáveis pode explodir ou encolher o tamanho do BDD em ordens de magnitude.",
  },
  ILP: {
    def: "Instruction-level parallelism — sobrepor instruções independentes em uma thread.",
    example: "Issue OOO, renaming e pipelines largos exploram ILP dentro de uma janela.",
  },
  MLP: {
    def: "Memory-level parallelism — múltiplos misses outstanding em voo.",
    example: "MSHRs permitem miss-under-miss para um stall não serializar todo o tráfego DRAM.",
  },
  interrupt: {
    def: "Sinal geralmente assíncrono que desvia a CPU para um handler (ex.: IRQ de device).",
    example: "Interrupt de RX da NIC agenda o driver; latência afeta tail latency de pacotes.",
  },
  exception: {
    def: "Transferência de controle síncrona ligada a uma instrução (fault, trap, abort).",
    example: "Page fault e divide-by-zero são exceptions clássicas.",
  },
  "virtual memory": {
    def: "Espaços de endereço por processo via page tables, com TLBs cacheando traduções VPN→PFN.",
    example: "Permissões e ASIDs isolam processos sem flush da TLB inteira a cada switch.",
  },
  syscall: {
    def: "Trap controlado para o kernel pedir um serviço de OS em privilégio maior.",
    example: "read/write entram por um gateway fixo; saltos arbitrários ao kernel são proibidos.",
  },
  "Wallace tree": {
    def: "Organização de multiplicador que comprime partial products com camadas CSA antes de um CPA final.",
    example:
      "Menos delays de gate que um array multiplier puro; a última soma carry-propagate ainda domina.",
  },
  "Kogge-Stone": {
    def: "Somador parallel-prefix com profundidade lógica mínima e maior custo de wiring/fanout.",
    example: "Estágios de prefix O(log n) vs O(n) no ripple-carry.",
  },
  "IEEE-754": {
    def: "Padrão de formatos floating-point binários com expoentes enviesados, NaNs, infinitos e modos de arredondamento.",
    example: "Intercâmbio binary32/binary64; subnormals permitem gradual underflow.",
  },
  FMA: {
    def: "Fused multiply-add que calcula a*b+c com um único arredondamento do intermediário exato.",
    example: "Melhora acurácia vs mul e add separados; precisa de datapath interno largo.",
  },
  "restoring division": {
    def: "Recorrência de dígitos que subtrai o divisor e o soma de volta quando o partial remainder fica negativo.",
    example: "Controle simples; tipicamente muitos ciclos comparado a um multiplicador pipelined.",
  },
  "round-to-nearest-even": {
    def: "Arredondamento default IEEE que desempata ties em direção ao least-significant bit par.",
    example: "Evita deriva sistemática que o round-half-up puro pode introduzir.",
  },
  subnormal: {
    def: "Valores floating-point minúsculos com campo de expoente zero e zeros à esquerda no significando (gradual underflow).",
    example: "Preenchem o buraco entre zero e a menor magnitude normal.",
  },
  EDP: {
    def: "Energy-delay product — métrica conjunta de eficiência energética e performance.",
    example: "Usado quando speedup puro importa menos que joules por tarefa em latência aceitável.",
  },
  "PVT corner": {
    def: "Extremo de process-voltage-temperature usado para limitar signoff de timing e power.",
    example: "SS/low-V/cold costuma estressar setup; FF/high-V/hot pode estressar hold e leakage.",
  },
  AOCV: {
    def: "Derates avançados de variação on-chip que aliviam com a profundidade do path.",
    example: "Menos pessimista que OCV flat em paths longos.",
  },
  FinFET: {
    def: "Transistor multi-gate com canal em forma de fin envolvido pelo gate para controle mais forte.",
    example: "Menor leakage que bulk planar em nós semelhantes; larguras vêm em quanta de fins.",
  },
  yield: {
    def: "Fração de dies fabricados que cumprem specs funcionais/de performance.",
    example:
      "Dies maiores e maior densidade de defeitos reduzem yield; teste/DFT descarta partes ruins.",
  },
  CPI: {
    def: "Clocks per instruction — ciclos médios para completar um fluxo de instruções.",
    example: "CPU time = contagem de instruções × CPI × período de clock.",
  },
  SMT: {
    def: "Simultaneous multithreading — vários contextos de hardware compartilham um core.",
    example: "Esconde latency; pode criar fairness e side-channels.",
  },
  occupancy: {
    def: "Fração dos slots de warp/wavefront de uma GPU ativos em um SM, limitada por registradores e shared mem.",
    example:
      "Maior occupancy pode esconder latência de memória até a pressão de registradores causar spills.",
  },
  "tensor core": {
    def: "Unidade matrix-multiply-accumulate otimizada para tiles GEMM de mixed precision.",
    example:
      "Inputs FP16/BF16 com accumulate de precisão maior sobem throughput vs ALUs FP32 puras.",
  },
  MOESI: {
    def: "Protocolo de coerência de cache que adiciona o estado Owned ao MESI para sharing dirty sem writeback imediato.",
    example:
      "O owner pode fornecer uma linha a sharers enquanto permanece responsável pela cópia dirty.",
  },
  "true sharing": {
    def: "Threads concorrentes acessando de fato a mesma localização de memória.",
    example: "Precisa de sincronização; não se resolve só com padding de cache line.",
  },
  LPDDR: {
    def: "Família DRAM Low-Power Double Data Rate otimizada para energia e packaging mobile.",
    example:
      "Deep power-down e I/O eficiente cortam joules/bit vs DDR de desktop em bandwidth de pico semelhante.",
  },
  chipkill: {
    def: "ECC forte de DRAM que tolera falha de um device/chip inteiro espalhando symbols.",
    example: "Sobrevive a um DRAM x4/x8 morto onde SECDED sozinho levantaria erros incorrigíveis.",
  },
  "STT-MRAM": {
    def: "Spin-transfer torque magnetic RAM — bit cells non-volatile com limites de energia/endurance de write.",
    example:
      "Mantém estado sem energia; writes são mais caros que SRAM, então caches exigem uso cuidadoso.",
  },
  "store-and-forward": {
    def: "Modo de switching que recebe um packet completo antes de encaminhá-lo downstream.",
    example:
      "Maior latência que cut-through, mas pode dropar packets ruins antes de consumir links de saída.",
  },
  "credit-based flow control": {
    def: "Sender rastreia credits de buffer livre downstream e só transmite enquanto restam credits.",
    example:
      "Impede overrun silencioso de buffer; credits perdidos podem stallar um VC para sempre (risco de deadlock).",
  },
  "RowHammer mitigation": {
    def: "Defesas de DRAM (TRR, target row refresh, contagem) contra bit flips induzidos por disturbance.",
    example:
      "ECC ajuda, mas padrões multi-bit de hammer ainda precisam de mitigações baseadas em refresh.",
  },
  "RISC-V": {
    def: "Arquitetura de conjunto de instruções aberta com ISA inteira base pequena e extensões padrão opcionais.",
    example: "Base RV32I mais extensões M/A/C/F/D; só load/store toca memória.",
  },
  RVC: {
    def: "Extensão compressed do RISC-V com encodings de 16 bits para instruções comuns.",
    example: "Melhora densidade de código na I-cache ao custo de um decoder mais complexo.",
  },
  CSR: {
    def: "Control and status register no RISC-V para traps, counters e estado de privilégio.",
    example: "mtvec guarda o vetor de trap; mstatus rastreia enables globais de interrupt.",
  },
  PMP: {
    def: "Physical memory protection — controle de acesso baseado em regiões sobre endereços físicos.",
    example: "Útil em firmware M-mode antes ou ao lado de um OS com memória virtual completa.",
  },
  Yosys: {
    def: "Framework open-source para síntese e otimização lógica de RTL Verilog.",
    example:
      "Emite netlists gate-level para fluxos FPGA ou ASIC; ainda precisa de signoff STA/P&R.",
  },
  Verilator: {
    def: "Ferramenta open que compila SystemVerilog sintetizável em modelos C++ cycle-accurate rápidos.",
    example:
      "Costuma ser bem mais rápida que sim event-driven em SoCs grandes; limitada em alguns constructs de testbench.",
  },
  OpenLane: {
    def: "Fluxo open automatizado RTL-to-GDS frequentemente pareado com o PDK sky130.",
    example:
      "Ótimo para educação e tapeouts em shuttle; o designer ainda dono de constraints e DRC/LVS limpos.",
  },
  Chisel: {
    def: "HDL embutido em Scala que elabora generators em FIRRTL e depois Verilog.",
    example:
      "Cores parametrizáveis (ex.: Rocket) com geração estilo software; debug atravessa Scala+FIRRTL.",
  },
  UART: {
    def: "Universal Asynchronous Receiver/Transmitter — link serial com frames start/stop sem pino de clock compartilhado.",
    example: "Mismatch de baud desloca pontos de amostragem e causa framing errors ou overruns.",
  },
  SPI: {
    def: "Serial Peripheral Interface — clock síncrono do master com MOSI/MISO e chip-select por device.",
    example: "CPOL/CPHA escolhem nível idle do clock e borda de sample; ótimo para flash e ADCs.",
  },
  I2C: {
    def: "Bus multi-drop open-drain Inter-Integrated Circuit com transações endereçadas e bits ACK.",
    example:
      "Dois fios (SDA/SCL) atendem muitos sensores; pull-ups limitam edge rate e velocidade.",
  },
  APB: {
    def: "AMBA Advanced Peripheral Bus — bus simples sem burst para programar registradores.",
    example: "Fases setup e access; engines de DMA costumam ficar em AXI/AHB.",
  },
  TileLink: {
    def: "Interconnect SoC open e cache-coherent usado nos ecossistemas Rocket Chip / Chipyard.",
    example: "Canal A carrega requests; D devolve data/grants; C opcional para probes/releases.",
  },
  "valid/ready": {
    def: "Handshake de dois sinais em que um beat só transfere quando valid e ready estão assertados.",
    example: "Ready low aplica backpressure; regras combo cuidadosas evitam loops combinacionais.",
  },
  PWM: {
    def: "Pulse-width modulation que codifica um valor médio como duty cycle de uma onda quadrada digital.",
    example:
      "Motores e LEDs filtram os pulsos; frequência maior suaviza a saída mas pode cortar resolução de duty.",
  },
  decoder: {
    def: "Bloco combinacional que transforma um código binário em um conjunto one-hot de enables.",
    example: "Um decoder 3-to-8 direciona uma linha de write-enable do register file.",
  },
  "Moore machine": {
    def: "FSM cujas saídas dependem apenas do estado atual.",
    example: "Saídas atualizam nas transições de estado, muitas vezes um ciclo depois da Mealy.",
  },
  "sum of products": {
    def: "Forma booleana que faz OR de termos produto (AND) — cover canônico de dois níveis dos 1s.",
    example: "O OR-plane da PLA soma os minterms do AND-plane.",
  },
  "Johnson counter": {
    def: "Contador twisted ring com feedback invertido do último estágio no primeiro.",
    example: "2n estados distintos a partir de n flip-flops com decode adjacente simples.",
  },
  "parity bit": {
    def: "Bit extra que torna a contagem de 1s par ou ímpar para detecção de erro simples.",
    example: "Árvore XOR sobre um barramento; não pega flips de dois bits que pedem ECC.",
  },
  "Tomasulo algorithm": {
    def: "Esquema de issue out-of-order com reservation stations e common data bus para captura de operandos por tag.",
    example: "Ops emitem quando operandos chegam no CDB mesmo se ops anteriores estão stalled.",
  },
  "reservation station": {
    def: "Entrada bufferizada de op que guarda opcode mais values/tags de operandos até estar pronta para executar.",
    example: "Stations cheias causam stalls estruturais mesmo se a FU está livre.",
  },
  gshare: {
    def: "Preditor de branch que indexa uma pattern history table pelo XOR de PC e história global.",
    example: "Captura branches correlacionados melhor que contadores bimodais só de PC.",
  },
  "tournament predictor": {
    def: "Preditor híbrido com um chooser que seleciona previsões local vs global por branch.",
    example: "O chooser aprende qual sub-preditor foi recentemente mais preciso.",
  },
  "five-stage pipeline": {
    def: "Modelo clássico de ensino de pipeline RISC IF-ID-EX-MEM-WB.",
    example: "Data de load fica disponível em MEM; load-use precisa de bubble de stall.",
  },
  "set-associative": {
    def: "Organização de cache que mapeia cada endereço a um set de N ways com compare de tags em paralelo.",
    example: "4-way corta conflict misses vs direct-mapped ao custo de mais comparators.",
  },
  "bank conflict": {
    def: "Serialização DRAM quando múltiplos requests precisam de rows diferentes no mesmo bank.",
    example: "Controllers intercalam banks/channels para manter o data bus ocupado.",
  },
  "huge page": {
    def: "Tamanho grande de página de memória virtual (ex.: 2MB/1GB) que cobre mais bytes por entrada de TLB.",
    example: "Menos TLB misses em arrays grandes; mais difícil alocar sem fragmentação.",
  },
  "page-table walk": {
    def: "Referências de memória multi-level que traduzem um VPN após um TLB miss.",
    example:
      "Page-walk caches guardam entradas intermediárias de diretório para cortar latência do walk.",
  },
  "stride prefetcher": {
    def: "Hardware que detecta strides constantes de endereço e busca linhas futuras cedo.",
    example: "Ótimo para loops a[i+=k]; pode poluir o cache em código rico em pointers.",
  },
  snooping: {
    def: "Método de coerência em que caches observam um meio broadcast compartilhado por transações relevantes.",
    example:
      "Simples em buses pequenos; bandwidth de broadcast limita sistemas grandes vs directories.",
  },
  "mesh network": {
    def: "Topologia NoC em grade regular em que nós ligam a vizinhos sem links de wrap-around.",
    example:
      "Layout simples; nós de canto/borda têm menor radix e hops médios maiores que um torus.",
  },
  "torus network": {
    def: "Mesh com links de wrap-around que reduzem o diâmetro ao custo de fios de wrap mais longos.",
    example: "Um torus 2D baixa hop count vs um mesh aberto do mesmo tamanho.",
  },
  "fat-tree": {
    def: "Topologia hierárquica que aumenta bandwidth dos links em direção à raiz para evitar gargalos de borda.",
    example: "Comum em datacenters; custa mais switches que um mesh plano.",
  },
  hypercube: {
    def: "Rede de 2^n nós com degree n em que rotas viram um bit de endereço por hop.",
    example: "Diâmetro igual a n; fiação e radix crescem com a dimensão.",
  },
  LEF: {
    def: "Library Exchange Format que descreve contornos abstratos de células e bloqueios de routing.",
    example: "PnR usa views LEF sem precisar do GDS completo de cada standard cell.",
  },
  DEF: {
    def: "Design Exchange Format com instâncias colocadas, nets e floorplan de um chip.",
    example: "Escrito pelo place-and-route como handoff do netlist de layout.",
  },
  GDS: {
    def: "Stream GDSII de polígonos de camadas de máscara enviado à foundry para fabricação.",
    example: "Artefato final de tapeout após layout limpo de DRC/LVS.",
  },
  NVMe: {
    def: "NVM Express — protocolo de storage escalável sobre PCIe com filas de submission/completion.",
    example: "Muitas filas cortam contenção de lock vs caminhos AHCI legados de fila única.",
  },
  "multi-voltage design": {
    def: "Estilo de SoC com múltiplas ilhas de Vdd que exigem level shifters e células de isolation.",
    example: "Economiza energia em domínios não críticos; complica STA e intent UPF.",
  },
  cocotb: {
    def: "Framework de testbench Python baseado em corrotinas que dirige simuladores HDL.",
    example: "Escreve estímulo em Python enquanto o DUT fica em Verilog/VHDL/SystemVerilog.",
  },
  LEC: {
    def: "Logic equivalence checking — comparação formal do comportamento booleano de dois designs.",
    example: "Usado após síntese ou ECO para garantir que o netlist ainda casa com o RTL.",
  },
  USB: {
    def: "Universal Serial Bus — interconnect de periféricos agendado pelo host com classes de device enumeradas e tipos de transfer.",
    example: "Endpoints isochronous reservam bandwidth para streams de áudio/vídeo.",
  },
  "Ethernet MAC": {
    def: "Bloco Media Access Control que emoldura packets e fala com um PHY.",
    example: "Frequentemente faz offload de checksums e segmentação TCP para poupar CPU.",
  },
  Espresso: {
    def: "Minimizador heurístico de lógica de dois níveis usado quando Quine–McCluskey exato não escala.",
    example: "Usa don't-cares para ampliar cubes e encolher o cover SOP.",
  },
  "false path": {
    def: "Path de timing que não pode ser ativado na operação real e pode ser exceptuado no SDC.",
    example:
      "Path de test mux permanentemente desabilitado; false-path errado em path real esconde falhas de setup.",
  },
  chiplet: {
    def: "Die menor que implementa parte de um sistema e se conecta a outros dies no mesmo package.",
    example:
      "Reusa dies I/O ou compute known-good; paga latência de link inter-die e custo de packaging.",
  },
  "silicon interposer": {
    def: "Ponte de silício passiva/ativa (2.5D) com microbumps densos entre chiplets/HBM.",
    example:
      "Links curtos e largos perto de stacks de memória sem stacking 3D completo de lógica com TSV.",
  },
  TSV: {
    def: "Through-silicon via que habilita conexões verticais de stacking 3D de dies.",
    example: "Alta bandwidth vertical; complexidade térmica e de teste sobe com a altura do stack.",
  },
  crosstalk: {
    def: "Acoplamento capacitivo/indutivo de nets aggressor que injeta ruído em nets victim.",
    example:
      "Pode acelerar ou atrasar paths e criar glitches funcionais se slew/spacing forem ruins.",
  },
  POCV: {
    def: "OCV paramétrico com modelos estatísticos da library de timing.",
    example: "Precisa de dados sigma caracterizados nas libs.",
  },
  "constrained-random": {
    def: "Estilo de verificação que randomiza estímulo legal sob constraints para atingir casos raros.",
    example: "Loops de coverage closure guiam quais constraints relaxar ou apertar.",
  },
  "Hamming code": {
    def: "ECC binário que coloca bits de parity em índices potência de dois; syndromes localizam erros de um bit.",
    example: "SECDED adiciona um bit de parity overall para detectar erros duplos sem miscorrect.",
  },
  Viterbi: {
    def: "Decodificador de máxima verossimilhança para códigos convolucionais que mantém survivor paths em um trellis.",
    example: "Métricas soft de branch melhoram BER vs decisões hard em links seriais ruidosos.",
  },
  LDPC: {
    def: "Código low-density parity-check decodificado por message passing iterativo em grafo esparso.",
    example: "Usado em Wi-Fi, 5G e SSDs; frequentemente seguido de CRC para erro residual.",
  },
  FEC: {
    def: "Correção antecipada de erros com redundância codificada no link.",
    example: "Melhora BER com custo de latência/potência.",
  },
  "Reed-Solomon": {
    def: "ECC não binário sobre GF(2^m) que corrige rajadas de erros de símbolo.",
    example:
      "QR codes e controladores de storage usam RS quando defeitos atingem multi-bit symbols.",
  },
  DDR5: {
    def: "Padrão DRAM mainstream de 5ª geração com dois subcanais de 32 bits independentes por DIMM e PMIC on-module.",
    example: "Maior paralelismo de bank-group e equalização decision-feedback vs DDR4.",
  },
  "boundary scan": {
    def: "Método JTAG 1149.1 que embute células de scan nos I/O para teste de interconexão de placa sem probes físicos.",
    example: "Instruções EXTEST/SAMPLE deslocam estado dos pins pelo boundary register.",
  },
  Tomasulo: {
    def: "Algoritmo de scheduling dinâmico com reservation stations e broadcast de resultados por tag (CDB).",
    example: "Renomeia registradores via tags para remover WAR/WAW permitindo issue out-of-order.",
  },
  ROB: {
    def: "Reorder buffer que faz commit das instruções em program order após execução out-of-order.",
    example: "Habilita precise exceptions e squash em massa de ops mais jovens no mispredict.",
  },
  PEX: {
    def: "Parasitic extraction — calcula R/C (e às vezes L) da geometria do layout em SPEF/DSPF.",
    example:
      "SPEF pós-route alimenta STA para o delay de fio bater melhor com o silício do que pure wireload.",
  },
  covergroup: {
    def: "Construto SystemVerilog que amostra variáveis em bins de functional coverage.",
    example: "Cross bins de opcode×mode; illegal bins pegam bugs de estímulo inalcançável.",
  },
  "clock skew": {
    def: "Diferença de tempo de chegada do clock entre elementos sequenciais.",
    example:
      "Useful skew pode emprestar tempo para setup; skew excessivo ameaça hold em short paths.",
  },
  GDSII: {
    def: "Formato stream que descreve polígonos finais de geometria de máscara para fabricação.",
    example: "Após DRC/LVS limpos, GDS/OASIS vai para a mask shop da foundry.",
  },
  "write-allocate": {
    def: "Em write miss, busca a linha para o cache antes de escrever (geralmente com write-back).",
    example: "Ajuda streams de store temporais; no-write-allocate pode servir stores streaming.",
  },
  "SR-IOV": {
    def: "Single Root I/O Virtualization — uma função PCIe física expõe múltiplas virtual functions a guests.",
    example: "Combina com IOMMU para confinar o DMA de cada VF à VM atribuída.",
  },
  Raft: {
    def: "Protocolo de consenso baseado em leader que replica um log para state machines tolerantes a falha.",
    example: "Eleições usam terms/quorums para no máximo um leader commitar em um term.",
  },
  "Bloom filter": {
    def: "Estrutura probabilística de conjunto com false positives mas sem false negatives em testes de membership.",
    example: "Filtros de rede/cache descartam cedo não-membros definitivos antes de lookups caros.",
  },
  Rowhammer: {
    def: "Erro de disturbance em DRAM em que martelar uma row flipa bits numa vizinha.",
    example:
      "Targeted Refresh (TRR), mais refresh e ECC mais forte reduzem mas podem não eliminar o risco.",
  },
  "side-channel": {
    def: "Vazamento de segredos via timing, power, EM ou contenção de recursos em vez de resultados de ISA.",
    example: "Crypto constant-time evita branches e índices de memória dependentes de segredo.",
  },
  FIRRTL: {
    def: "Flexible Intermediate Representation for RTL usada como IR de hardware do Chisel antes da emissão Verilog.",
    example: "Inferência de width e transforms rodam em passes FIRRTL antes do codegen.",
  },
  LLVM: {
    def: "Infraestrutura reutilizável de compilador com IR SSA e pipelines de passes, influente além de CPUs de software.",
    example:
      "Toolchains de hardware emprestam ideias de IR/pass mas precisam modelar clocks, reset e area/timing.",
  },
  NBTI: {
    def: "Negative-bias temperature instability — deslocamento de threshold de PMOS sob bias/calor ao longo da vida.",
    example: "Come setup slack; designs adicionam guardbands de aging ou monitors em campo.",
  },
  DVFS: {
    def: "Dynamic voltage and frequency scaling para trocar performance por headroom de power/thermal.",
    example:
      "Thermal throttling cai a freq quando a temperatura de junção atinge um limite de policy.",
  },
  SSC: {
    def: "Spread-spectrum clocking — modulação intencional de frequência para reduzir energia de pico de EMI.",
    example: "Ajuda testes de emissions; STA deve orçar a modulação como incerteza extra.",
  },
  NVLink: {
    def: "Interconnect de scale-up GPU de alta bandwidth da NVIDIA, alternativa ao PCIe commodity para acoplamento apertado.",
    example: "Acelera collectives multi-GPU; menos portátil que fabrics abertos CXL/PCIe.",
  },
  "antenna rule": {
    def: "Limite de DRC de processo na carga coletada por metal ligado a um gate de óxido fino durante fabricação.",
    example: "Quebre nets antenna longos com diodos ou jumpers de metal para proteger gates.",
  },
  Sky130: {
    def: "PDK open-source SkyWater 130 nm usado com tooling aberto de RTL-to-GDS.",
    example: "OpenLane/OpenROAD podem mirar Sky130 para ASICs acadêmicos e maker.",
  },
  nextpnr: {
    def: "Framework open-source de place-and-route FPGA emparelhado com síntese Yosys.",
    example: "Consome JSON/EBLIF do Yosys e um device database para P&R timing-driven.",
  },
  EUV: {
    def: "Litografia ultravioleta extrema usando luz ~13,5 nm para patterning fino.",
    example:
      "Reduz camadas de multi-patterning mas adiciona desafios de defeitos estocásticos e custo de tool.",
  },
  ASAP7: {
    def: "PDK acadêmico preditivo FinFET 7 nm para pesquisa de arch/CAD sem NDAs de foundry.",
    example:
      "Útil para comparações relativas; não é kit de produção com correlação de silício drop-in.",
  },
  GAA: {
    def: "Transistor gate-all-around — canal totalmente cercado pelo gate (nanosheet/nanowire).",
    example: "Melhora o controle eletrostático além do FinFET; CFET empilha devices n e p.",
  },
  SPICE: {
    def: "Simulador em nível de circuito usando modelos detalhados de device para precisão analógica/transiente.",
    example: "Modelos BSIM capturam correntes que STA gate abstrai.",
  },
  WNS: {
    def: "Worst negative slack — o slack do path de timing que mais falha em uma view.",
    example: "Dashboards de signoff acompanham WNS/TNS e contagens de violators por corner.",
  },
  "logic synthesis": {
    def: "Mapeamento de RTL para uma library de gates sob constraints de timing/area/power.",
    example: "Lê SDC; emite netlist que LEC confere contra o RTL antes do P&R.",
  },
  "property checking": {
    def: "Prova formal ou falsificação de assertions temporais em um modelo do design.",
    example: "Encontra bugs profundos de corner-case que simulação random pode perder por anos.",
  },
  "Rocket Chip": {
    def: "Gerador de SoC RISC-V in-order de Berkeley, base de muitos sistemas abertos de ensino/pesquisa.",
    example:
      "Compare com BOOM (OoO) ou Ibex (embedded 2/3 estágios) ao longo da complexidade de pipeline.",
  },
  CIRCT: {
    def: "Incubadora LLVM/MLIR para compiladores e dialects de hardware (FIRRTL, HW, SV).",
    example:
      "Compartilha infraestrutura de passes com compiladores de software modelando clocks/resets.",
  },
  CUDA: {
    def: "Modelo de programação paralela da NVIDIA para GPUs SIMT com grids, blocks e warps.",
    example:
      "Occupancy e hierarquia de memória dominam performance; ROCm/OpenCL miram portability.",
  },
  MPI: {
    def: "Message Passing Interface — padrão para programas paralelos de memória distribuída entre ranks.",
    example: "Frequentemente hibridizado com threads OpenMP dentro de cada nó multi-core.",
  },
  ONNX: {
    def: "Open Neural Network Exchange — formato portátil de graph para modelos ML entre tools/runtimes.",
    example: "Compiladores como TVM/XLA baixam graphs ONNX com passes de fusion e quantization.",
  },
  LSQ: {
    def: "Load/store queue — rastreia operações de memória in-flight para ordering e forwarding.",
    example:
      "Combina com store buffer para loads mais jovens fazerem forward de stores mais antigos.",
  },
  RAT: {
    def: "Register alias table — mapeia registradores arquiteturais para tags físicas de rename.",
    example:
      "Restaurada de um checkpoint quando um branch mispredict dá flush no trabalho mais jovem.",
  },
  "store set": {
    def: "Estrutura preditora que advinha com quais stores mais antigos um load pode fazer alias.",
    example: "Evita políticas always-stall; mispredicts causam replays de memory-order.",
  },
  RAS: {
    def: "Return-address stack — LIFO pequena que prevê targets de return de função.",
    example: "Separada do BTB; desbalance call/return faz under/overflow da profundidade.",
  },
  "C-element": {
    def: "Porta de Muller que só comuta quando todos os inputs concordam, segurando estado no resto do tempo.",
    example: "Núcleo do controle de handshake QDI; evita hazards de glitch de um AND simples.",
  },
  QDI: {
    def: "Estilo async quasi-delay-insensitive tolerante a delays de gate sob assunções de isochronic fork.",
    example:
      "Frequentemente usa dados dual-rail ou 1-of-n com detecção de completeza request/acknowledge.",
  },
  "bundled data": {
    def: "Estilo async que envia dados single-rail com um strobe de request de delay casado.",
    example: "Mais simples que QDI mas ainda precisa de delay lines que acompanhem o data path.",
  },
  ENOB: {
    def: "Effective number of bits — resolução efetiva do ADC após ruído e distorção.",
    example: "Um ADC pode ser vendido como 12 bits e entregar ~10,5 ENOB na velocidade nominal.",
  },
  LDO: {
    def: "Regulador linear low-dropout — silencioso mas ineficiente vs bucks chaveados.",
    example:
      "Frequentemente pós-regula a saída de um buck para rails analógicos/SerDes que precisam de PSRR.",
  },
  "isolation cell": {
    def: "Clamp inserido para um domain desligado não injetar X num domain ativo.",
    example: "Estratégias UPF especificam valor de clamp e polaridade de enable em cada crossing.",
  },
  "retention flop": {
    def: "Célula sequencial que preserva estado enquanto o rail primário está gated off.",
    example: "Protocolos save/restore devem ser verificados junto com reset funcional.",
  },
  NRZ: {
    def: "Codificação de linha non-return-to-zero de dois níveis — um bit por UI sem níveis PAM intermediários.",
    example: "SNR mais simples que PAM4; frequentemente preferida em channels mais curtos/limpos.",
  },
  NoC: {
    def: "Network-on-chip — interconnect on-die empacotado de routers e links no lugar de grandes barramentos compartilhados.",
    example: "Escala bandwidth com tiles; adiciona latência de hop e área/power de router.",
  },
  "wormhole switching": {
    def: "Encaminhar flits imediatamente pelo path sem bufferizar o packet inteiro em cada hop.",
    example: "Reduz storage por router vs store-and-forward; um head stalled pode bloquear o body.",
  },
  deadlock: {
    def: "Espera circular em que packets seguram recursos de que outros precisam, sem progresso possível.",
    example: "Prevenido por graphs acíclicos de dependência de canal, turn models ou escape VCs.",
  },
  "switch allocator": {
    def: "Estágio do router que concede ports do crossbar aos pedidos vencedores de input/output a cada ciclo.",
    example: "Frequentemente segue a alocação de VC num pipeline separável de dois estágios.",
  },
  "turn model": {
    def: "Esquema de evitar deadlock que proíbe um subconjunto de turns para dependências de canal ficarem acíclicas.",
    example: "Odd-even e west-first habilitam adaptivity parcial sem escape VCs completos.",
  },
  "credit flow control": {
    def: "Upstream conta slots livres de buffer downstream e só envia enquanto restam credits.",
    example: "Credits por VC impedem overrun de buffer sob tráfego wormhole.",
  },
  "offered load": {
    def: "Taxa de injection apresentada a uma rede, geralmente normalizada à capacity do canal.",
    example:
      "Throughput acompanha offered load até o knee de saturação; depois a latência explode.",
  },
  "fat tree": {
    def: "Topologia hierárquica com bandwidth de uplink crescente em direção à raiz para rica path diversity.",
    example:
      "Comum em datacenters; mais cabos que um mesh mas menor contenção em fluxos many-to-many.",
  },
  "head flit": {
    def: "Primeiro flit de um packet que carrega informação de rota e aloca estado do path.",
    example: "Body flits seguem o VC/port reservado; o tail libera esses resources.",
  },
  "ready/valid": {
    def: "Handshake em que dados só transferem em ciclos com ready e valid assertados.",
    example: "Backpressure propaga desassertando ready sem dropar beats in-flight se houver skid.",
  },
  "skid buffer": {
    def: "Registrador elástico de uma entrada que absorve um ready drop tardio depois do upstream lançar dados.",
    example: "Quebra paths combinacionais de ready para timing preservando semântica streaming.",
  },
  "AXI-Stream": {
    def: "Protocolo streaming ARM usando beats ready/valid mais sidebands opcionais TLAST/TKEEP/TUSER.",
    example: "Comum em pipelines DSP/vídeo de FPGA entre blocos IP.",
  },
  NUMA: {
    def: "Non-uniform memory access — memória local é mais rápida/barata que memória de socket remoto.",
    example: "Policies de placement de thread e página tentam manter working sets locais.",
  },
  "page walk": {
    def: "Travessia por hardware/firmware de page tables multi-level após um TLB miss.",
    example:
      "Cada nível é uma referência de memória; huge pages encurtam o walk e aumentam o reach do TLB.",
  },
  ASID: {
    def: "Address-space identifier que marca entradas de TLB para context switches não precisarem flush total.",
    example: "Associa processos a translations sem invalidação global de TLB a cada switch.",
  },
  SAT: {
    def: "Satisfatibilidade Booleana — decidir se uma fórmula CNF tem assignment que a torna verdadeira.",
    example: "Solvers CDCL alimentam BMC e muitos fluxos de equivalence/formal.",
  },
  CDCL: {
    def: "Conflict-driven clause learning — busca SAT moderna com cláusulas aprendidas e backtracking não cronológico.",
    example: "Cláusulas aprendidas podam regiões enormes do espaço de busca vs DPLL puro.",
  },
  LTL: {
    def: "Lógica temporal linear sobre traces infinitos com operadores como always (G) e eventually (F).",
    example: "Especifica sequências de eventos ao longo de uma única timeline para model checking.",
  },
  "safety property": {
    def: "Property refutável por um prefixo finito ruim — algo ruim nunca acontece.",
    example: "'Nunca dois drivers no bus' é safety; BMC acha counterexamples finitos.",
  },
  "liveness property": {
    def: "Property sobre comportamento infinito — algo bom eventualmente acontece.",
    example: "'Todo request é eventualmente granted' precisa de assunções de fairness nas provas.",
  },
  ROBDD: {
    def: "Reduced ordered binary decision diagram — grafo Booleano canônico para uma ordem fixa de variáveis.",
    example: "Habilita checks baratos de equivalence; ordens ruins podem explodir o número de nós.",
  },
  "Petri net": {
    def: "Grafo bipartido de places e transitions com tokens modelando sistemas causais concorrentes.",
    example: "Captura paralelismo e sincronização desajeitados para um único FSM.",
  },
  LBIST: {
    def: "Logic built-in self-test — geração e compactação on-chip de patterns para teste estrutural.",
    example: "Complementa patterns de scan ATPG para teste in-system e de fabricação.",
  },
  equalization: {
    def: "Compensação de canal (CTLE/DFE/FFE) que desfaz perda dependente de frequência em links de alta velocidade.",
    example: "Links PAM4 precisam de EQ mais forte que NRZ no mesmo baud.",
  },
  AHB: {
    def: "AMBA High-performance Bus — bus on-chip pipelined comum em SoCs mais simples.",
    example: "Frequentemente emparelha com APB para registradores de programação de baixa banda.",
  },
  CHI: {
    def: "AMBA Coherent Hub Interface — protocolo coerente em camadas para interconnects escaláveis.",
    example: "Carrega snoops e completions através de meshes e links multi-chip.",
  },
  ACE: {
    def: "Extensões de coerência AXI — canais de snoop para masters com cache.",
    example: "Comum em sistemas coerentes ARM big.LITTLE.",
  },
  TLM: {
    def: "Transaction-level modeling — comunicação abstrata via payloads em vez de fios RTL.",
    example: "SystemC TLM-2.0 habilita modelos de performance cedo antes do RTL estar pronto.",
  },
  CLA: {
    def: "Carry-lookahead adder — calcula generate/propagate para formar carries mais rápido que ripple.",
    example:
      "Variantes parallel-prefix (Kogge-Stone, Brent-Kung) trocam wiring/área por profundidade.",
  },
  FPU: {
    def: "Floating-point unit — faz pipeline de align, compute, normalize e round segundo regras IEEE.",
    example:
      "Div/sqrt frequentemente compartilham um pipe de longa latência separado dos ALUs inteiros.",
  },
  "vector lane": {
    def: "Elemento paralelo de datapath que processa um elemento de uma operação SIMD/vetorial.",
    example: "VL controla quantas lanes estão ativas; masks desabilitam elementos selecionados.",
  },
  "side channel": {
    def: "Vazamento de informação via timing, power, EM ou contenção em vez do resultado arquitetural da ISA.",
    example: "Crypto constant-time e masking de power reduzem leakage dependente de segredo.",
  },
  AES: {
    def: "Advanced Encryption Standard — block cipher frequentemente acelerado em hardware com rounds S-box/MixColumns.",
    example: "Material de chave costuma ficar em um vault isolado de paths gerais de DMA.",
  },
  TRNG: {
    def: "True random number generator que amostra fontes físicas de entropia.",
    example: "Health tests observam entropia travada antes de mintar chaves.",
  },
  PUF: {
    def: "Physical unclonable function — deriva uma resposta única por device a partir de variação de fabricação.",
    example: "Usada como fingerprint de silício ou chave sem guardar o segredo em NVM.",
  },
  TEE: {
    def: "Trusted execution environment — mundo isolado por hardware para código/dados trusted ao lado de um rich OS.",
    example: "Monitores estilo TrustZone/SGX controlam world switches e acesso à memória.",
  },
  Amaranth: {
    def: "HDL/toolkit baseado em Python para gerar designs digitais sintetizáveis.",
    example:
      "Times escrevem generators e testes em Python e então emitem Verilog para o fluxo ASIC/FPGA.",
  },
  CORDIC: {
    def: "COordinate Rotation DIgital Computer — algoritmo iterativo shift-add para rotate e transcendentals.",
    example: "Útil quando multipliers são caros e latência moderada é aceitável.",
  },
  CDC: {
    def: "Clock-domain crossing — mover sinais com segurança entre clocks não relacionados.",
    example:
      "Paths de um bit usam synchronizers multi-flop; multi-bit precisam de gray codes ou handshakes/FIFOs.",
  },
  PLRU: {
    def: "Pseudo-LRU cache replacement — aproxima least-recently-used com menos bits de status.",
    example: "Mais barato que true LRU mas pode thrash em padrões de acesso adversariais.",
  },
  prefetcher: {
    def: "Hardware que antecipa misses futuros e busca lines cedo ao longo de streams/strides previstos.",
    example: "Prefetches errados desperdiçam bandwidth e poluem o cache.",
  },
  HBM: {
    def: "High Bandwidth Memory — DRAM empilhada com interface larga ao lado da lógica em packaging avançado.",
    example: "Entrega muito mais BW/W que DDR ao custo de complexidade térmica e de assembly.",
  },
  PIM: {
    def: "Processing-in-memory — compute colocado perto ou dentro da memória para cortar energia de data movement.",
    example: "Ajuda kernels memory-bound mas complica coherence e modelos de programação.",
  },
  RoCE: {
    def: "RDMA over Converged Ethernet — semântica de acesso remoto à memória sobre fabrics Ethernet.",
    example: "Precisa de design cuidadoso de congestion/PFC para manter latency baixa sem drops.",
  },
  "approximate computing": {
    def: "Relaxar de propósito a aritmética exata por energy/area em workloads tolerantes a erro.",
    example: "Reduced precision e voltage overscaling são knobs comuns para inferência ML.",
  },
  "silicon photonics": {
    def: "Integrar waveguides/moduladores ópticos em silício para interconnect de alta densidade.",
    example:
      "Ainda precisa de lasers e conversão E/O; alignment de packaging é desafio de primeira ordem.",
  },
  RVV: {
    def: "Extensão vetorial RISC-V com strip-mining agnóstico a vector-length (vl/vtype).",
    example:
      "Controles SEW/LMUL/mask permitem um binário cobrir implementações com VLEN diferentes.",
  },
  PDK: {
    def: "Process design kit — rules, models e libraries de um processo de semicondutor.",
    example: "PDKs abertos como sky130 incluem Liberty, LEF e decks de DRC para fluxos digitais.",
  },
  FuSa: {
    def: "Functional safety — disciplina de engenharia que mantém sistemas aceitavelmente seguros apesar de faults.",
    example:
      "Níveis ASIL da ISO 26262 impulsionam diagnostics como lockstep, BIST e ECC em SoCs automotivos.",
  },
  ASIL: {
    def: "Automotive Safety Integrity Level — classe de risco da ISO 26262 baseada em severity, exposure e controllability.",
    example:
      "ASIL mais altos exigem detecção de fault mais forte e argumentos de freedom-from-interference.",
  },
  lockstep: {
    def: "Execução redundante em que cópias rodam o mesmo código e saídas são comparadas continuamente.",
    example: "Um mismatch pode resetar, isolar ou ir para safe state em MCUs de safety.",
  },
  ECC: {
    def: "Error-correcting code que protege memórias/links; SECDED é um esquema comum single-correct double-detect.",
    example: "ECC de DRAM usa syndromes para corrigir soft errors; scrubbing evita acumulação.",
  },
  CRC: {
    def: "Cyclic redundancy check — checksum polinomial que detecta muitos erros de frame de forma barata.",
    example: "FCS de Ethernet é um CRC; detecta corrupção mas não corrige bits sozinho.",
  },
  "fault simulation": {
    def: "Avaliar quantos faults modelados um conjunto de patterns detecta (ex.: stuck-at/transition).",
    example:
      "Números de coverage de ATPG vêm de fault sim, não só de pass rates de teste funcional.",
  },
  BSPDN: {
    def: "Backside power delivery network — entrega power pela traseira do wafer para liberar routing na frente.",
    example: "Power vias e wafer thinning são desafios de manufacturing de primeira ordem.",
  },
  CoWoS: {
    def: "Chip-on-Wafer-on-Substrate — packaging avançado estilo TSMC com interposer de silício para HBM/lógica.",
    example:
      "Coloca stacks HBM ao lado de chiplets de compute com densidade de bandwidth muito alta.",
  },
  EMIB: {
    def: "Embedded Multi-die Interconnect Bridge — bridge de package orgânico fine-pitch entre chiplets.",
    example: "Alternativa a interposers full de silício para links die-to-die de alta densidade.",
  },
  nanosheet: {
    def: "Transistor GAA com channels horizontais empilhados totalmente envolvidos pelo gate.",
    example: "Melhora o controle de short-channel versus FinFET em nós lógicos avançados.",
  },
  MRAM: {
    def: "Magnetoresistive RAM — memória não volátil usando magnetic tunnel junctions.",
    example: "Candidata a NVM embarcada com endurance/retention diferentes de Flash.",
  },
  neuromorphic: {
    def: "Estilo de computação inspirado em neurônios biológicos, muitas vezes com spikes e eventos esparsos.",
    example:
      "Pode ser eficiente em energia em workloads sensoriais always-on versus arrays MAC densos.",
  },
  "mixed-signal": {
    def: "Integração de blocos analógicos/RF com lógica digital num SoC ou package.",
    example: "Isolation de substrate e supply protege ADCs/PLLs do noise di/dt digital.",
  },
  "hard-float": {
    def: "Execução de floating-point em hardware em oposição a soft-float emulado em software.",
    example: "Flags de ABI precisam bater ou binários fazem trap/chamam rotinas soft de libgcc.",
  },
  "multi-Vt": {
    def: "Usar vários sabores de threshold-voltage na mesma library para trocar speed vs leakage.",
    example: "HVT em paths não críticos, LVT só onde STA exige.",
  },
  "body bias": {
    def: "Polarizar o terminal body/well para subir ou baixar threshold efetivo em runtime.",
    example: "Reverse bias corta leakage; forward bias pode acelerar paths com risco de latch-up.",
  },
  subthreshold: {
    def: "Operar transistors abaixo de Vt para energy ultra-baixa ao custo de delay/variability altos.",
    example: "Designs IoT near-/sub-threshold precisam de grandes margins de timing.",
  },
  FIR: {
    def: "Finite impulse response filter — filtro digital só feedforward, inerentemente estável.",
    example: "FIRs de fase linear são comuns em equalização de áudio/comms.",
  },
  IIR: {
    def: "Infinite impulse response filter — usa poles de feedback para respostas mais afiadas com ordem menor.",
    example: "Exige checks de estabilidade e placement cuidadoso de poles em fixed-point.",
  },
  FFT: {
    def: "Fast Fourier transform — DFT fatorado usando estágios butterfly (ex.: radix-2).",
    example: "Multiplies de twiddle e variantes bit-reversal/in-order dominam o custo de hardware.",
  },
  NCO: {
    def: "Numerically controlled oscillator — phase accumulator mais LUT/DDS para síntese de tom.",
    example: "Truncation de fase cria spurs que técnicas de spur-reduction miram.",
  },
  "sigma-delta": {
    def: "Arquitetura de conversor oversampled que faz noise-shape do erro de quantização.",
    example: "OSR alto mais decimation digital gera alta resolução efetiva.",
  },
  CAN: {
    def: "Controller Area Network — bus automotivo diferencial multi-master com arbitragem por ID.",
    example: "Bits dominant vencem a arbitragem; CRC/ACK protegem frames na data link layer.",
  },
  "Montgomery multiplication": {
    def: "Técnica de modular multiply que troca division por shifts/adds no domínio de Montgomery.",
    example: "Usada dentro de engines RSA/ECC constant-time para acelerar modexp.",
  },
  LTSSM: {
    def: "Link Training and Status State Machine — controlador de bring-up e recovery do link/PHY PCIe.",
    example: "Percorre Detect→Polling→Configuration→L0 e reentra Recovery em erros.",
  },
  TLP: {
    def: "Transaction Layer Packet — packet PCIe que carrega requests/completions memory/IO/config/message.",
    example: "Credits de flow-control limitam quantos TLPs um device pode injetar.",
  },
  DLLP: {
    def: "Data Link Layer Packet — updates ACK/NAK e flow-control PCIe entre hops de TLP.",
    example: "Garante entrega confiável antes de retransmit.",
  },
  "Brent-Kung": {
    def: "Topologia de adder parallel-prefix otimizada para menos wiring/área que Kogge-Stone.",
    example: "Um pouco mais profunda que KS mas frequentemente mais barata de rotear.",
  },
  Avalon: {
    def: "Família de interconnect FPGA Intel/Altera (memory-mapped e streaming).",
    example: "Avalon-ST usa handshakes estilo ready/valid para streams de dados.",
  },
  BMC: {
    def: "Bounded model checking — procura violações de property num unrolling finito.",
    example: "Ótimo para achar bugs rápido; sozinho não prova safety ilimitada.",
  },
  "k-induction": {
    def: "Método de prova que combina um check BMC base com um passo indutivo sobre k frames.",
    example: "Usado para empurrar provas de safety além de uma busca puramente bounded.",
  },
  IC3: {
    def: "Property-directed reachability (PDR) — constrói clauses indutivas bloqueando bad states.",
    example: "Frequentemente escala melhor que BMC profundo em properties de safety de hardware.",
  },
  "sequential equivalence": {
    def: "Provar que dois designs sequenciais batem apesar de diferenças de retiming/encoding de estado.",
    example: "Precisa de state mapping e pode emitir counterexample traces quando divergem.",
  },
  "reset synchronizer": {
    def: "Cadeia multi-flop que traz com segurança um reset async para um clock domain no deassert.",
    example: "Evita violações de recovery/removal quando o reset solta perto de uma edge de clock.",
  },
  pyuvm: {
    def: "Implementação Python de componentes estilo UVM para verificação HDL tipo cocotb.",
    example: "Agents e scoreboards em Python dirigem um DUT compilado.",
  },
  PLIC: {
    def: "Platform-Level Interrupt Controller — bloco RISC-V que prioriza IRQs externas.",
    example: "Software no hart faz claim e complete de interrupts via registradores memory-mapped.",
  },
  CLINT: {
    def: "Core-Local Interruptor — facility RISC-V de timer e IPI de software usando mtime/mtimecmp.",
    example: "Fornece interrupts locais de timer distintos das IRQs externas do PLIC.",
  },
  DMA: {
    def: "Direct memory access — engine de hardware que move dados sem cópias byte a byte na CPU.",
    example: "Frequentemente emparelhado com IOMMU para devices não lerem toda a DRAM livremente.",
  },
  "watchdog timer": {
    def: "Timer de hardware que reseta o sistema se o software falhar em servi-lo a tempo.",
    example: "Watchdogs com janela detectam kicks cedo demais e tarde demais.",
  },
  "bimodal predictor": {
    def: "Predictor de branch que usa uma tabela per-branch de contadores saturating.",
    example: "Simples e pequeno, mas fraco em padrões de branch fortemente correlacionados.",
  },
  "indirect branch": {
    def: "Branch cujo target é computado (calls/switches), precisando de target prediction e não só direção.",
    example: "iBTBs/target caches guardam múltiplos targets por site.",
  },
  "memory dependence prediction": {
    def: "Predizer se um load pode fazer bypass de stores anteriores sem aliasing.",
    example: "Store sets rastreiam com quais stores um load já conflitou.",
  },
  "instruction retire": {
    def: "Commit in-order de ops finished do ROB, atualizando estado arquitetural.",
    example: "Preserva exceptions precisas mesmo quando execute foi out-of-order.",
  },
  "pipeline squash": {
    def: "Flush de trabalho especulativo younger após mispredict ou violation, restaurando maps/checkpoints.",
    example: "Squashes frequentes desperdiçam bandwidth de fetch/issue.",
  },
  "exclusive cache": {
    def: "Hierarquia em que uma line reside em no máximo um nível, maximizando capacity.",
    example: "Evita duplicatas entre L2 e L3 ao custo de moves mais complexos.",
  },
  "nested paging": {
    def: "Page walks bidimensionais em hardware (guest + host) para virtualização.",
    example: "EPT/NPT substituem grande parte do overhead antigo de shadow page tables.",
  },
  "VM exit": {
    def: "Trap do modo guest para o hypervisor para tratar um evento sensível.",
    example: "MMIO, hypercalls e alguns interrupts causam exits caros.",
  },
  ccNUMA: {
    def: "Non-uniform memory access cache-coherent entre sistemas multi-socket.",
    example: "DRAM remota é coerente mas mais lenta; first-touch placement importa.",
  },
  HLS: {
    def: "High-level synthesis — compilar C/C++/OpenCL em pipelines RTL agendados.",
    example: "Pragmas de II e latency guiam throughput versus área.",
  },
  CGRA: {
    def: "Coarse-grained reconfigurable array — mesh de PE para mapear DFG com ops word-level.",
    example:
      "Menos flexível bit a bit que FPGAs, muitas vezes mais eficiente em energy em kernels regulares.",
  },
  MLIR: {
    def: "Multi-Level Intermediate Representation — stack de IR progressiva usada por CIRCT e compilers.",
    example: "Dialects de hardware baixam em direção a FIRRTL/Verilog por passes.",
  },
  Bluespec: {
    def: "HDL baseado em rules onde rules atômicas com guard sintetizam para hardware concorrente.",
    example: "O scheduler resolve conflicts de rules numa ordem de fire válida.",
  },
  SystemC: {
    def: "Library de classes C++ para modelagem system-level de TLM a cycle-accurate.",
    example: "Usada para exploração de arquitetura antes de o RTL congelar.",
  },
  SpinalHDL: {
    def: "Generator HDL baseado em Scala que emite Verilog/VHDL a partir de metaprogramação de software.",
    example: "Espírito de generator similar a Chisel/Amaranth com outra linguagem host.",
  },
  Karatsuba: {
    def: "Multiplication divide-and-conquer usando três products half-size em vez de quatro.",
    example: "Ajuda multiplies largos de crypto; overhead pode dominar em widths pequenos.",
  },
  CTLE: {
    def: "Continuous-time linear equalizer — front-end de RX que reforça conteúdo de alta frequência perdido no canal.",
    example: "Frequentemente emparelhado com DFE para ISI post-cursor residual.",
  },
  DFE: {
    def: "Decision-feedback equalizer — cancela ISI post-cursor usando symbols já decididos.",
    example: "Propagação de erro é um risco se decisões iniciais estiverem erradas.",
  },
  FFE: {
    def: "Feed-forward equalizer — em geral pre-emphasis/de-emphasis de TX em taps de cursor.",
    example: "Molda o espectro lançado antes de o canal atenuar os highs.",
  },
  PRBS: {
    def: "Pseudo-random binary sequence usada como pattern de stress para teste de link.",
    example: "Polinômios PRBS longos expõem jitter pattern-dependent e limites de EQ.",
  },
  BERT: {
    def: "Bit-error-rate tester — mede BER sob patterns e impairments controlados.",
    example: "Usado com PRBS para qualificar canais SERDES a um BER alvo.",
  },
  jitter: {
    def: "Desvio de timing de edges; dividido em componentes random (RJ) e deterministic (DJ).",
    example:
      "A bandwidth do CDR determina quanto jitter de baixa frequência é tracked vs residual.",
  },
  GPIO: {
    def: "Pino de I/O general-purpose com direction, pulls e modos de drive configuráveis.",
    example: "Pins open-drain precisam de pull-ups; brigas push-pull podem overcurrentar pads.",
  },
  I2S: {
    def: "Inter-IC Sound bus que carrega PCM stereo clocked com BCLK/LRCLK/SDATA.",
    example: "Mismatch de sample-rate sem ASRC causa drops ou erros de pitch.",
  },
  "SAR ADC": {
    def: "ADC de successive-approximation que faz binary-search da entrada com um DAC e comparator.",
    example: "Comum em MCUs para velocidade/resolução moderadas com baixo power.",
  },
  "high-NA EUV": {
    def: "Ferramentas EUV de maior abertura numérica que melhoram ainda mais a resolução com mais complexidade de processo.",
    example: "Usadas nas layers de metal/via mais densas em nós avançados.",
  },
  CFET: {
    def: "Complementary FET — devices n/p empilhados para standard cells mais densas além de nanosheets planares.",
    example: "Variantes forksheet e CFET miram scaling PPAC contínuo.",
  },
  DTCO: {
    def: "Design-technology co-optimization de cells, tracks e knobs de processo juntos.",
    example: "Altura de track, contacted poly pitch e sabores de Vt são escolhidos em conjunto.",
  },
  STCO: {
    def: "System-technology co-optimization estendendo DTCO até arquitetura e packaging.",
    example:
      "Splits de chiplet e hierarquias de memória são escolhidos com o nó de processo em mente.",
  },
  "multi-patterning": {
    def: "Dividir uma layer desenhada entre múltiplas exposições ou passos de spacer (LELE/SADP).",
    example: "Impõe regras de coloring/overlay em routing denso.",
  },
  LPDDR5: {
    def: "DRAM DDR5 low-power mobile com altas data rates e features profundos de power-down.",
    example: "Memória principal comum ao lado de SoCs de phone e laptop.",
  },
  "compute-in-memory": {
    def: "Realizar compute (muitas vezes MAC) dentro de arrays de memória para cortar energia de data movement.",
    example: "CIM analógico enfrenta limites de noise/precision vs engines sistólicos digitais.",
  },
  "co-packaged optics": {
    def: "Integrar engines ópticos no mesmo package de um switch/compute ASIC.",
    example: "Encurta o reach elétrico de SERDES e pode cortar power de sistema.",
  },
  "5-stage pipeline": {
    def: "Sobreposição clássica IF/ID/EX/MEM/WB da execução de instruções.",
    example: "Data hazards usam forwarding/stalls; control hazards custam bubbles sem prediction.",
  },
  "data hazard": {
    def: "Dependência em que uma instrução younger precisa de um result ainda não written back.",
    example: "Paths de forwarding fazem bypass de saídas de ALU para stages EX younger.",
  },
  "litmus test": {
    def: "Pequeno program concorrente usado para sondar quais outcomes um memory model permite.",
    example: "Litmus de store-buffering distingue TSO de sequential consistency.",
  },
  "weak memory model": {
    def: "Regras de ISA/hardware que permitem mais reordering load/store que sequential consistency ou TSO.",
    example: "ARM e RISC-V exigem fences explícitos para muitos padrões multi-thread de publish.",
  },
  "page table entry": {
    def: "Mapeamento leaf de VPN para PPN mais bits de permission e status.",
    example: "Bits R/W/X/U e accessed/dirty dirigem faults e gestão de TLB.",
  },
  "Muller C-element": {
    def: "Gate async que só comuta quando todos os inputs concordam, guardando o último consenso.",
    example: "Usado para juntar wires request/acknowledge em handshakes bundled-data.",
  },
  "out-of-order execution": {
    def: "Executar instruções ready passando as stalled enquanto retira em program order.",
    example: "Rename, issue queues e um ROB implementam extração de ILP com estado preciso.",
  },
  "micro-op": {
    def: "Operação interna simples produzida quando instruções ISA complexas são quebradas.",
    example: "Decode/rename width muitas vezes limita quantos µops entram no engine OOO por ciclo.",
  },
  "Dragon protocol": {
    def: "Coherence de cache update-based que atualiza sharers em vez de invalidá-los.",
    example: "Pode reduzir misses em sharing producer-consumer vs protocolos pure invalidate.",
  },
  "hybrid bonding": {
    def: "Stacking por bond direto Cu-Cu com pitch de interconnect ultra-fino vs microbumps.",
    example: "Sobe density de bandwidth 3D; yield e thermal viram first-order.",
  },
  "backside PDN": {
    def: "Rede de power delivery roteada no backside do wafer para liberar metal no frontside.",
    example: "Melhora IR drop e routing de sinal em nós avançados com custo de thinning/alignment.",
  },
  SEU: {
    def: "Single-event upset — bit flip transitório induzido por partícula em storage ou lógica.",
    example: "ECC mais scrubbing limita silent data corruption por soft errors.",
  },
  "soft error": {
    def: "Estado incorreto não destrutivo causado por radiação ou noise, não um defeito permanente.",
    example: "Orçamentos de SER levam a ECC em caches e register files em chips grandes.",
  },
  ESD: {
    def: "Proteção contra discharge eletrostático em pads e supplies para sobreviver a choques de handling.",
    example: "Diodos/clamps desviam corrente de surge longe de transistors thin-oxide.",
  },
  "latch-up": {
    def: "Liga de SCR parasitário que faz crowbar das supplies até remover power.",
    example: "Guard rings e regras de well/tap spacing reduzem suscetibilidade a latch-up.",
  },
  OpenROAD: {
    def: "Cadeia open-source RTL-to-GDS para implementação digital automatizada.",
    example: "Muitas vezes emparelhada com OpenLane e SKY130 para exploração acadêmica/ASIC.",
  },
  PDR: {
    def: "Property-directed reachability (IC3) — aprendizado incremental de clauses para provas de safety.",
    example: "Evita unrolling BMC profundo refinando invariants de frame.",
  },
  retire: {
    def: "Estágio de commit in-order que libera estado de rename e apresenta exceptions precise.",
    example: "Retire estreito pode limitar IPC mesmo com issue width alta.",
  },
  MIPI: {
    def: "Família Mobile Industry Processor Interface (CSI/DSI e PHYs relacionados).",
    example: "Links seriais de camera/display substituem RGB paralelo largo em phones.",
  },
  "memory scrubbing": {
    def: "ECC periódico correct-and-writeback para limpar erros corretáveis latentes.",
    example: "Usado em servers para manter risco multi-bit baixo em uptimes longos.",
  },
  "signal integrity": {
    def: "Análise de noise, coupling e qualidade de waveform afetando timing/função.",
    example: "Signoff SI complementa STA com efeitos de crosstalk e supply-noise.",
  },
  "one-hot encoding": {
    def: "Encoding de estado com exatamente um flip-flop set por estado legal.",
    example: "Lógica de next-state simples; precisa recovery de estado ilegal para segurança SEU.",
  },
  "sequence detector": {
    def: "FSM que afirma quando um pattern de bits/símbolos é reconhecido, com ou sem overlap.",
    example: "Estados de partial-match reutilizam progresso quando patterns podem overlap.",
  },
  "FSM coverage": {
    def: "Métricas de verification para estados visitados, transitions tomadas e sequences.",
    example: "Transition coverage acha arcs nunca exercitados por testes directed.",
  },
  "four-phase handshake": {
    def: "Protocolo req/ack que devolve ambos os wires a idle entre transfers.",
    example: "Estilo async bundled-data comum com janelas explícitas de validity.",
  },
  "dead state": {
    def: "Estado que pode ser entrado mas não tem path de volta à operação útil.",
    example: "Buracos de spec e mapas de reset incompletos criam lockups absorbing.",
  },
  "safe FSM": {
    def: "Esquema de encoding/recovery que lida com estados ilegais sem hang silencioso.",
    example: "Forçar idle em encodings one-hot multi-hot após soft errors.",
  },
  LIN: {
    def: "Local Interconnect Network — bus body master/slave single-wire de baixo custo.",
    example: "O master schedule faz poll dos slaves; sem arbitragem multi-master como CAN.",
  },
  FlexRay: {
    def: "Bus automotivo time-triggered com slots TDMA mais um segmento dinâmico opcional.",
    example: "Usado historicamente para tráfego determinístico de chassis/x-by-wire.",
  },
  I3C: {
    def: "MIPI Improved Inter Integrated Circuit — ideias sucessores 2-wire mais rápidas do I²C.",
    example: "Adiciona in-band interrupts e addressing dinâmico para sensor hubs.",
  },
  "RISC-V vector": {
    def: "Extensão V do RISC-V com vetores strip-mined configurados por vsetvl/LMUL/SEW.",
    example: "O mesmo binário pode adaptar-se a implementações VLEN diferentes em runtime.",
  },
  "CSMA/CR": {
    def: "Carrier sense multiple access com resolução de colisão via bit arbitration (CAN).",
    example: "Transmitters perdedores desistem enquanto o vencedor continua sem interrupção.",
  },
  "Boolean algebra": {
    def: "Álgebra de 0/1 com AND, OR, NOT obedecendo leis de identity, complement e distributive.",
    example: "Usada para reescrever redes de gates sem mudar a truth table.",
  },
  "De Morgan's laws": {
    def: "NOT(A AND B)=NOT A OR NOT B e o dual para OR.",
    example: "Bubble pushing converte nuvens AND/OR em realizações NAND/NOR.",
  },
  "K-map": {
    def: "Mapa de Karnaugh — agrupamento visual de minterms para minimização two-level.",
    example: "Groups potência-de-dois que wrap nas bordas dropam as variáveis que mudam.",
  },
  "forbidden region": {
    def: "Banda de voltage de input entre VIL e VIH onde o nível não é 0 ou 1 confiável.",
    example: "Edges lentos e drivers subdimensionados ficam na banda proibida.",
  },
  "level restoration": {
    def: "Gates ativos com ganho empurram voltages degradadas de volta aos rails.",
    example: "Uma longa cadeia RC passiva não restaura; um buffer restaura.",
  },
  "static CMOS": {
    def: "Redes complementares pull-up/pull-down que consomem quase zero corrente estática em idle.",
    example: "A rede pMOS é o dual da rede nMOS para saídas full-rail ratioless.",
  },
  "dynamic logic": {
    def: "Lógica precharge/evaluate que computa com um path de discharge condicional.",
    example: "Domino adiciona um estágio static inversor e devices foot/keeper cuidadosos.",
  },
  OASIS: {
    def: "Open Artwork System Interchange Standard — formato compacto de mask stream.",
    example: "Muitas vezes menor que GDSII para as mesmas layers de tapeout.",
  },
  KLayout: {
    def: "Viewer/editor open-source de layout com scripting de DRC usado em flows open PDK.",
    example: "Inspecionar GDS SKY130 e debugar rule hits antes do signoff comercial.",
  },
  ngspice: {
    def: "Simulador SPICE open para análise DC/transient em nível de device.",
    example: "Varrer um inversor CMOS para extrair VTC e delay.",
  },
  "absorption law": {
    def: "Identidade Boolean A + AB = A (e dual) removendo termos redundantes.",
    example: "Simplifica covers SOP/POS antes de mapear para gates.",
  },
  "Boolean duality": {
    def: "Princípio de que trocar AND/OR e 0/1 rende outro teorema válido.",
    example: "Memorize uma forma; o dual vem de graça.",
  },
  POS: {
    def: "Forma two-level product-of-sums, natural para realizações NOR-NOR.",
    example: "Agrupe 0s num K-map para montar um cover POS.",
  },
  "ratioed logic": {
    def: "Estilo de lógica em que níveis dependem de ratios de força dos devices (ex.: pseudo-nMOS).",
    example: "Troca static power por menos transistors vs CMOS complementar.",
  },
  "unit interval": {
    def: "Um symbol period num link serial; a largura do eye é medida em UIs.",
    example: "Jitter e ISI encolhem a porção aberta do eye.",
  },
  LVCMOS: {
    def: "Família de padrão I/O CMOS de baixa voltage usada amplamente on-chip e em boards.",
    example: "Misturar com TTL pode precisar de level shifters.",
  },
  regeneration: {
    def: "Restaurar voltages degradadas aos rails via alto ganho em torno do switch point.",
    example: "Uma VTC de inversor íngreme regenera; uma ladder RC passiva não.",
  },
  HBM3: {
    def: "High Bandwidth Memory gen-3 — DRAM empilhada em interposer/base die.",
    example: "Alimenta GPUs/accelerators quando bandwidth LPDDR não basta.",
  },
  RRAM: {
    def: "Resistive RAM guardando dados em estados de resistência comutáveis.",
    example: "Candidata a NVM densa e compute-in-memory analógico.",
  },
  "setup fix": {
    def: "Mudanças ECO/lógica que aceleram um path lento demais para o data cumprir a borda de setup.",
    example: "Upsize, buffer, retime ou useful-skew no capture clock.",
  },
  "hold fix": {
    def: "Adicionar delay num path rápido demais para o data permanecer estável no hold time.",
    example: "Delay cells são frequentemente inseridas após CTS nos corners críticos de hold.",
  },
  CPPR: {
    def: "Common-path pessimism removal (também CRPR) creditando uncertainty compartilhada de clock.",
    example: "Evita double-counting de OCV no trunk comum launch/capture.",
  },
  "power switch": {
    def: "Rede FET header/footer que conecta/desconecta um power domain.",
    example: "Enable em estágios limita inrush ao acordar islands grandes.",
  },
  "always-on": {
    def: "Lógica mantida powered para controlar wakes, RTC e isolation enquanto cores dormem.",
    example: "Área AON é minimizada porque sempre vaza (leak).",
  },
  "UPF isolation": {
    def: "Regras de power-intent clamando signals em crossings de domain off.",
    example: "A polaridade do clamp deve bater com valores seguros do receiver na strategy UPF.",
  },
  "stuck-at fault": {
    def: "Modelo de fault em que um node fica permanentemente SA0 ou SA1.",
    example: "ATPG busca patterns que detectam, propagam e observam cada stuck-at.",
  },
  "transition fault": {
    def: "Modelo slow-to-rise/fall exigindo testes at-speed two-vector.",
    example: "Pega defeitos de timing que patterns stuck-at perdem.",
  },
  "scan compression": {
    def: "Lógica on-chip de decompress/compact reduzindo channels e tempo de ATE.",
    example: "Compactors estilo EDT precisam de X-masking para unknowns.",
  },
  IJTAG: {
    def: "Network IEEE 1687 acessando instruments on-chip a partir do TAP.",
    example: "Sensors e engines MBIST ficam em segments reconfiguráveis.",
  },
  controllability: {
    def: "Quão facilmente um node pode ser dirigido a 0/1 a partir de pontos controláveis.",
    example: "Scan melhora fortemente a controllability do estado sequential.",
  },
  observability: {
    def: "Quão facilmente o valor de um node pode ser visto num ponto de observation.",
    example: "Scan-out e test points sobem a observability de lógica enterrada.",
  },
  "bridging fault": {
    def: "Modelo de defect para shorts entre nets com comportamento wired ou dominant.",
    example: "Pode precisar de patterns IDDQ ou at-speed além de stuck-at.",
  },
  "cell-aware ATPG": {
    def: "ATPG usando modelos de defect intra-cell da caracterização da library.",
    example: "Sobe coverage de opens/shorts dentro de standard cells.",
  },
  "fault diagnosis": {
    def: "Mapear fail data para sítios prováveis de defect para FA e yield learning.",
    example: "Volume diagnosis guia fixes de processo durante o ramp.",
  },
  "March test": {
    def: "Família de algoritmos MBIST que percorre memória com fases ordenadas de read/write.",
    example: "March C- mira faults stuck e coupling em SRAMs.",
  },
  "XY routing": {
    def: "Política dimension-order: termine hops X, depois Y, num mesh.",
    example: "Simples e deadlock-free mas com path diversity limitada.",
  },
  crossbar: {
    def: "Fabric de switch nonblocking conectando inputs livres a outputs livres.",
    example: "Area/energy crescem rápido com o port count N.",
  },
  iSLIP: {
    def: "Algoritmo de matching iterative round-robin para switches input-queued.",
    example: "Rounds request-grant-accept convergem para high throughput.",
  },
  torus: {
    def: "Mesh com links wrap-around reduzindo average hop count.",
    example: "Wires wrap mais longos complicam layout vs um mesh aberto.",
  },
  "NoC deadlock": {
    def: "Espera cíclica de resources entre packets/VCs que para o progresso.",
    example: "Prevenido por turn rules, ordens acíclicas ou escape VCs.",
  },
  "router pipeline": {
    def: "Datapath staged de router NoC (ex.: RC/VA/SA/ST/LT) muitas vezes com speculation.",
    example: "SA especulativo pode cortar cycles mas precisa kill/replay no miss.",
  },
  "Clos network": {
    def: "Fabric multi-stage de crossbars menores, muitas vezes rearrangeably nonblocking.",
    example: "Escala port count melhor que um crossbar gigante único.",
  },
  ITTAGE: {
    def: "Predictor tagged de history geométrica para targets de branch indireto.",
    example: "Melhora prediction de target de vtable/switch além de um BTB cold.",
  },
  "loop predictor": {
    def: "Conta iterações de loop e depois prevê a edge de exit.",
    example: "Funciona bem em loops contados apertados; mais fraco em bounds variáveis.",
  },
  "stream prefetcher": {
    def: "Detecta runs sequenciais e busca as próximas lines/pages.",
    example: "Sobe bandwidth sequencial; pode poluir em streams curtos.",
  },
  GHB: {
    def: "Global history buffer ligando miss addresses para patterns irregulares de prefetch.",
    example: "Ajuda estruturas linked repetitivas ao custo de pressão de tabela.",
  },
  runahead: {
    def: "Execução especulativa durante um stall longo para aquecer caches, depois rollback.",
    example: "Transforma um miss blocking em trabalho útil de prefetch.",
  },
  "free list": {
    def: "Pool de physical registers disponíveis para alocação no rename.",
    example: "Free list vazia stalla rename até o retire liberar entries.",
  },
  "wakeup/select": {
    def: "Broadcast de tags de result e depois escolha prioritária entre ops ready.",
    example: "CAM match acorda dependents; select arbitra issue ports.",
  },
  "bypass network": {
    def: "Paths de forwarding que enviam results a dependents antes do writeback.",
    example: "Corta stalls RAW; fica caro quando a issue width sobe.",
  },
  MSHR: {
    def: "Miss status holding register que rastreia cache misses outstanding.",
    example: "Faz merge de secondary hits na mesma line para explorar MLP.",
  },
  "load/store queue": {
    def: "Buffers age-ordered para ops de memória, forwarding e checks.",
    example: "Detecta loads prematuros que violam store order.",
  },
  SRRIP: {
    def: "Cache replacement por static re-reference interval prediction.",
    example: "Resiste melhor a scan pollution que stacks LRU clássicas.",
  },
  minterm: {
    def: "Product term que é 1 para exatamente uma combinação de input.",
    example: "SOP canônica é o OR dos minterms do ON-set.",
  },
  maxterm: {
    def: "Sum term que é 0 para exatamente uma combinação de input.",
    example: "POS canônica é o AND dos maxterms do OFF-set.",
  },
  unate: {
    def: "Função monótona numa variável (aparece só true ou só complemented).",
    example: "Variáveis unate simplificam alguns algoritmos de synthesis e test.",
  },
  "Rent's rule": {
    def: "Empírica T ≈ t G^p relacionando gates a terminals/demanda de wiring.",
    example: "Rent exponent alto implica forte pressão de interconnect.",
  },
  "two-flop synchronizer": {
    def: "Par de flops amostrando um signal async para melhorar MTBF.",
    example: "Taxa de falha ainda nonzero; nunca prova de segurança absoluta.",
  },
  "trap entry": {
    def: "Sequência de hardware salvando PC/cause e vetorando para um handler.",
    example: "mepc/mcause/mtvec implementam o path machine-mode.",
  },
  satp: {
    def: "CSR supervisor de address translation/protection selecionando MODE/ASID/PPN.",
    example: "Mudar satp troca o root ativo de page-table.",
  },
  "SFENCE.VMA": {
    def: "Fence invalidando entries TLB após updates de page-table.",
    example: "Pode escopar por ASID e/ou virtual address.",
  },
  "vectored interrupt": {
    def: "Mode mtvec que salta para base+4×cause em interrupts.",
    example: "Corta latency de dispatch vs um handler shared único.",
  },
  WFI: {
    def: "Wait-for-interrupt — hart idle até um IRQ enabled ficar pending.",
    example: "Usado em idle loops; ainda precisa re-check após wake.",
  },
  AIA: {
    def: "Advanced Interrupt Architecture com IRQs message-signaled IMSIC.",
    example: "Escala melhor que lines PLIC wired entre muitos harts.",
  },
  mtimecmp: {
    def: "Register compare CLINT per-hart agendando timer interrupts.",
    example: "OS seta o próximo tick; mtime é tipicamente shared.",
  },
  AXI4: {
    def: "Protocolo AMBA memory-mapped de cinco channels com bursts e IDs.",
    example: "AR/R e AW/W/B desacoplam command, data e response.",
  },
  burst: {
    def: "Transfer multi-beat amortizando um address em muitas data words.",
    example: "Tipos INCR/FIXED/WRAP; masters respeitam boundaries de 4KB.",
  },
  "outstanding transaction": {
    def: "Request in-flight ainda não completed; rastreado por AXI ID.",
    example: "Habilita MLP; responses podem reorder entre IDs diferentes.",
  },
  "gray code pointer": {
    def: "Encoding de pointer com transitions de um bit para multi-bit CDC seguro.",
    example: "Evita full/empty ilegal transitório quando amostrado assincronamente.",
  },
  "elastic pipeline": {
    def: "Stages registered valid/ready que empurram backpressure de forma limpa.",
    example: "Melhora STA vs chains combo de ready.",
  },
  "toggle coverage": {
    def: "Métrica structural de que signals togglearam 0↔1 durante simulation.",
    example: "High toggle ≠ checking correto sem assertions.",
  },
  "cross coverage": {
    def: "Bins joint across multiple coverpoints.",
    example: "Precisa de illegal/ignore bins para controlar combinatorial explosion.",
  },
  "combinational equivalence": {
    def: "Proof de que duas netlists implementam a mesma função Boolean.",
    example: "Usada após synthesis ou ECO contra um golden model.",
  },
  RDC: {
    def: "Análise de reset domain crossing para hazards de async reset.",
    example: "Complementa checks CDC quando resets liberam across clocks.",
  },
  "CDC lint": {
    def: "Scan structural por clock-domain crossings unsafe.",
    example: "Marca buses multi-bit sem synchronizers gray/handshake.",
  },
  "RTL lint": {
    def: "Checks static de style/semantic antes de simulation pesada.",
    example: "Pega width bugs, latches inferred e FSMs frágeis.",
  },
  "SVA assume": {
    def: "Property que constrange o environment formal/sim, não o check do DUT.",
    example: "Mantém proofs dentro de espaços de input legais.",
  },
  vacuity: {
    def: "Assertion passa só porque sua enabling condition nunca ocorre.",
    example: "Análise de cover/antecedent expõe passes vacuous.",
  },
  "functionally complete": {
    def: "Um conjunto de gates que pode expressar qualquer função Boolean.",
    example: "NAND sozinho é complete; XOR sozinho não.",
  },
  "prime implicant": {
    def: "Product term que não pode dropar um literal e continuar implicant.",
    example: "Essential primes devem aparecer em todo SOP minimal.",
  },
  "don't-care": {
    def: "Combinação de input cuja output pode ser escolhida 0 ou 1 para ajudar minimização.",
    example: "Cells X no K-map ampliam groups legais quando safe.",
  },
  "switching threshold": {
    def: "Vm do inversor onde Vin equals Vout na VTC.",
    example: "Strengths p/n skewed deslocam Vm e noise margins.",
  },
  keeper: {
    def: "Device de feedback fraco que segura um dynamic node contra leakage.",
    example: "Deve perder a fight de forma clean during evaluate.",
  },
  "power state table": {
    def: "Tabela UPF de combinações legais de power states de domain.",
    example: "Proíbe mixes ON/OFF ilegais during power-aware simulation.",
  },
  "secondary power": {
    def: "Rail always-on alimentando cells retention/AON while primary VDD is gated.",
    example: "Retention flops guardam state across power-gating.",
  },
  "half-cycle path": {
    def: "Timing path launched e captured em opposite edges do same clock.",
    example: "Recebe roughly half the period; sensitive to duty cycle.",
  },
  "clock-gating check": {
    def: "STA checks de que ICG enables cumprem setup/hold around the clock pulse.",
    example: "Enables unstable glitcham o gated clock.",
  },
  "corruption semantics": {
    def: "Power-aware sim marcando outputs de domain off as unknown unless clamped.",
    example: "Expõe isolation missing no UPF cedo.",
  },
  PLL: {
    def: "Phase-locked loop alinhando um oscillator a uma reference.",
    example: "Multiplica/limpa clocks para SerDes e domains SoC.",
  },
  "insertion loss": {
    def: "Atenuação S21 de um channel versus frequency.",
    example: "Dirige escolha de EQ e maximum reach at a given baud.",
  },
  "controlled impedance": {
    def: "Trace design mirando uma Z0 characteristic para limitar reflections.",
    example: "50Ω single-ended / 100Ω differential are common targets.",
  },
  "µop cache": {
    def: "Cache de micro-ops já decoded que pode pular o decode legacy.",
    example: "Sobe a bandwidth do frontend em hot loops.",
  },
  "test point": {
    def: "Insert DFT de controle/observação para subir cobertura ATPG.",
    example: "Custa área/timing se for excessivo.",
  },
  "path-delay fault": {
    def: "Modelo de falha que exige um path nomeado cumprir um delay sob dois vetores.",
    example: "Mais estrito que transition faults; testes robustos são difíceis.",
  },
  Foveros: {
    def: "Tecnologia Intel 3D face-to-face com TSVs/micro-bumps.",
    example: "Empilha tiers de lógica para bandwidth e footprint.",
  },
  VOQ: {
    def: "Virtual output queueing — filas por destino na entrada do switch.",
    example: "Reduz head-of-line blocking.",
  },
  DRRIP: {
    def: "Replacement de cache com previsão dinâmica de re-reference interval.",
    example: "Faz set-duel de políticas SRRIP para scan vs thrash.",
  },
  Hawkeye: {
    def: "Replacement que aprende de OPT/Belady em amostras.",
    example: "Bate LRU em muitos workloads mistos.",
  },
  VCD: {
    def: "Formato Value Change Dump de atividade de waveform.",
    example: "Simples mas pode ser enorme; FST/FSDB comprimem melhor.",
  },
  SAIF: {
    def: "Switching Activity Interchange Format para toggle/power estimates.",
    example: "Menor que VCD completo para average power.",
  },
  "Magic VLSI": {
    def: "Editor de layout open-source com DRC e extraction.",
    example: "Comum em flows sky130 educacionais ao lado do KLayout.",
  },
  Netgen: {
    def: "Comparador LVS open-source de netlists.",
    example: "Pega devices faltantes e mismatches de conectividade.",
  },
  GF180: {
    def: "PDK aberto GlobalFoundries 180nm para MCU/mixed-signal.",
    example: "Nó open companheiro ao lado de flows classe sky130.",
  },
  CCIX: {
    def: "Interconnect cache-coherent para aceleradores sobre links tipo PCIe.",
    example: "Mindshare posterior em muitos roadmaps foi para CXL.",
  },
  NPU: {
    def: "Unidade de processamento neural especializada em dataflow tensor/matriz.",
    example: "Muitas vezes com host offload e reuse de SRAM local.",
  },
  MESIF: {
    def: "MESI mais Forward — um sharer pode fornecer a linha no snoop.",
    example: "Corta hops de memória em dados shared limpos.",
  },
  "CXL.mem": {
    def: "Modo CXL que mapeia memória de device no espaço cache/memória do host.",
    example: "Expande capacidade com tradeoffs de latência tipo NUMA.",
  },
  TRR: {
    def: "Target Row Refresh — mitigação de Rowhammer que refresca vizinhos de rows quentes.",
    example: "Ajuda, mas padrões sofisticados ainda estressam DRAM.",
  },
  tRFC: {
    def: "Refresh cycle time — timing de DRAM enquanto um refresh completa.",
    example: "Refresh rouba disponibilidade de bank do tráfego de demanda.",
  },
  "bank group": {
    def: "Agrupamento DDR que permite mais ACT/PRE paralelos com regras de espaçamento.",
    example: "Schedulers exploram groups para bandwidth.",
  },
  "patrol scrub": {
    def: "Passe de leitura/correção ECC em background na memória.",
    example: "Achá erros soft latentes antes de acumularem.",
  },
  "Icarus Verilog": {
    def: "Simulador Verilog open event-driven (iverilog).",
    example: "Comum em coursework com dumps VCD.",
  },
  GHDL: {
    def: "Simulador VHDL open-source (muitas vezes com GTKWave).",
    example: "Flows acadêmicos VHDL; NVC é opção moderna relacionada.",
  },
  "IHP PDK": {
    def: "PDK open IHP classe SG13 BiCMOS/RF.",
    example: "Adiciona opções RF/BiCMOS além de PDKs CMOS digitais puros.",
  },
  Xschem: {
    def: "Ferramenta open de schematic capture frequentemente usada com ngspice.",
    example: "Labs analog/mixed-signal ao lado de PnR digital.",
  },
  "AXI4-Lite": {
    def: "AXI simplificado para MMIO de registradores sem bursts/IDs.",
    example: "Comum em CSRs; DMA em massa ainda quer AXI completo.",
  },
  "AMBA CHI": {
    def: "Coherent Hub Interface para fabrics coerentes escaláveis em SoC.",
    example: "Home nodes rastreiam ownership além de snoops simples.",
  },
  backpressure: {
    def: "Controle de fluxo que pausa a fonte quando o sink não aceita dados.",
    example: "Ready/valid ou créditos evitam overrun.",
  },
  QSPI: {
    def: "Quad SPI — quatro linhas de dados para mais bandwidth de flash.",
    example: "Comum em boot flash com execute-in-place.",
  },
  "CAN FD": {
    def: "Controller Area Network com data-rate flexível após arbitragem.",
    example: "Maior payload/bitrate em veículos modernos.",
  },
  TSN: {
    def: "Time-Sensitive Networking — classes de tráfego Ethernet com agenda.",
    example: "Busca latency/jitter limitados com sincronismo de tempo.",
  },
  PTP: {
    def: "Precision Time Protocol (IEEE 1588) para sincronizar relógios na rede.",
    example: "Timestamp em hardware supera marcas só em software.",
  },
  MDIO: {
    def: "Barramento lento de management para registradores PHY Ethernet.",
    example: "Configura speed/duplex ao lado do data path do MAC.",
  },
  RGMII: {
    def: "Interface RGMII reduzida gigabit entre MAC e PHY (dados DDR).",
    example: "Corta pinos vs GMII; skew da placa importa.",
  },
  SWD: {
    def: "Serial Wire Debug — alternativa de dois pinos ao JTAG.",
    example: "Comum em Cortex-M; boundary scan ainda pede pinos tipo JTAG.",
  },
  OCC: {
    def: "Controlador de clock on-chip para shift de scan vs capture at-speed.",
    example: "Permite testes de transição usarem clocks de PLL com segurança.",
  },
  "IEEE 1687": {
    def: "IJTAG — acesso em rede a instrumentos embarcados.",
    example: "Testes retargetáveis além do boundary scan simples.",
  },
  "IEEE 1500": {
    def: "Wrapper padrão de teste para blocos de SoC.",
    example: "Dá a cada core acesso consistente estilo WSP/WPP.",
  },
  "header switch": {
    def: "Transistor de sleep no caminho de VDD (header) ou VSS (footer) para power gating.",
    example: "Dimensionado para leakage vs IR drop e inrush no wake.",
  },
  Razor: {
    def: "Detecção de erro de timing com flops sombra para voltage/frequency especulativos.",
    example: "Detecta chegadas tardias; recupera e pode adaptar DVFS.",
  },
  AVFS: {
    def: "Voltage/frequency scaling adaptativo guiado por monitores, não só tabelas estáticas.",
    example: "Responde a temp, aging e sensores de critical path.",
  },
  "device aging": {
    def: "Deslocamentos de longo prazo como NBTI/HCI que movem timing/power ao longo da vida.",
    example: "O mission profile alimenta margens de confiabilidade.",
  },
  SLM: {
    def: "Silicon lifecycle management — monitoramento de saúde em campo após tapeout.",
    example: "Combina sensores, dados MBIST/IJTAG e analytics.",
  },
  CPF: {
    def: "Common Power Format — linguagem antiga de power intent em grande parte substituída por UPF/1801.",
    example: "Flows modernos padronizam em IEEE 1801 UPF.",
  },
  RMO: {
    def: "Relaxed Memory Order — reordenação agressiva de load/store dentro das regras.",
    example: "Software insere fences/atomics para padrões publish/subscribe.",
  },
  MOB: {
    def: "Memory Order Buffer / fila load-store que rastreia ops de memória in-flight.",
    example: "Encaminha stores para loads e detecta violações de ordem.",
  },
  "LR/SC": {
    def: "Atômicos load-reserved/store-conditional usados em código estilo RISC-V/ARM.",
    example: "Implementa updates lock-free; pode falhar de forma espúria.",
  },
  DSB: {
    def: "Decoded Stream Buffer / caminho de entrega do uop-cache para código quente.",
    example: "Pula o decode legacy quando os uops acertam no DSB.",
  },
  "microcode assist": {
    def: "Expansão por sequencer de ops complexas em fluxos multi-uop.",
    example: "Cantos raros/complexos da ISA custam mais que ops simples.",
  },
  SSB: {
    def: "Speculative Store Bypass — loads especulativos que passam stores mais antigos.",
    example: "Pode criar canais covert; mitigações podem desligar o bypass.",
  },
  Meltdown: {
    def: "Bypass especulativo de permissão que deixa efeitos colaterais em cache antes do squash.",
    example: "Mitigado por técnicas de isolamento como abordagens classe KPTI.",
  },
  CET: {
    def: "Control-flow Enforcement Technology — IBT e/ou shadow stacks em hardware.",
    example: "Endurece ataques de control-flow estilo ROP/JOP quando habilitado.",
  },
  "end-to-end credit": {
    def: "Créditos de controle de fluxo que rastreiam buffer downstream num hop/VC.",
    example: "A latência de retorno limita o throughput efetivo.",
  },
  scratchpad: {
    def: "Memória local gerida por software, sem tags automáticos de cache.",
    example: "Latência previsível; o programador coloca os dados.",
  },
  "recovery time": {
    def: "Tempo mínimo que o reset async deve ficar estável antes da borda de clock após o release.",
    example: "Análogo a setup para pinos de reset.",
  },
  "removal time": {
    def: "Tempo mínimo que o reset async deve permanecer assertado após uma borda de clock.",
    example: "Análogo a hold para pinos de reset.",
  },
  "min pulse width": {
    def: "Menor fase high ou low legal de um clock num flop.",
    example: "Duty/jitter/skew podem erodir pulsos.",
  },
  "spread-spectrum clocking": {
    def: "Modulação de frequência que espalha picos de EMI.",
    example: "Adiciona jitter efetivo que o timing deve absorver.",
  },
  Sv39: {
    def: "Esquema de memória virtual RISC-V de três níveis com VAs de 39 bits.",
    example: "Page tables Sv39 comuns no Linux com ASIDs.",
  },
  "Zba/Zbb": {
    def: "Subconjuntos bitmanip RISC-V para matemática de endereço e ops de bits.",
    example: "Ops estilo shNadd enxugam sequências quentes de addressing.",
  },
  OpenSBI: {
    def: "Firmware open da supervisor binary interface em M-mode.",
    example: "Atende ecalls de kernels em S-mode.",
  },
  DMI: {
    def: "Debug Module Interface na arquitetura de debug RISC-V.",
    example: "Probes externas haltam harts e acessam CSRs.",
  },
  "device tree": {
    def: "Descrição de hardware passada ao OS no boot (DTB).",
    example: "Descreve MMIO, IRQs e clocks sem hard-code.",
  },
  "two-stage translation": {
    def: "Guest VA→IPA e depois IPA→PA sob um hypervisor.",
    example: "Walks G-stage + VS-stage custam pressão extra de TLB.",
  },
  CoreSight: {
    def: "Tecido de trace/debug embarcado classe ARM (trace de SoC conceitualmente similar).",
    example: "Concentra trace de PC/dados para bring-up.",
  },
  "LUT packing": {
    def: "Mapeamento de várias funções pequenas numa LUT/fracturable LUT de FPGA.",
    example: "Sobe utilization; packing ruim pode alongar rotas.",
  },
  "BRAM inference": {
    def: "Mapeamento de síntese de memórias em tiles de block RAM de FPGA.",
    example: "Estilos async-read costumam forçar distributed RAM.",
  },
  "DSP slice": {
    def: "Bloco hard de multiplicador/acumulador em FPGAs.",
    example: "MACs pipelinados vencem aritmética em soft logic.",
  },
  "partial reconfiguration": {
    def: "Regravação de uma região FPGA enquanto o static shell continua rodando.",
    example: "Precisa de isolation e handoff limpo da fronteira PR.",
  },
  "routing congestion": {
    def: "Escassez local de tracks forçando desvios e atraso.",
    example: "Aparece como mapas de overflow e regressões de setup.",
  },
  "dummy fill": {
    def: "Metal/poly não funcional inserido para densidade/CMP.",
    example: "Adiciona capacitância; guiado por regras de densidade da foundry.",
  },
  eFuse: {
    def: "Bits fusíveis programáveis uma vez para chaves/trim/config.",
    example: "Irreversível; usado em provisionamento seguro.",
  },
  "secure boot": {
    def: "Cadeia de confiança que verifica imagens assinadas a partir da ROM imutável.",
    example: "O primeiro estágio deve ser imutável e mínimo.",
  },
  "fault injection": {
    def: "Glitch de clock/tensão/EM para induzir comportamento seguro falho.",
    example: "Checks redundantes e sensores endurecem contra skips.",
  },
  "CLFLUSH/CLWB": {
    def: "Instruções que fazem write-back (e opcionalmente invalidam) uma cache line.",
    example: "Usadas para persistência e alguns protocolos de coerência de I/O.",
  },
  "non-temporal store": {
    def: "Store que minimiza alocação/poluição de cache para dados streaming.",
    example: "Cópias enormes mantêm working sets mais quentes na cache.",
  },
  "snoop filter": {
    def: "Estrutura que suprime snoops de coerência que uma cache não pode precisar.",
    example: "Escala meshes melhor que broadcast puro.",
  },
  "CXL.cache": {
    def: "Modo de protocolo CXL que permite a um device fazer cache da memória do host.",
    example: "Distinto da expansão de capacidade .mem.",
  },
  "write-combining": {
    def: "Bufferização que mescla stores para melhorar throughput de device memory.",
    example: "Visibilidade mais fraca que DRAM write-back cacheable.",
  },
  "home agent": {
    def: "Endpoint de coerência que completa transações para um home/slice de endereço.",
    example: "Tracking de ownership estilo directory em meshes.",
  },
  TrustZone: {
    def: "Split secure/non-secure classe ARM para memória e devices.",
    example: "Software monitor troca worlds com cuidado.",
  },
  "SEV/TDX": {
    def: "Tecnologia de VM confidencial com criptografia/atestação de memória vs host.",
    example: "Desloca confiança para longe do hypervisor.",
  },
  SPDM: {
    def: "Security Protocol and Data Model para autenticação de devices em links.",
    example: "Combina com ideias de criptografia de link como IDE.",
  },
  "6T SRAM": {
    def: "Célula SRAM de seis transistors com inversores cruzados e FETs de acesso.",
    example: "Estabilidade de leitura luta com habilidade de escrita via sizing.",
  },
  SNM: {
    def: "Static noise margin — ruído que a célula aguenta antes de flipar.",
    example: "Borboletas de leitura encolhem quando os devices de acesso são fortes.",
  },
  "8T SRAM": {
    def: "Célula SRAM com read port decoupled para melhor estabilidade de leitura.",
    example: "Comum em RF/cache low-voltage com custo de área.",
  },
  CAM: {
    def: "Memória content-addressable que casa chaves em paralelo.",
    example: "TLBs e algumas tabelas de rede usam CAM/TCAM.",
  },
  "charge sharing": {
    def: "Redistribuição de carga que derruba nós dinâmicos via caps intermediárias.",
    example: "Mitigada por keepers e topologia cuidadosa.",
  },
  "pulse synchronizer": {
    def: "Circuito CDC que preserva ou expande eventos estreitos entre clocks.",
    example: "Toggle sync evita perder pulsos de um ciclo.",
  },
  "Tomasulo tag": {
    def: "Token de readiness de operando anunciado na completion do resultado.",
    example: "Stations casam tags em vez de nomes de registradores arch.",
  },
  PRF: {
    def: "Physical register file que respalda registradores arquiteturais renomeados.",
    example: "Free list recicla entradas no retire após reclaim safe em squash.",
  },
  "issue queue": {
    def: "Estrutura que segura ops até wakeup/select as emitir para EUs.",
    example: "IQ cheia faz back-pressure em rename/dispatch.",
  },
  interlock: {
    def: "Stall de hardware inserido quando um hazard não pode ser resolvido por forwarding.",
    example: "Bubbles clássicos de load-use em pipes de 5 estágios.",
  },
  "pipeline flush": {
    def: "Squash de ops younger em mispredict/trap com rollback de estado.",
    example: "Exceptions precisas retiram ops older primeiro.",
  },
  NMI: {
    def: "Interrupt não mascarável para faults críticos.",
    example: "Bypassa enables comuns; handlers precisam ser robustos.",
  },
  AMO: {
    def: "Operação atômica de memória que faz RMW no memory system.",
    example: "Precisa de path coerente visível a todos os agentes.",
  },
  "H-tree": {
    def: "Topologia de clock tree balanceada que equaliza o atraso de inserção.",
    example: "Espelha ramos para cortar skew sistemático.",
  },
  DLL: {
    def: "Delay-locked loop que alinha bordas sem multiplicar frequência.",
    example: "Comum para deskew e controle de delay estilo DRAM.",
  },
  "frac-N PLL": {
    def: "PLL com divisão fracionária para passos finos de frequência.",
    example: "Adiciona tradeoffs de spur/jitter versus integer-N.",
  },
  set_case_analysis: {
    def: "Setting SDC de constante/mode que poda paths STA impossíveis.",
    example: "Útil para scan enable; perigoso se abusado no funcional.",
  },
  LVF: {
    def: "Liberty Variation Format com sigma de timing dependente de slew/load.",
    example: "Alimenta STA estatística classe POCV.",
  },
  "glitch consumption": {
    def: "Filtragem no receptor de pulsos de ruído estreitos abaixo da largura de upset.",
    example: "Só a altura do pico não decide falhas SI funcionais.",
  },
  "inrush current": {
    def: "Pico de corrente ao carregar um domínio recém-energizado.",
    example: "Precisa de sequenciamento soft-start pelos header switches.",
  },
  POR: {
    def: "Power-on reset que segura a lógica até as supplies serem válidas.",
    example: "Impede rodar com rails desconhecidos no boot.",
  },
  BOD: {
    def: "Detector de brown-out que dispara com queda da tensão de supply.",
    example: "Força reset/estado seguro em campo.",
  },
  "jitter budget": {
    def: "Alocação de jitter de período/fase entre PLL, supply e SI.",
    example: "Jitter de período taxa principalmente a margem de setup.",
  },
  "clock mesh": {
    def: "Rede de clock em grade que média o skew local.",
    example: "Gasta power/metal versus uma árvore pura.",
  },
  scrambler: {
    def: "Whitener que garante densidade de transição para lock do CDR.",
    example: "Formas self-synchronous podem multiplicar erros de bit.",
  },
  "Go-Back-N": {
    def: "ARQ que rebobina a janela de envio após um NAK.",
    example: "Mais simples que selective repeat; desperdiça bandwidth em RTT longo.",
  },
  "WRR/DRR": {
    def: "Schedulers weighted/deficit round-robin para fairness entre classes.",
    example: "Evita starvation pura de classes baixas por prioridade estrita.",
  },
  "TC/VC": {
    def: "Mapeamento traffic class → virtual channel para fluxos ordenados.",
    example: "Poucos VCs revivem head-of-line blocking.",
  },
  "clock compensation": {
    def: "Insert/delete de skip ordered sets no elastic buffer para drift em ppm.",
    example: "Evita underrun/overrun entre clocks ligeiramente diferentes.",
  },
  "hot reset": {
    def: "Reset dirigido in-band que retreina o link sem perda total de power.",
    example: "Software muitas vezes vê devices reenumerarem em parte.",
  },
  ATS: {
    def: "Address Translation Services que cacheiam mapas IOMMU no device.",
    example: "PRI trata page faults; o IOMMU continua a autoridade.",
  },
  PASID: {
    def: "Process Address Space ID que etiqueta DMA multi-contexto.",
    example: "Habilita shared virtual memory atrás de um BDF de device.",
  },
  "flit CRC": {
    def: "Check de integridade por flit que habilita retry hop ou e2e.",
    example: "Buffers de retry adicionam latência em links store-and-forward.",
  },
  "load replay": {
    def: "Reexecução de um load após forward ou check de ordem falho.",
    example: "Muitas vezes por mismatches de size/alignment.",
  },
  "move elimination": {
    def: "Remoção no rename de moves entre registradores sem EU.",
    example: "Economiza bandwidth de issue em cadeias de cópia.",
  },
  "zero idiom": {
    def: "Padrão de instrução reconhecido como escrita de zero sem dependência.",
    example: "xor reg,reg é um caso clássico x86.",
  },
  LSD: {
    def: "Loop stream detector que faz stream de loops minúsculos já decoded.",
    example: "Corta power/bandwidth de fetch do frontend.",
  },
  "memory disambiguation": {
    def: "Permitir loads além de stores desconhecidos quando previstos independentes.",
    example: "Checado quando os endereços de store resolvem.",
  },
  "branch confidence": {
    def: "Estimativa de certeza da previsão usada para frear especulação.",
    example: "Baixa confiança pode tomar caminhos mais seguros e lentos.",
  },
  pLRU: {
    def: "Replacement pseudo-LRU que aproxima LRU com menos bits.",
    example: "Tree-PLRU é comum em caches altamente associativas.",
  },
  "skewed-associative": {
    def: "Cache que usa índices/hashes diferentes por way.",
    example: "Reduz conflict misses sistemáticos versus um único hash.",
  },
  "non-inclusive cache": {
    def: "Outer cache que não é obrigado a conter todas as lines do inner.",
    example: "Sobe capacidade efetiva; complica filtragem de snoop.",
  },
  "sectored cache": {
    def: "Uma tag compartilhada por vários sectors com valid independente.",
    example: "Economiza área de tag; uso parcial pode desperdiçar bandwidth.",
  },
  "FR-FCFS": {
    def: "Escalonamento DRAM que prefere row hits ready a conflitos older.",
    example: "Alto throughput; pode starvar threads com pouca locality.",
  },
  "PAR-BS": {
    def: "Escalonamento em batches que limita unfairness mantendo row hits.",
    example: "Forma batches para requests progredirem.",
  },
  "critical-word first": {
    def: "Devolver o beat pedido de um line fill antes do resto.",
    example: "Corta latência load-to-use em misses.",
  },
  "first-touch NUMA": {
    def: "Colocar a page no nó que primeiro faz fault/write nela.",
    example: "Init num só thread pode remotizar todos os dados sem querer.",
  },
  "write drain": {
    def: "Dreno em burst da write queue DRAM para desobstruir reads.",
    example: "Equilibra latência de read contra bursts de write.",
  },
  RRIP: {
    def: "Família de replacement por previsão de intervalo de re-reference.",
    example: "Insert-as-distant resiste melhor a scan pollution que LRU.",
  },
  "Booth encoding": {
    def: "Recodificação de multiplicador que reduz linhas de partial product.",
    example: "Booth radix-4 é comum em multiplicadores modernos.",
  },
  "SRT division": {
    def: "Divisão por recorrência de dígitos com remainders redundantes.",
    example: "Radix maior precisa de tabelas de dígito de quociente mais largas.",
  },
  bfloat16: {
    def: "Float de 16 bits que mantém o range de expoente do fp32 com menos bits de fração.",
    example: "Popular em datapaths de treino/inferência ML.",
  },
  "Q-format": {
    def: "Formato de ponto fixo com scaling fracionário implícito.",
    example: "Qm.n precisa alinhar pontos binários antes do add.",
  },
  NaN: {
    def: "Valor floating Not-a-Number; variantes quiet vs signaling.",
    example: "Regras de propagação afetam numérica reproduzível.",
  },
  "Petrick's method": {
    def: "Enumeração booleana de covers de prime implicants após os essentials.",
    example: "Acha um cover mínimo quando K-maps não escalam.",
  },
  "dynamic hazard": {
    def: "Múltiplas transições de saída para uma única mudança de entrada.",
    example: "Precisa análise multi-nível além de covers estáticos.",
  },
  "contamination delay": {
    def: "Delay mínimo até a saída poder começar a mudar.",
    example: "Emparelha com checks de hold como t_cd / t_hold.",
  },
  "inertial delay": {
    def: "Modelo de delay que rejeita pulsos mais estreitos que o delay.",
    example: "Filtra glitches de sim; difere do pure transport shift.",
  },
  "transport delay": {
    def: "Modelo de delay que desloca no tempo a waveform inteira.",
    example: "Preserva pulsos estreitos que o inertial descartaria.",
  },
  "four-value logic": {
    def: "Abstração 0/1/X/Z para simulação digital.",
    example: "X é desconhecido; Z é high-impedance sem driver.",
  },
  "drive strength": {
    def: "Modelo de resolução strong/weak/Z para nets multi-driver.",
    example: "Strong 0 vence um weak pull-up na sim.",
  },
  "wired-OR": {
    def: "Net compartilhado que combina drivers open-drain/open-collector.",
    example: "Precisa pull-up; attach push-pull contende.",
  },
  "delta cycle": {
    def: "Iteração de tempo zero que ordena eventos dentro de um timestamp.",
    example: "Expõe races NBA/zero-delay em sim HDL.",
  },
  "pass transistor": {
    def: "FET único que passa um nível com queda de threshold numa polaridade.",
    example: "nMOS passa 0 forte e 1 degradado.",
  },
  "sense amplifier": {
    def: "Amplificador que resolve pequenos diferenciais de bitline na leitura.",
    example: "Permite bitlines low-swing em SRAM.",
  },
  MTCMOS: {
    def: "CMOS multi-threshold usando FETs de sleep para gatear power.",
    example: "Headers high-Vt com lógica low-Vt rápida.",
  },
  "SV interface": {
    def: "Bundle SystemVerilog de sinais com views modport.",
    example: "Limpa conectividade DUT/TB versus port lists longas.",
  },
  "clocking block": {
    def: "Construct de TB que amostra/dirige em skews de clock definidos.",
    example: "Remove races no mesmo tempo com o DUT.",
  },
  "assume-guarantee": {
    def: "Estilo formal: assumes limitam o env, asserts checam o DUT.",
    example: "Over-assume esconde bugs; under-assume gera false fails.",
  },
  BIRA: {
    def: "Análise de redundância built-in mapeando falhas para rows/cols sobressalentes.",
    example: "Emparelha com MBIST para memórias reparáveis.",
  },
  "power intent": {
    def: "Side-file UPF/CPF descrevendo domains, isolation, retention.",
    example: "Mantido consistente com RTL e implementation.",
  },
  CRPR: {
    def: "Remoção de pessimismo de caminho comum em paths de clock no STA.",
    example: "Credita uncertainty compartilhada launch/capture com cuidado.",
  },
  "UVM agent": {
    def: "Bundle sequencer + driver + monitor para uma interface.",
    example: "Unidade padrão de reuse em testbenches UVM.",
  },
  "sequence item": {
    def: "Objeto de transaction randomizável driven por uma sequence.",
    example: "Copiado/comparado em scoreboards.",
  },
  "UVM factory": {
    def: "Mecanismo create/override para trocar components do TB.",
    example: "Overrides no nível de test without editing parents.",
  },
  config_db: {
    def: "set/get hierárquico para VIFs e knobs de configuração.",
    example: "set before get across build phases.",
  },
  RV32I: {
    def: "ISA inteira base 32-bit do RISC-V com 32 GPRs e x0=0.",
    example: "Só loads/stores tocam memória na base.",
  },
  mtvec: {
    def: "CSR base do trap-vector de machine para exceptions/interrupts.",
    example: "Trabalha com mcause e mepc nos traps.",
  },
  placement: {
    def: "Atribuir locais de células sob WL/timing/congestion.",
    example: "Legalization encaixa em sites após global place.",
  },
  "density fill": {
    def: "Shapes dummy que cumprem regras de densidade CMP da foundry.",
    example: "Pode adicionar parasitic indesejado perto de nets críticas.",
  },
  SSN: {
    def: "Simultaneous switching noise / ground bounce por di/dt de IO.",
    example: "Indutância de package e return paths fracos pioram.",
  },
  "restorative logic": {
    def: "Estágios com ganho que regeneram níveis em direção aos rails.",
    example: "Divisores resistivos não regeneram.",
  },
  "valid voltage band": {
    def: "Regiões high/low reconhecidas na abstração digital.",
    example: "Banda inválida liga a risco de metastability.",
  },
  "Gray pointer CDC": {
    def: "Ponteiros multi-bit Gray-coded para CDC de async FIFO.",
    example: "Mudança de um bit facilita segurança do synchronizer.",
  },
  CLB: {
    def: "Bloco de lógica configurável de FPGA: LUTs, carry e FFs.",
    example: "Packing equilibra pressão de LUT vs FF.",
  },
  bitstream: {
    def: "Imagem de configuração da FPGA que programa o fabric no boot.",
    example: "FPGAs SRAM perdem isso no power-down.",
  },
  "timing slack": {
    def: "Margem entre required e arrival times no STA.",
    example: "Slack negativo significa path falhando.",
  },
  "setup closure": {
    def: "Edits/constraints que tornam o setup slack não negativo.",
    example: "Rewrite, upsize, skew ou multicycle com cuidado.",
  },
  "hold closure": {
    def: "Edits que satisfazem requisitos de hold em min-delay.",
    example: "Buffers ajudam; overfix pode quebrar setup.",
  },
  XDC: {
    def: "Arquivo de constraints de timing estilo Xilinx (família SDC).",
    example: "create_clock e exceptions guiam o STA.",
  },
  ILA: {
    def: "Analisador lógico on-chip que captura probes post-place.",
    example: "Qualidade do trigger vence dump de todas as nets.",
  },
  "timing window": {
    def: "Limites early/late de path sob variação para setup/hold.",
    example: "Janelas de IO precisam de board flight times.",
  },
  "IO bank": {
    def: "Grupo de pinos FPGA compartilhando VCCO e standards compatíveis.",
    example: "Tensões mistas no mesmo bank são ilegais.",
  },
  "read-during-write": {
    def: "Comportamento de BRAM quando o mesmo endereço é lido e escrito.",
    example: "Deve ser especificado em modos true dual-port.",
  },
  "np-domino": {
    def: "Estágios dinâmicos N/P alternados (zipper) sem invs extras.",
    example: "Mais ruidoso que static CMOS; tradeoffs footed vs footless.",
  },
  "release consistency": {
    def: "Release publica; acquire observa writes anteriores.",
    example: "Emparelha com fences/atomics em modelos fracos.",
  },
  "K-map don't-care": {
    def: "Células X usáveis para enlarge power-of-two groups.",
    example: "Não force X no onset às cegas.",
  },
  "unity-gain point": {
    def: "Ponto da VTC onde |dVout/dVin|=1 definindo VIL/VIH.",
    example: "Define cantos de noise margin estática.",
  },
  fanout: {
    def: "Número de loads que um gate dirige; sobe delay.",
    example: "Buffer chains restauram edges em nets enormes.",
  },
  "register rename": {
    def: "Mapear regs arch para físicos para remover WAR/WAW.",
    example: "Mispredicts restauram o rename map.",
  },
  "ROB commit": {
    def: "Retirement in-order de results OOO para o architected state.",
    example: "Permite precise exceptions na head.",
  },
  "ILP wall": {
    def: "Limites de parallelism no nível de instrução por true deps/control/mem.",
    example: "Rename não remove RAW verdadeiro.",
  },
  "VLIW bundle": {
    def: "Long instruction empacotada pelo compiler com ops independentes.",
    example: "HW mais simples; NOPs em stalls imprevisíveis.",
  },
  "SIMD lane": {
    def: "Elemento de datapath paralelo que opera em elementos packed.",
    example: "Explora DLP; pode precisar gather/predication.",
  },
  "nonblocking assignment": {
    def: "NBA Verilog (<=) atualiza after the active region.",
    example: "Padrão para codificar flops edge-triggered.",
  },
  "generate block": {
    def: "Replicação/parametrização de hardware em elaboration-time.",
    example: "Não é loop de runtime da simulação.",
  },
  "ASM chart": {
    def: "Chart de máquina de estados algorítmica ligando controle e datapath.",
    example: "State boxes, decisions, conditional outputs.",
  },
  "datapath-controller": {
    def: "Split entre unidades operativas e enables de controle sequenciado.",
    example: "Congele contratos ready/valid cedo.",
  },
  "SOP/POS duality": {
    def: "Formas minterm sum-of-products vs maxterm product-of-sums.",
    example: "De Morgan e AOI/OAI mapeiam entre elas.",
  },
  "MOESI Owned": {
    def: "Estado de dirty-sharing que pode fornecer data sem writeback primeiro.",
    example: "Corta bandwidth versus forced WB-to-S.",
  },
  "write-invalidate": {
    def: "Estilo de coerência que descarta sharers num write.",
    example: "Bom para migratory writers; oposto de update.",
  },
  "write-back cache": {
    def: "Adia writes de memória until dirty-line eviction.",
    example: "Economiza bandwidth versus write-through.",
  },
  "two's complement": {
    def: "Encoding inteiro com peso negativo no MSB; neg=not+1.",
    example: "O mesmo adder faz add e subtract.",
  },
  "sign-magnitude": {
    def: "Bit de sinal mais magnitude; aritmética estranha/zero duplo.",
    example: "Menos comum em datapaths de ALU que two's.",
  },
  "exponent bias": {
    def: "Expoente armazenado = true + bias para compare unsigned.",
    example: "IEEE reserva padrões all0/all1.",
  },
  "control hazard": {
    def: "Incerteza do próximo PC em branches/jumps.",
    example: "Predict + flush no mispredict.",
  },
  "structural hazard": {
    def: "Conflito de porta de recurso entre estágios de pipeline.",
    example: "Harvard I/D ou MEM multiport ajuda.",
  },
  "essential prime": {
    def: "Prime implicant que cobre unicamente algum minterm.",
    example: "Deve aparecer em todo cover mínimo.",
  },
  demux: {
    def: "Desvia uma entrada de dados para uma de muitas saídas.",
    example: "Seleciona destino; ideia dual ao mux.",
  },
  "leading-zero count": {
    def: "Conta zeros do topo até o primeiro 1; ajuda normalize.",
    example: "Feito com priority encode + tree reduce.",
  },
  "arithmetic shift": {
    def: "Shift à direita que replica o bit de sinal (SRA).",
    example: "Difere do SRL logical com fill de zeros.",
  },
  "byte enable": {
    def: "Strobes de write por byte num data bus.",
    example: "Necessário para sub-word stores.",
  },
  "DMA descriptor": {
    def: "Estrutura em memória que descreve uma transferência DMA.",
    example: "Engines percorrem rings/queues de descriptors.",
  },
  "UART frame": {
    def: "Empacotamento start/data/parity/stop em serial async.",
    example: "Baud mismatch causes framing errors.",
  },
  involution: {
    def: "Duplo complemento cancela: ¬¬x=x.",
    example: "Com De Morgan, permite bubble pushing.",
  },
  "VTC regions": {
    def: "Bandas low, transition e high na curva de transferência.",
    example: "Cascata afia thresholds digitais.",
  },
  "master-slave FF": {
    def: "Flop edge-triggered a partir de duas latches em série em fases opostas.",
    example: "Uma latch sozinha é só level-sensitive.",
  },
  "JK flip-flop": {
    def: "FF com entradas J/K para set, reset, hold e toggle.",
    example: "J=K=1 faz toggle na borda ativa.",
  },
  LFSR: {
    def: "Shift register com feedback linear para sequências pseudoaleatórias.",
    example: "Poly primitivo → período 2^n−1.",
  },
  "clock enable": {
    def: "Qualificação síncrona de flops sem AND glitchy no clk.",
    example: "Prefira ICG ou mux de recirculate.",
  },
  "stick diagram": {
    def: "Topologia CMOS simbólica antes da geometria real.",
    example: "Euler paths mantêm diffusion contínua.",
  },
  latchup: {
    def: "SCR parasitário que faz crowbar entre supplies em CMOS.",
    example: "Well/substrate taps sobem a holding current.",
  },
  "velocity saturation": {
    def: "Limite de velocidade dos carriers at high E-fields.",
    example: "Idsat com dependência de L mais fraca que long-channel.",
  },
  GIDL: {
    def: "Gate-induced drain leakage em MOSFETs off.",
    example: "Pior com high Vdg / thin oxide.",
  },
  "hot-carrier injection": {
    def: "Carriers energéticos danificando gate oxide near drain.",
    example: "Envelhece devices; derate V and L.",
  },
  "cover overlap": {
    def: "Onset compartilhado entre products SOP.",
    example: "Overlap de consensus pode matar static-1 hazards.",
  },
  associativity: {
    def: "Número de lines por set de cache (1=direct-mapped).",
    example: "Maior assoc corta conflict misses; custa tags.",
  },
  VIPT: {
    def: "Acesso de cache virtually indexed, physically tagged.",
    example: "Sobrepõe TLB; cuidado com synonyms se o index escapa do page offset.",
  },
  "stride prefetch": {
    def: "Prefetch de hardware que aprende strides de endereço constantes.",
    example: "Ajuda streams; pode poluir com strides ruins.",
  },
  JTAG: {
    def: "TAP IEEE 1149.1 para boundary scan e debug.",
    example: "TCK/TMS/TDI/TDO; células entre pino e core.",
  },
  "SPI mode": {
    def: "Par CPOL/CPHA que define idle do clock SPI e borda de sample.",
    example: "Full-duplex MOSI/MISO com chip selects.",
  },
  "I2C open-drain": {
    def: "Bus wired-AND com pull-ups para compartilhamento multi-master.",
    example: "Clock stretching e START/STOP em SDA.",
  },
  "functional decomposition": {
    def: "Expressar f como g(h(X),Y) quando a estrutura permite.",
    example: "Charts Ashenhurst–Curtis guiam lógica multinível.",
  },
  "implication table": {
    def: "Tabela pairwise de compatibilidade de estados para minimização de FSM.",
    example: "Pares implied podem forçar incompatibilidade.",
  },
  "static discipline": {
    def: "Outs válidas devem cair nos valid-ins do receiver com margem.",
    example: "Forbidden zone alinha com a transição da VTC.",
  },
  "synchronous counter": {
    def: "Contador em que todos os flops compartilham a mesma borda de clock.",
    example: "Evita glitches de decode intermediários do ripple.",
  },
  "up/down counter": {
    def: "Contador binário com select de direção para passos ±1.",
    example: "Costuma combinar com load e terminal-count.",
  },
  prescaler: {
    def: "Divisor de clock que gera ticks mais lentos para timers/baud.",
    example: "Geradores de baud UART usam divides inteiros.",
  },
  debounce: {
    def: "Filtro que ignora bordas de bounce de switch mecânico.",
    example: "Counters de sample estável ou votos em shift.",
  },
  "one-shot": {
    def: "Circuito que produz um pulso por borda de trigger.",
    example: "Par FF detector de borda ou monostable.",
  },
  "AOI gate": {
    def: "Complex gate CMOS AND-OR-INVERT num único estágio.",
    example: "Menos estágios que árvores NAND discretas.",
  },
  "open-drain": {
    def: "Driver que só sinta; high via pull-up externo.",
    example: "Permite buses wired como I2C.",
  },
  "Schmitt trigger": {
    def: "Buffer com histerese entre thresholds rise/fall.",
    example: "Limpa inputs digitais lentos ou ruidosos.",
  },
  XNOR: {
    def: "Gate de equality / even-parity; complemento do XOR.",
    example: "1 iff as entradas coincidem.",
  },
  "ties-to-even": {
    def: "Rounding IEEE default em casos halfway exatos.",
    example: "Escolhe o LSB par para reduzir bias.",
  },
  qNaN: {
    def: "NaN quiet que propaga sem sinalizar invalid.",
    example: "Default preferido para muitos resultados ausentes.",
  },
  "dual-rail": {
    def: "Encoding async com dados 01/10 e spacers null.",
    example: "Suporta handshakes com completion detection.",
  },
  ESOP: {
    def: "Soma exclusiva de produtos (XOR de conjunções).",
    example: "Natural para lógica pesada em parity.",
  },
  "sync chain": {
    def: "Série de flops usada para ressincronizar um input async.",
    example: "Profundidade troca MTBF por latency.",
  },
  "async FIFO flags": {
    def: "Full/empty a partir da comparação de ponteiros Gray de read/write.",
    example: "Muitas vezes desperdiça um slot para full limpo.",
  },
  "Gray code": {
    def: "Código de distância unitária; adjacentes diferem por um bit.",
    example: "g=b⊕(b>>1); bom para ponteiros async.",
  },
  "canonical SOP": {
    def: "Soma de todos os minterms do onset a partir da truth table.",
    example: "Ponto de partida antes da minimização.",
  },
  always_ff: {
    def: "Proc SystemVerilog destinado a lógica sequencial clockada.",
    example: "Emparelha com nonblocking assignments.",
  },
  "unique case": {
    def: "Case SV que verifica exclusão mútua dos itens.",
    example: "Pega case items sobrepostos.",
  },
  "carry chain": {
    def: "Recursos hard de FPGA que aceleram o carry binário.",
    example: "Inferido por adders/counters no HDL.",
  },
  "mux tree": {
    def: "Árvore log-depth de muxes para seleção larga.",
    example: "Estilos binary select vs one-hot.",
  },
  "context switch": {
    def: "Salvar/restaurar estado arquitetural de thread num core.",
    example: "GPRs, PC, status; custos de TLB/ASID importam.",
  },
  IPI: {
    def: "Interrupt inter-processador entre harts/cores.",
    example: "Usado para TLB shootdown e reschedule.",
  },
  CAS: { def: "RMW atômico compare-and-swap.", example: "Base de locks; cuidado com ABA." },
  spinlock: {
    def: "Lock busy-wait para critical sections curtas.",
    example: "Faz ping-pong de cache lines sob contenção.",
  },
  HLSM: {
    def: "State machine de alto nível com ações de datapath nos estados.",
    example: "Natural para fluxos multi-cycle ready/valid.",
  },
  "lambda rules": {
    def: "Regras de layout escaláveis em unidades de λ do processo.",
    example: "Abstrai geometria; foundries ainda checam nm.",
  },
  "antenna effect": {
    def: "Risco de dano por carga em gates ligados a metal grande no etch.",
    example: "Diodos/jumps e ratios de área mitigam.",
  },
  "Boolean difference": {
    def: "∂f/∂x = f_x ⊕ f_{x'} medida de sensitividade.",
    example: "Usada em teste e checagens de unateness.",
  },
  "consensus theorem": {
    def: "Identidade xy + x'z = xy + x'z + yz.",
    example: "Adiciona o produto yz que cobre hazards.",
  },
  "fundamental mode": {
    def: "Assunção de FSM async: uma mudança de input, depois settle.",
    example: "Simplifica análise de hazards; limita concorrência.",
  },
  "burst mode": {
    def: "Spec async que permite um burst multi-input definido.",
    example: "Mais rica que fundamental mode; ainda precisa lógica hazard-free.",
  },
  "race-free assignment": {
    def: "Códigos de estado que evitam critical races em mudanças multi-bit.",
    example: "Prefira transições adjacentes de um bit.",
  },
  "unit load": {
    def: "Orçamento DC de fanout normalizado (TTL clássico).",
    example: "Limita quantos inputs uma saída pode dirigir.",
  },
  "level translation": {
    def: "Deslocar thresholds lógicos entre domínios de tensão.",
    example: "TTL↔CMOS e 1.8↔3.3 pedem cuidado.",
  },
  "differential I/O": {
    def: "Sinalização em par que rejeita ruído common-mode.",
    example: "Estilo LVDS low swing com termination.",
  },
  "multilevel factoring": {
    def: "Extrair cubes compartilhados numa rede Booleana.",
    example: "Corta literais; pode adicionar níveis lógicos.",
  },
  "technology mapping": {
    def: "Cobrir o grafo de gates com células de biblioteca.",
    example: "Otimiza delay/area usando drives de célula.",
  },
  "pass-transistor logic": {
    def: "Lógica de steering com devices pass e menos transistores.",
    example: "Precisa restore contra queda de Vt.",
  },
  "np-CMOS": {
    def: "Lógica dinâmica zipper alternando estágios n e p.",
    example: "Rápida mas sensível a ruído vs static CMOS.",
  },
  "stage effort": {
    def: "Produto ρ = g·h·b que guia o sizing de gates.",
    example: "ρ near-optimal costuma ficar perto de 4.",
  },
  "electrical effort": {
    def: "H = Cout/Cin, razão de carga do estágio.",
    example: "Parte do path effort F=GBH.",
  },
  "parasitic delay": {
    def: "Delay p·τ de self-loading independente de H.",
    example: "Cap de diffusion; NORs piores que inverters.",
  },
  "flow table": {
    def: "Tabela de FSM async de estados totais/estáveis vs inputs.",
    example: "Tabelas primitivas antes do merge de compatibles.",
  },
  "prime closed cover": {
    def: "Compatibles maximais fechados sob mapas de next-state.",
    example: "Usado na minimização de FSMs incompletamente especificadas.",
  },
  "unate covering": {
    def: "Problema de covering cuja matriz é unate.",
    example: "Mais fácil que exact cover binate.",
  },
  "period jitter": {
    def: "Variação de longo prazo do período de clock em torno do nominal.",
    example: "Corrói margem de setup ao longo dos ciclos.",
  },
  ISI: {
    def: "Interferência entre símbolos por canais dispersivos.",
    example: "Equalizers reabrem o eye.",
  },
  AWE: {
    def: "Avaliação assintótica de waveform via momentos superiores.",
    example: "Melhora o Elmore de primeiro momento.",
  },
  "indirect predictor": {
    def: "Prediz targets de branches/calls indiretos.",
    example: "iBTB/path hash; RAS só cobre returns.",
  },
  tRCD: {
    def: "Timing DRAM: atraso de ACTIVATE até READ/WRITE.",
    example: "Emparelha com tRP de precharge e janela tRAS.",
  },
  "DRAM refresh": {
    def: "Restore periódico da carga do capacitor DRAM.",
    example: "Rouba bandwidth; a taxa sobe com a temperatura.",
  },
  "encoding tradeoff": {
    def: "Códigos FSM one-hot vs binary em área/velocidade/segurança.",
    example: "One-hot simplifica NSL; binary usa menos FFs.",
  },
  "output encoding": {
    def: "Assignment de estado mirando lógica de saída simples.",
    example: "Pode conflitar com necessidades race-free async.",
  },
  "buffer insertion": {
    def: "Colocar repeaters para linearizar delay RC longo.",
    example: "Além do critical length o delay explode.",
  },
  "wire tapering": {
    def: "Alargar o fio perto do driver para cortar delay Elmore.",
    example: "Limitado por congestion e vias.",
  },
  "load-hit-store": {
    def: "Forward de um load mais novo a partir de dados de um store mais antigo.",
    example: "Precisa match de endereço/tamanho no buffer.",
  },
  "Sheffer stroke": {
    def: "NAND como único conectivo funcionalmente completo.",
    example: "NOT/AND/OR todos construíveis a partir de NAND.",
  },
  ITE: {
    def: "Operador Booleano if-then-else; semântica de mux.",
    example: "ITE(x,f1,f0)=x?f1:f0; bloco de Shannon.",
  },
  "horizontal microcode": {
    def: "Palavras de controle largas e pouco encoded permitindo paralelismo.",
    example: "ROM maior; menos níveis de decode.",
  },
  "vertical microcode": {
    def: "Controle estreito encoded expandido por um decoder.",
    example: "Store menor; mais sequencing.",
  },
  "skewed logic": {
    def: "Sizing assimétrico favorecendo uma direção de transição.",
    example: "HI-skew acelera rises; cuide da borda lenta.",
  },
  CVSL: {
    def: "Família dual-rail de lógica cascode voltage-switch.",
    example: "Loads cross-coupled; cara vs static CMOS.",
  },
  "link budget": {
    def: "Contabilidade de potência do launch até a sensitivity do receiver.",
    example: "Inclui loss e penalties de ISI/XTALK.",
  },
  "Peirce arrow": {
    def: "Conectivo NOR; também base singleton universal.",
    example: "Dual de NAND via De Morgan.",
  },
  "latch vs FF": {
    def: "Latch level-transparent vs flip-flop amostrado na borda.",
    example: "Latches permitem time borrow; janelas abertas longas ferem hold.",
  },
  "setup inequality": {
    def: "Tclk ≥ Tcq + Tpd + Tsu (±termos de skew).",
    example: "Falha quando a lógica é lenta demais para o período.",
  },
  "positive skew": {
    def: "Clock de capture mais tarde que launch; ajuda setup, fere hold.",
    example: "CTS pode adicionar useful skew de propósito.",
  },
  "combinational loop": {
    def: "Ciclo de lógica combo pura sem quebra clockada.",
    example: "Ilegal em RTL sync padrão; muitas vezes latches acidentais.",
  },
  "bubble pushing": {
    def: "Rewrite De Morgan movendo inversões pela rede.",
    example: "Converte nuvens AND/OR em direção a NAND/NOR.",
  },
  "K-map group": {
    def: "Retângulo adjacente potência de dois de 1/X no mapa de Karnaugh.",
    example: "Grupos maiores eliminam mais literais.",
  },
  "Boolean dual": {
    def: "Identidade após trocar +/· e 0/1.",
    example: "Teoremas duais vêm em pares de graça.",
  },
  "Mealy timing": {
    def: "Saídas dependem do estado e dos inputs atuais.",
    example: "Reação mais rápida; mais exposição a glitch.",
  },
  "state merge": {
    def: "Combinar estados FSM equivalentes/compatíveis.",
    example: "Partition refinement ou implication tables.",
  },
  "TTL-CMOS interface": {
    def: "Riscos de mismatch de nível entre famílias TTL e CMOS.",
    example: "Highs 5 V em inputs 3.3 V pedem cuidado.",
  },
  "restoring stage": {
    def: "Gate que regenera níveis válidos com ganho.",
    example: "Exigido pelas cadeias de static discipline.",
  },
  "pseudo-nMOS ratio": {
    def: "p-load dimensionado vs n-stack definindo VOL e speed.",
    example: "Queima potência estática quando a saída é low.",
  },
  "round-robin arbiter": {
    def: "Grant com prioridade rotativa para evitar starvation.",
    example: "Atualiza um pointer após cada grant.",
  },
  "ring oscillator": {
    def: "Loop ímpar de inverters usado como sensor de delay/PVT.",
    example: "f ≈ 1/(2N tp).",
  },
  SOI: {
    def: "Silicon-on-insulator com buried oxide sob os devices.",
    example: "Menos parasitics; cuidado com self-heating.",
  },
  "token ring": {
    def: "Arbitragem por token exclusivo circulante.",
    example: "Mutex-safe; latency cresce com o tamanho do ring.",
  },
  "2-SAT": {
    def: "SAT com ≤2 literais/cláusula; polinomial via SCCs.",
    example: "Diferente do 3-SAT NP-completo.",
  },
  "Horn-SAT": {
    def: "SAT em que cláusulas têm ≤1 literal positivo.",
    example: "Resolvido por unit propagation/forward chaining.",
  },
  "synchronizer cookbook": {
    def: "Controles 2FF; dados multi-bit com Gray/handshake.",
    example: "Nunca faça bare-sync bit a bit de um bus inteiro.",
  },
  retiming: {
    def: "Mover registradores pela lógica combo para balancear delay.",
    example: "Corta o período mínimo de clock; respeite reset/init.",
  },
  "wave pipelining": {
    def: "Múltiplas waves de dados na lógica combo without mid flops.",
    example: "Precisa matching apertado de delay across PVT.",
  },
  "mousetrap pipeline": {
    def: "Pipeline async elástico com sinalização por transição.",
    example: "Handshake local substitui o global clock.",
  },
  AIG: {
    def: "Grafo and-inverter para redes Booleanas multinível.",
    example: "Structural hashing; cuts mapeiam para LUTs.",
  },
  MIG: {
    def: "Grafo majority-inverter para lógica amigável à aritmética.",
    example: "Usa primitivas majority(a,b,c).",
  },
  "LUT mapping": {
    def: "Cobrir o grafo sujeito com LUTs de k entradas.",
    example: "Enumeração de cuts troca depth vs area.",
  },
  ODT: {
    def: "Terminação on-die dentro do pino receiver/DRAM.",
    example: "Impedância calibrada reduz reflections.",
  },
  SSTL: {
    def: "Família I/O stub-series terminated com referência mid-rail.",
    example: "Comum em DDR; usa Vref.",
  },
  "DJ/RJ": {
    def: "Componentes determinístico vs aleatório do jitter total.",
    example: "DJ dual-Dirac; RJ dirige caudas de BER.",
  },
  "Davio expansion": {
    def: "Expansões baseadas em XOR estilo Shannon (Davio ±).",
    example: "Liga a formas Reed–Muller/AND-XOR.",
  },
  CLICK: {
    def: "Família de templates async de controller em standard cells.",
    example: "Phase decoding facilita design QDI-ish.",
  },
  "silent upgrade": {
    def: "E→M sem buscar data quando a line está exclusive clean.",
    example: "Ganho de bandwidth MESI; S ainda precisa invalidate/upgrade.",
  },
  "false sharing fix": {
    def: "Pad/align campos graváveis independentes em lines separadas.",
    example: "Para ping-pong de coerência em contadores quentes.",
  },
  "TSO litmus": {
    def: "Reorderings permitidos do store buffer sob total store order.",
    example: "Store→load pode precisar de fence para SC.",
  },
  "RISC-V WMO": {
    def: "Ordem de memória fraca do RV com bits explícitos de FENCE.",
    example: "Mapeia acquire/release em atomics+fences.",
  },
  "essential hazard": {
    def: "Hazard de delay em máquinas async race-free após mudança de input.",
    example: "Races de path inercial; d-trios/HOGs importam.",
  },
  "required cube": {
    def: "Produto que deve aparecer para cobrir uma transição hazard-free.",
    example: "Transições 1→1 precisam de um holding cube.",
  },
  "unity-gain points": {
    def: "Pontos da VTC onde |gain|=1 definindo VIL/VIH.",
    example: "Definem cantos de noise margin estática.",
  },
  tautology: {
    def: "Fórmula Booleana verdadeira sob toda assignment.",
    example: "UNSAT de ¬f prova tautologia.",
  },
  "binate variable": {
    def: "Aparece tanto true quanto complementada em f.",
    example: "Deixa matrizes de covering mais difíceis.",
  },
  "FMA align": {
    def: "Deslocar addend ao expoente do product before fused add/round.",
    example: "Usa bits G/R/S through the aligner.",
  },
  "fill buffer": {
    def: "Monta dados de miss que retornam numa line before install.",
    example: "Emparelha com MSHRs under outstanding misses.",
  },
  "stack effect": {
    def: "FETs off em série cortam leakage subthreshold super-linearmente.",
    example: "Tensões intermediárias afogam leakage; stacks atrasam.",
  },
  "Ashenhurst chart": {
    def: "Tabela de compatibilidade para decomposição disjunta simples.",
    example: "Bound vs free sets; colunas ruins bloqueiam.",
  },
  "skid stage": {
    def: "Reg de data extra que absorve backpressure de ready limpo.",
    example: "Evita loops combo de ready.",
  },
  TLAST: {
    def: "Flag de beat AXI-Stream marcando fim de packet.",
    example: "Emparelha com TKEEP/TVALID/TREADY.",
  },
  "ASM to RTL": {
    def: "Mapear state boxes/decisions/outputs para RTL seq+combo.",
    example: "Saídas registradas facilitam timing.",
  },
  "excitation table": {
    def: "Mapeia pares present/next state para equações de entrada de FF.",
    example: "D=Q+; pares JK codificam set/reset/toggle.",
  },
  "transition table": {
    def: "Tabela FSM: estado presente × input → next/outputs.",
    example: "Células Mealy carregam outputs; Moore costuma ser separado.",
  },
  ANF: {
    def: "Forma normal algébrica: XOR de monômios AND sobre GF(2).",
    example: "Expansão Reed–Muller única de f.",
  },
  "level restorer": {
    def: "Keeper fraco que restaura níveis pass degradados aos rails.",
    example: "Combate ruído; deve perder para drivers fortes.",
  },
  "tri-state": {
    def: "Driver com estados 0/1/Z que compartilha o bus.",
    example: "Enables sobrepostos geram contention X.",
  },
  "weighted RR": {
    def: "Round-robin com pesos que compram mais grants por rodada.",
    example: "Deficit RR acumula quanta não usados.",
  },
  ABI: {
    def: "Interface binária da aplicação: regs, stack e calls.",
    example: "Regs de arg/return e conjuntos callee-saved.",
  },
  "stack frame": {
    def: "Registro de ativação por chamada na stack.",
    example: "RA/FP, spills e args de saída.",
  },
  "addressing mode": {
    def: "Regra para formar endereços efetivos a partir de regs/imms.",
    example: "Base+offset; branches PC-relative.",
  },
  alignment: {
    def: "Endereço múltiplo natural do tamanho do operando.",
    example: "Evita acessos partidos e faults.",
  },
  "T excitation": {
    def: "T=Q⊕Q+ para flip-flops toggle.",
    example: "Natural para bits de contador binário.",
  },
  "bus keeper": {
    def: "Feedback fraco que mantém o último valor do bus em Z.",
    example: "Melhor que float puro; cede a drive forte.",
  },
  "static-0 hazard": {
    def: "Glitch dual 0→1→0 num 0 estável pretendido.",
    example: "Consensus POS/0-cover dual do static-1.",
  },
  "isochronic fork": {
    def: "Assunção QDI de que alguns forks de fio ficam timing-matched.",
    example: "Forks enviesados quebram regras weak/strong isochronic.",
  },
  "dual-rail DI": {
    def: "Fios true/false + spacers NULL para dados delay-insensitive.",
    example: "Detecta completeza; 2× fios vs bundled.",
  },
  "LFSR/MISR": {
    def: "Gerador de padrões BIST e compressor de signature.",
    example: "Período de poly primitivo; risco de aliasing no MISR.",
  },
  "JTAG TAP": {
    def: "FSM de 16 estados TMS/TCK dirigindo scan IR/DR.",
    example: "Boundary-scan independente de clocks funcionais.",
  },
  "one-hot counter": {
    def: "Encoding de contador/FSM com exatamente um bit set.",
    example: "Next por rotação; planeje recovery multi-hot ilegal.",
  },
  "async FIFO Gray": {
    def: "CDC de ponteiros Gray para status multi-bit de FIFO.",
    example: "2FF nos ponteiros; compare em binário localmente.",
  },
  "toggle synchronizer": {
    def: "CDC que cruza bordas como toggles e recria o pulso.",
    example: "Pode dropar pulsos back-to-back.",
  },
  "true dual-port": {
    def: "BRAM com duas ports/clocks totalmente independentes.",
    example: "Defina policy de colisão write same-address.",
  },
  "BRAM read mode": {
    def: "Comportamento write-first / read-first / no-change na colisão.",
    example: "Tem de casar sim e synth.",
  },
  "LUT RAM": {
    def: "Memória distribuída feita de LUTs/SRLs.",
    example: "Tabelas rasas async-read; fundo → BRAM.",
  },
  "BCD counter": {
    def: "Contador decade que rola 0–9 com cascade de decades.",
    example: "Recupere códigos ilegais 1010–1111.",
  },
  "bitline precharge": {
    def: "Equalizar/carregar o par BL before differential read.",
    example: "Define o start do sense-amp; custa power.",
  },
  "row decoder": {
    def: "Address → árvore one-hot de wordline driver.",
    example: "Predecode + buffering pesado de WL por RC.",
  },
  "1T1C DRAM": {
    def: "Um access FET + capacitor de armazenamento por bit.",
    example: "Read destrutivo; precisa restore/refresh.",
  },
  "tRAS/tRP/tRC": {
    def: "Tempos de row active, precharge e ciclo completo de row.",
    example: "tRC ≥ tRAS+tRP; banks sobrepõem trabalho.",
  },
  "SerDes PCS": {
    def: "Camada digital de encode/align/scramble acima do PMA analógico.",
    example: "8b/10b ou 64b/66b moram aqui.",
  },
  "line scrambler": {
    def: "Whitener self-sync para controle de run-length longo.",
    example: "Ajuda CDR; pode multiplicar erros.",
  },
  "state assignment": {
    def: "Encoding dos estados da FSM (binary/Gray/one-hot/…).",
    example: "Gray ajuda adjacent; one-hot precisa illegal traps.",
  },
  "NML/NMH": {
    def: "Noise margins estáticas low/high a partir de VIL/VOL, VOH/VIH.",
    example: "Precisa |gain|>1 para regenerar níveis.",
  },
  "result bypass": {
    def: "Encaminhar resultados antes do writeback no RF.",
    example: "Muxes ALU→ALU; ops longas ainda stall.",
  },
  "Hamming state code": {
    def: "Espaçar encodings de estado para bit flips detectáveis.",
    example: "SEC no state reg; custa FFs extras.",
  },
  "Quine–McCluskey": {
    def: "Geração tabular de prime implicants + covering minimize.",
    example: "Don't-cares entram na gen de PI; Petrick fecha o cover.",
  },
  "Tseitin encoding": {
    def: "CNF linear via uma var nova por gate.",
    example: "Equisatisfazível; sparsity amigável ao CDCL.",
  },
  "I/O delay": {
    def: "Modelo SDC de path externo de/para ports.",
    example: "Boards source- vs system-synchronous.",
  },
  "GCD HLSM": {
    def: "Loop clássico subtract/compare como HLSM didático.",
    example: "Segure A/B em regs; done quando A=B.",
  },
  "wor/wand": {
    def: "Tipos de net Verilog com resolução wired-OR/AND.",
    example: "Prefira gates explícitos em RTL moderno.",
  },
  "overlapping sequence": {
    def: "Estado accept mantém o sufixo como próximo prefixo.",
    example: "Padrão 1011 precisa de arcos extras.",
  },
  "force/release": {
    def: "Override de TB de um net até release explícito.",
    example: "Só debug — não é RTL sintetizável.",
  },
  "nMOS pass VT drop": {
    def: "Nível high degrada ~VT através do n-pass.",
    example: "Restorer/TG/bootstrap recuperam o rail.",
  },
  "carry-save": {
    def: "Compressão 3:2 mantendo o vetor de carry explícito.",
    example: "Add multi-op; CPA final obrigatório.",
  },
  "PLL jitter": {
    def: "Incerteza de timing de borda por ruído de PLL/VCO.",
    example: "Come setup/hold; SSC adiciona jitter intencional.",
  },
  "sequential EQ": {
    def: "Equivalence permitindo retiming/pipelining de estado.",
    example: "Precisa de mais que mapas combo de keypoint.",
  },
  "cover property": {
    def: "Meta de reachability: mostrar que um cenário pode acontecer.",
    example: "Cover falho ⇒ buraco no stimulus/testplan.",
  },
  "constant-time": {
    def: "Sem control flow nem índices de memória dependentes de segredo.",
    example: "Use cmov/selects bitwise; evite table lookups.",
  },
  "AES S-box": {
    def: "Núcleo não linear de substituição de byte do SubBytes AES.",
    example: "LUT ou corpo composto; mask contra DPA.",
  },
  DPA: {
    def: "Análise diferencial de potência sobre muitas traces.",
    example: "Modelos HW/HD; defesas masking/hiding.",
  },
  "memory encryption": {
    def: "Crypto inline no path do memory controller.",
    example: "Tweaks XTS; acrescente integrity trees.",
  },
  "boolean masking": {
    def: "Partir segredos em shares aleatórios contra probes.",
    example: "Refresh shares; cuide de DPA de ordem maior.",
  },
  "capability memory": {
    def: "Ponteiros tagged com bounds/permissions em HW.",
    example: "Segurança espacial estilo CHERI.",
  },
  "EPT/NPT": {
    def: "Page tables aninhadas em HW para guest physical→host.",
    example: "Melhor que exits de shadow PT clássico.",
  },
  "SR-IOV VF": {
    def: "Função PCIe leve para I/O direto do guest.",
    example: "Bypassa datapath do hypervisor; precisa IOMMU.",
  },
  "load-use hazard": {
    def: "Consumidor precisa do data de load antes de ser forwardable.",
    example: "Bubble de interlock ou hide no schedule.",
  },
  "FP align": {
    def: "Deslocar significands para um expoente comum antes do add.",
    example: "Guard/sticky rastreiam bits perdidos.",
  },
  denormal: {
    def: "Valores IEEE subnormais abaixo do menor normal.",
    example: "Underflow gradual; muitas vezes lento ou FTZ.",
  },
  "traffic-light FSM": {
    def: "Máquina de fases temporizadas mais inputs de pedido.",
    example: "Timer no datapath; estado safe no power-up.",
  },
  "UART framing": {
    def: "FSM de bit-time start/data/parity/stop.",
    example: "Oversample no centro; flag stop ruim.",
  },
  "VGA timing": {
    def: "Counters H/V gerando sync, blanking e active video.",
    example: "Porches delimitam a janela de pixels.",
  },
  "R-2R ladder": {
    def: "Rede de resistores DAC com pernas R e 2R.",
    example: "Impedância regular; matching limita INL.",
  },
  "inferred latch": {
    def: "Processo comb que omite um caminho mantém o valor anterior.",
    example: "Ponha defaults; always_comb não deve latchar.",
  },
  generate: {
    def: "Elab de hierarquia em loop/condicional em compile-time.",
    example: "genvar não é variável de runtime.",
  },
  modport: {
    def: "View de interface com direções explícitas de sinal.",
    example: "Previne hookups de bus no sentido errado.",
  },
  "context-determined width": {
    def: "Larguras de operando seguem o contexto da expressão.",
    example: "Armadilhas self-det vs context-det abundam.",
  },
  "logic type": {
    def: "Cavalo de batalha SV 4-state single-driver net/var.",
    example: "Nets multi-driver ainda querem wire.",
  },
  "enum FSM": {
    def: "Nomes de estado tipados em vez de códigos de bits crus.",
    example: "Emparelha com unique case; ainda trate ilegal.",
  },
  casez: {
    def: "Case com Z/? como wildcards don't-care.",
    example: "Decode DC mais seguro que casex X-optimism.",
  },
  "reduction XOR": {
    def: "Unary ^ dobra um bus para parity.",
    example: "Bit de parity odd/even rápido.",
  },
  always_comb: {
    def: "Kind de process SV para intent combinacional puro.",
    example: "Erra se você inferir flop/latch errado.",
  },
  "streaming operator": {
    def: "{<<{}}/{>>{}} pack e unpack de bit-stream.",
    example: "Swaps de endian; serialize de packed struct.",
  },
  OCV: {
    def: "Margens/derates de timing por variation on-chip.",
    example: "AOCV/POCV; CRPR credita path comum.",
  },
  "crosstalk SI": {
    def: "Delay/glitch em vítimas induzido por agressor.",
    example: "Delta-delay; blindar ou espaçar nets críticos.",
  },
  "flip-chip": {
    def: "Die com bumps face-down no substrate do package.",
    example: "Menor indutância que wirebonds longos.",
  },
  "power-grid EM": {
    def: "Risco de electromigration em metals/vias de supply.",
    example: "Arrays de via; straps largos.",
  },
  "metal fill": {
    def: "Metal dummy para densidade/uniformidade de CMP.",
    example: "Cuidado com coupling se o fill flutuar.",
  },
  SSA: {
    def: "IR de static single assignment com φ nos joins.",
    example: "Dataflow esparso; pressão após muitas ranges.",
  },
  "register allocation": {
    def: "Mapear temps virtuais para K regs físicos / spills.",
    example: "Coloring ou linear scan; classes de save da ABI.",
  },
  "PLT/GOT": {
    def: "Procedure linkage + global offset para links dinâmicos.",
    example: "Resolve lazy; PIE mantém refs relativas.",
  },
  "stack canary": {
    def: "Cookie secreto guardando o return address salvo.",
    example: "Emparelha com NX; leaks permitem bypass.",
  },
  "Ethernet FCS": {
    def: "Frame check sequence CRC no fio.",
    example: "Frames com FCS ruim são dropados.",
  },
  "instruction selection": {
    def: "Abaixar tiles de IR para ops concretas da ISA.",
    example: "Peephole + legalize de tipos largos.",
  },
  "tail call": {
    def: "Call em posição de cauda reutilizando o frame.",
    example: "Sibling calls; ABI tem de casar.",
  },
  "DWARF CFI": {
    def: "Tabelas de unwind para CFA e callee-saves.",
    example: "Exceptions e debuggers caminham stacks.",
  },
  ASLR: {
    def: "Randomizar bases de load/stack a cada run.",
    example: "Precisa PIE/PIC; enfraquece com leaks.",
  },
  ARP: {
    def: "Resolução IPv4→MAC numa LAN.",
    example: "Cacheia replies; spoofable sem autenticação.",
  },
  varargs: {
    def: "ABI para funções com número variável de args.",
    example: "Overflow para stack; va_list percorre slots.",
  },
  "path effort": {
    def: "Logical-effort F = GBH ao longo de um path.",
    example: "Stage ρ≈4; inclua branching.",
  },
  "domino keeper": {
    def: "Feedback fraco segurando níveis de evaluate dinâmico.",
    example: "Combate leakage/charge share.",
  },
  CPL: {
    def: "Família dual-rail de complementary pass-transistor logic.",
    example: "Precisa swing restore; wiring pesado.",
  },
  "restoring logic": {
    def: "Gates que amplificam/restauram níveis digitais.",
    example: "VIL/VIH de unity-gain na VTC.",
  },
  "tapered buffer": {
    def: "Cadeia de inverters com escala geométrica para cargas grandes.",
    example: "Poucos: parede RC; muitos: self load.",
  },
  "boolean difference": {
    def: "Sensibilidade f_x ⊕ f_x' de f a x.",
    example: "1 significa que x importa naquele minterm.",
  },
  "branching effort": {
    def: "Fator de carga do path por capacitância off-path.",
    example: "Parte de H em F=GBH.",
  },
  "merger graph": {
    def: "Grafo de estados compatíveis; cliques → superestados.",
    example: "Fecha a minimização da implication table.",
  },
  "3C misses": {
    def: "Classes de miss compulsory, capacity e conflict.",
    example: "Assoc ajuda conflict; prefetch no cold.",
  },
  "NUMA first-touch": {
    def: "Colocar a page no nó da primeira CPU que faz fault.",
    example: "Ganho de locality; pode desbalancear.",
  },
  "page coloring": {
    def: "OS alinha PFNs aos bits de índice de cache-set.",
    example: "Corta conflicts; fragmenta freelist.",
  },
  "SIMT divergence": {
    def: "Lanes de warp com branches diferentes executam em série.",
    example: "Stacks de reconvergência; fere occupancy.",
  },
  "shared bank conflict": {
    def: "Múltiplas lanes batem num bank de shared-memory.",
    example: "Serializa; faça pad em strides potência de dois.",
  },
  "FIR filter": {
    def: "Resposta finita: delay tapado + soma MAC.",
    example: "Coeffs simétricos → linear phase.",
  },
  "FFT butterfly": {
    def: "Unidade radix que combina pares com twiddle.",
    example: "Bit-reverse; streaming SDF/MDC.",
  },
  "CIC filter": {
    def: "Mudador de rate integrator-comb sem multiplicadores.",
    example: "Crescimento de bits; FIR corrige droop.",
  },
  "4-phase handshake": {
    def: "Protocolo bundled-data req/ack RTZ.",
    example: "Forks isochronic; vs 2-phase.",
  },
  LEDR: {
    def: "Dual-rail async level-encoded data+spacer.",
    example: "Força de indication; validity QDI.",
  },
  "safe one-hot": {
    def: "Encoding de FSM que captura multi/zero-hot.",
    example: "Default IDLE; ou códigos Hamming.",
  },
  "glitch-free ICG": {
    def: "Clock gate com enable latchado sem glitches de enable.",
    example: "AND-only é inseguro; override de scan.",
  },
  "edge detector": {
    def: "Pulso de um ciclo no rise/fall de um nível.",
    example: "Sincronize antes; debounce à parte.",
  },
  "vending FSM": {
    def: "Datapath de total de moedas + controle dispense/change.",
    example: "Clamp de credit; pulso Mealy de dispense.",
  },
  "elevator FSM": {
    def: "Fila de floor-request com interlocks de motion/door.",
    example: "Scan de prioridade; sensor antes de mover.",
  },
  interleaver: {
    def: "Permuta símbolos para espalhar burst errors.",
    example: "Profundidade custa latency.",
  },
  syndrome: {
    def: "Fingerprint H·r de erro para códigos lineares.",
    example: "0 ⇒ válido; SEC mapeia bit flips.",
  },
  "I2C ACK": {
    def: "Receiver puxa SDA low após um byte no bus open-drain.",
    example: "Stretch SCL para pausar; ARB multi-master.",
  },
  "CAN arbitration": {
    def: "Prioridade de ID por wired-AND; dominant vence sem dano.",
    example: "ID menor vence; error frames sinalizam faults.",
  },
  "PCIe credits": {
    def: "Flow control DLLP do espaço de buffer de TLP.",
    example: "LTSSM treina o link SERDES.",
  },
  "USB enumeration": {
    def: "Host lê descriptors e assigna um address.",
    example: "Tokens SETUP/IN/OUT para endpoints.",
  },
  "NVMe doorbell": {
    def: "Ring MMIO para submit/complete de entradas de fila.",
    example: "SQ/CQ profundos; ponteiros PRP/SGL.",
  },
  "brown-out detect": {
    def: "Circuito que dispara quando VDD cai de forma insegura.",
    example: "Histerese; emparelha com POR.",
  },
  "CRC engine": {
    def: "LFSR de HW que dobra bytes para FCS de frames.",
    example: "Poly/init/xorout; offload DMA.",
  },
  PFD: {
    def: "Detector fase-frequência gerando UP/DN para charge pump.",
    example: "Evita dead zone; dirige lock type-II do PLL.",
  },
  "flash ADC": {
    def: "ADC paralelo de comparators com código thermometer.",
    example: "Rápido; área explode com bits.",
  },
  "delta-sigma ADC": {
    def: "Conversor oversampled com noise-shaping + decimator.",
    example: "OSR compra SNR; filtro digital pesado.",
  },
  "current-steering DAC": {
    def: "Fontes de corrente comutadas numa carga diferencial.",
    example: "Segmente MSBs; cuide glitch de midcode.",
  },
  bandgap: {
    def: "Referência de tensão PTAT+CTAT ≈1.2 V.",
    example: "Alimenta LDOs; PSRR importa.",
  },
  "diff pair": {
    def: "Transcondutor diferencial polarizado por tail.",
    example: "Slew∝Itail/C; loads em mirror.",
  },
  "switched-cap": {
    def: "Redes de switch MOS + C para razões precisas.",
    example: "Ruído kT/C; clocks nonoverlap.",
  },
  "pipeline ADC": {
    def: "Estágios cascata de baixa res com MDACs de residue.",
    example: "Correção digital; latency multi-ciclo.",
  },
  "lock detect": {
    def: "Monitor que sinaliza lock/unlock do PLL.",
    example: "Contadores de cycle-slip; cuide false-lock.",
  },
  "De Morgan": {
    def: "Leis de dualidade ligando redes AND/OR com bubbles.",
    example: "Permite mapeamento all-NAND.",
  },
  absorption: {
    def: "Identidade x+xy=x (e dual) de simplificação de cover.",
    example: "Remove product terms redundantes.",
  },
  "Paull-Unger": {
    def: "Método de minimização de estados por classes compatíveis.",
    example: "Covers prime-closed; pares não transitivos.",
  },
  "Mealy-Moore conversion": {
    def: "Transformação entre saídas de edge e saídas no estado.",
    example: "Moore cresce estados; timing mais fácil.",
  },
  "series stack": {
    def: "FETs em série elevando resistência e stack effort.",
    example: "Body effect; bufferize ANDs largos.",
  },
  tCQ: {
    def: "Arco de delay clock-to-Q da library cell.",
    example: "Max para setup; min para hold.",
  },
  "fine-grain MT": {
    def: "Troca de thread a cada ciclo entre contextos de HW.",
    example: "Esconde stalls curtos; menos pressão de ports que SMT.",
  },
  iBTB: {
    def: "Buffer de targets de branch indireto com multi-targets.",
    example: "Vtables/switches; RAS ainda para returns.",
  },
  "ROB retire": {
    def: "Commit in-order liberando estado de rename com precisão.",
    example: "Head stalls; stores drenam no retire.",
  },
  "decode width": {
    def: "Quantas ops ISA o frontend consegue crackear por ciclo.",
    example: "Ops complexas x86 limitam a width efetiva.",
  },
  "stride value pred": {
    def: "Especulação last+delta para sequências regulares.",
    example: "Induções de loop; fraco no irregular.",
  },
  "7-segment": {
    def: "Display de dígito dirigido por padrões de bits de segmento.",
    example: "Time-mux dígitos; suprima leading zeros.",
  },
  "keypad matrix": {
    def: "Array de switches varrido row-drive/column-sense.",
    example: "Debounce; diodos param ghosting.",
  },
  "rotary encoder": {
    def: "Par Gray de quadratura A/B codificando rotação.",
    example: "Decode 4× nas edges; tolera bounce.",
  },
  "MIPI D-PHY": {
    def: "PHY de lanes HS/LP para packets CSI/DSI.",
    example: "HS para pixels; LP escape de controle.",
  },
  "SerDes EQ": {
    def: "Pre-emphasis de TX + CTLE/DFE de RX abrindo o eye.",
    example: "Combate loss do canal; adapta taps.",
  },
  "link FEC": {
    def: "Forward error correction em links de alta velocidade.",
    example: "Trade latency vs BER residual.",
  },
  "MUX logic": {
    def: "Implementar funções Booleanas via MUXes de Shannon.",
    example: "Estilo BDD; amigável a FPGA.",
  },
  LVDS: {
    def: "Par diferencial de sinalização low-voltage.",
    example: "Term 100Ω; CMRR em cabos.",
  },
  "PWM audio": {
    def: "Reconstrução de áudio estilo class-D por duty-cycle.",
    example: "Filtro LC; soft start vs clicks.",
  },
  "ANF degree": {
    def: "Maior ordem de monômio na forma normal algébrica.",
    example: "Métrica crypto de S-box.",
  },
  "timing diagram": {
    def: "Esboço de ondas clk/D/Q com setup/hold/tCQ.",
    example: "Mostra risco da janela meta.",
  },
  "bus enable": {
    def: "Enables one-hot de drivers num net compartilhado.",
    example: "Overlap → contention X.",
  },
  SIC: { def: "Assunção async de single-input-change.", example: "Simplifica análise de races." },
  "overlapping detector": {
    def: "FSM de sequência que reutiliza o sufixo como próximo prefixo.",
    example: "1101 precisa de arcos extras.",
  },
  "pin capacitance": {
    def: "Cin visto pelo estágio driver anterior.",
    example: "Entra no g de logical effort.",
  },
  CCS: {
    def: "Modelo Liberty de receiver/driver por current source.",
    example: "Melhor que NLDM sob SI.",
  },
  coverpoint: {
    def: "Sampler de functional coverage com bins de valor/transição.",
    example: "Cross multiplica eixos; illegal_bins recortam.",
  },
  "constrained random": {
    def: "Variáveis rand resolvidas sob constraints declarativas.",
    example: "Pesos dist; evite over-constraint.",
  },
  "virtual interface": {
    def: "Handle de class para uma instance estática de interface SV.",
    example: "Obrigatório em testbenches OOP.",
  },
  "fork-join": {
    def: "Spawn paralelo de threads com join/join_any/join_none.",
    example: "disable fork; wait fork.",
  },
  mailbox: {
    def: "Fila thread-safe de TB para transactions.",
    example: "put bounded bloqueia; emparelha com semaphore.",
  },
  "DPI-C": {
    def: "Import/export SV de funções C.",
    example: "limites pure; marshal arrays/strings.",
  },
  "UVM objection": {
    def: "Keepalive de phase até todos darem drop.",
    example: "Estende run_phase.",
  },
  "automatic lifetime": {
    def: "Locals por ativação para tasks/functions.",
    example: "Preciso ao forkar tasks reentrantes.",
  },
  "SV event": {
    def: "Objeto de sync com semântica de trigger e wait.",
    example: "Use .triggered para não perder edges.",
  },
  "Shannon entropy": {
    def: "Incerteza H(X)=−Σp log p em bits.",
    example: "Moeda justa → 1 bit; dirige coding.",
  },
  "channel capacity": {
    def: "Taxa confiável máxima C = max I(X;Y).",
    example: "BSC: 1−H(p); códigos se aproximam de C.",
  },
  "Huffman code": {
    def: "Prefix code ótimo guloso a partir de frequências.",
    example: "Respeita Kraft; arithmetic pode ganhar no skew.",
  },
  "Landauer limit": {
    def: "Energia ≥kT ln2 para apagar um bit irreversível.",
    example: "CMOS ≫ kT; motiva pesquisa reversível.",
  },
  "Toffoli gate": {
    def: "CCNOT reversível; universal clássico com ancilla.",
    example: "Fredkin é CSWAP; Bennett faz uncompute.",
  },
  qubit: {
    def: "Bit quântico de duas amplitudes na esfera de Bloch.",
    example: "Medir colapsa; no-cloning.",
  },
  CNOT: {
    def: "Gate de dois qubits Controlled-NOT que entrelaça.",
    example: "H+CNOT → par de Bell.",
  },
  teleportation: {
    def: "Mover qubit via par de Bell + 2 bits clássicos.",
    example: "Precisa entanglement pré-compartilhado.",
  },
  "surface code": {
    def: "Código stabilizer em lattice para memória quântica FT.",
    example: "Threshold de erro; precisa magic states.",
  },
  "Hamming bound": {
    def: "Limite de sphere-packing em códigos que corrigem t erros.",
    example: "Códigos perfeitos atingem; MDS/Singleton relacionados.",
  },
  "adiabatic logic": {
    def: "Ramps lentos reciclam energia CV².",
    example: "E∝RC/T; difícil em SoC inteiro.",
  },
  NISQ: {
    def: "Devices quânticos ruidosos de escala intermediária.",
    example: "Híbridos VQE; decoherence limita depth.",
  },
  "unate recursive": {
    def: "Minimização por cofatores em direção a subfunções unate.",
    example: "Núcleo do espresso; expande don't-cares.",
  },
  "static hazard": {
    def: "Glitch momentâneo enquanto F estável é constante.",
    example: "Adicione implicant de consensus.",
  },
  NCL: {
    def: "NULL convention logic com waves dual-rail DATA/NULL.",
    example: "Completion detect; meio DI, pesado em área.",
  },
  "Euler path layout": {
    def: "Compartilha diffusion via paths de Euler duais em grafos P/N.",
    example: "Menos quebras → célula mais densa.",
  },
  "Goldschmidt division": {
    def: "Itera mul de num/den em direção ao reciproco 1.",
    example: "Emparelha com NR; precisa seed.",
  },
  "sticky bit": {
    def: "OR dos bits perdidos além do round bit.",
    example: "Decide raise on inexact.",
  },
  CLZ: { def: "Conta zeros à esquerda a partir do MSB.", example: "Normaliza e priority encode." },
  CRT: {
    def: "Teorema chinês do resto para reconstruir resíduos.",
    example: "Mapa reverso de RNS.",
  },
  "lock-free": {
    def: "Progresso no sistema apesar de contenção.",
    example: "Loops de CAS; wait-free é mais forte.",
  },
  RCU: {
    def: "Readers lockless; reclaim após grace period.",
    example: "Estados quiescent; UAF se free cedo.",
  },
  MSI: {
    def: "Interrupts sinalizados por message no fabric.",
    example: "MSI-X escala vectors; emparelha com IOMMU.",
  },
  APIC: {
    def: "Controllers x86 de IRQ local/IO + IPI.",
    example: "Roteamento por affinity; injeção em virt.",
  },
  "snoopy coherence": {
    def: "Caches observam um bus compartilhado e filtram probes.",
    example: "Parede de bandwidth → directories.",
  },
  "multi-level synthesis": {
    def: "Fatora/compartilha lógica além de SOP/POS de dois níveis.",
    example: "Kernels; divisão algébrica vs Booleana.",
  },
  "ABC script": {
    def: "Receitas de passes rewrite/refactor/balance/resub/fraig.",
    example: "Iterar area-delay; não é one-shot.",
  },
  "k-feasible cut": {
    def: "Cut com ≤k folhas para mapping em LUT.",
    example: "Priority-cuts trocam depth vs area.",
  },
  miter: {
    def: "XOR das saídas duais para equivalence checking.",
    example: "SAT/BDD provam constante 0.",
  },
  "IC3/PDR": {
    def: "Prova indutiva incremental de safety em frames.",
    example: "Bloqueia cubes ruins; costuma escalar além do BMC.",
  },
  "kernel extraction": {
    def: "Divisores cube-free no factoring multi-level.",
    example: "Rectangle covers na matriz cube-literal.",
  },
  FRAIG: {
    def: "AIG funcionalmente reduzido via merge sim+SAT.",
    example: "Encolhe miters de CEC.",
  },
  "tree-cover mapping": {
    def: "DP dos melhores matches de library em subject trees.",
    example: "DAG map compartilha vs duplica.",
  },
  "implication chart": {
    def: "Tabela pairwise de compatibilidade de estados para minimização.",
    example: "Cliques do merger graph → classes compatíveis.",
  },
  "Y-chart": {
    def: "Gajski–Kuhn behavior/structure/physical × níveis.",
    example: "Guia refinamento vertical.",
  },
  VTC: {
    def: "Curva de transferência Vout vs Vin de um gate.",
    example: "Pontos de unity-gain definem VIL/VIH.",
  },
  "Miller capacitance": {
    def: "Cgd multiplicada pelo gain ao comutar.",
    example: "Infla C de entrada efetiva.",
  },
  "propagation delay": {
    def: "Max path delay para checks de setup (tpd).",
    example: "Setup falha no corner lento.",
  },
  "twos complement": {
    def: "Encoding com sinal: negar = invert + 1.",
    example: "Add/sub unificado; overflow≠carry.",
  },
  "ones complement": {
    def: "Encoding com sinal com ±0 e end-around carry.",
    example: "Quase histórico vs 2's.",
  },
  "excess bias": {
    def: "Encoding offset para expoentes FP compararem como ints.",
    example: "bias=2^(k-1)-1 comum.",
  },
  BCD: {
    def: "Decimal codificado em binário; um nibble por dígito.",
    example: "I/O humano; desperdiça códigos.",
  },
  "AOI/OAI": {
    def: "And-or-invert / or-and-invert CMOS complexo.",
    example: "Um estágio; layout Euler.",
  },
  TCAM: { def: "CAM com bits don't-care X armazenados.", example: "Longest-prefix IP; cara." },
  "multi-port RF": {
    def: "Regfile com ports read/write concorrentes.",
    example: "Área cresce forte com ports.",
  },
  latch: {
    def: "Storage sensível a nível; transparente com enable.",
    example: "Risco de hold se misturado sem cuidado com FFs.",
  },
  "edge-triggered FF": {
    def: "Amostra D só na borda do clock.",
    example: "Latches master-slave montam isso.",
  },
  "master-slave": {
    def: "Par de latches em fases opostas → FF de borda.",
    example: "Bloqueia race-through.",
  },
  "req/ack": { def: "Handshake async de data em dois fios.", example: "4-phase RTZ ou 2-phase." },
  ICG: { def: "Célula integrada de clock-gating, safe a glitch.", example: "Estilo latch + AND." },
  "Gustafson scaling": {
    def: "Cresce o problema com p para a fração serial encolher.",
    example: "Contraste weak scaling ao Amdahl.",
  },
  "work-span": { def: "Work T1 e span T∞ limitam Tp.", example: "Brent: Tp≥max(T1/p,T∞)." },
  "strong scaling": {
    def: "Problema fixo, mais processadores.",
    example: "Comm costuma matar efficiency.",
  },
  PRAM: { def: "Passos paralelos ideais de shared-memory sync.", example: "Variantes EREW/CRCW." },
  "essential PI": {
    def: "Prime implicant único de algum minterm; obrigatório.",
    example: "Cores cíclicos precisam de Petrick.",
  },
  PAL: { def: "PLD com AND programável e OR fixo.", example: "Menos flex de product que PLA." },
  BLE: { def: "Elemento básico de FPGA: LUT + FF (+ carry).", example: "Packing adensa CLBs." },
  "global route": {
    def: "Paths grossos em gcells antes de tracks.",
    example: "Achaa congestion cedo.",
  },
  "detailed route": { def: "Tracks/vias exatos com DRC.", example: "Camadas preferred-direction." },
  LELE: { def: "Double patterning litho-etch-litho-etch.", example: "Conflitos de coloring." },
  "track height": {
    def: "Altura de row de stdcell em tracks M1 (6T/7.5T/9T).",
    example: "Fin depop afina drive.",
  },
  "M-mode": {
    def: "Privilégio machine; firmware/traps mais altos.",
    example: "Donz de PMP; mret retorna.",
  },
  "S-mode": { def: "Privilégio supervisor para OS + VM.", example: "satp; sret; ecall de U." },
  ecall: {
    def: "Trap de environment-call para modo mais alto.",
    example: "Syscalls via a7/a0–a5.",
  },
  "FENCE.I": { def: "Sync de I-fetch após stores em texto.", example: "Código JIT/self-mod." },
  "Pelgrom's law": {
    def: "σ(ΔP) ∝ 1/√(WL) para mismatch aleatório.",
    example: "Devices maiores casam melhor.",
  },
  "common-centroid": {
    def: "Layout matched em torno de um centro compartilhado.",
    example: "Cancela gradientes lineares.",
  },
  "current mirror": {
    def: "FETs matched copiam Iref para outro branch.",
    example: "Cascode sobe rout.",
  },
  WPE: {
    def: "Efeito de proximidade do well no Vth perto das bordas.",
    example: "Dummy OD/poly ajuda.",
  },
  "R-2R DAC": { def: "Ladder de resistores só com R e 2R.", example: "INL limitado por matching." },
  "switched-capacitor": {
    def: "Direção de carga em C sob clocks.",
    example: "Piso de ruído kT/C.",
  },
  "Monte Carlo": {
    def: "Amostragem aleatória de mismatch para yield.",
    example: "Distinto de corners PVT.",
  },
  "guard ring": {
    def: "Anel difundido amarrando well/substrate.",
    example: "Isolamento de latchup e ruído.",
  },
  CTL: {
    def: "Lógica de tempo com branching e quantificadores de path.",
    example: "AG, EF sobre árvores.",
  },
  bisimulation: {
    def: "Matching bidirecional de passos preservando observations.",
    example: "Mais forte que trace equiv.",
  },
  ZDD: {
    def: "DD zero-suppressed para conjuntos esparsos de combinações.",
    example: "Ops de family algebra.",
  },
  "SMT bit-vector": {
    def: "Teoria BV de palavras (+ arrays).",
    example: "Mais rica que SAT puro.",
  },
  fairness: { def: "Eventos enabled ocorrem infinitas vezes.", example: "Liveness de arbiters." },
  "inductive invariant": { def: "I fechado sob T e evita Bad.", example: "IC3 fortalece I." },
  "unsat core": { def: "Subset mínimo unsat de clauses.", example: "Explica conflitos." },
  interpolant: { def: "Separador de A∧B unsat para CEGAR.", example: "Refina abstração." },
};

function withGlossaryLiving(entry: GlossaryEntry, locale: LocaleId): GlossaryEntry {
  const tag =
    locale === "pt-BR"
      ? "No Dispositivo Vivo, a lâmpada/net é a prova."
      : "On Living Device, the lamp/net is the proof.";
  const has = locale === "pt-BR" ? /Dispositivo Vivo/i : /Living Device/i;
  let def = entry.def || "";
  let example = entry.example || "";
  // Keep short defs readable — stamp example first, else def trailer.
  if (example && !has.test(example)) {
    example = `${example.replace(/[.\s]+$/, "")} ${tag}`;
  } else if (def && !has.test(def) && !has.test(example)) {
    def = `${def.replace(/[.\s]+$/, "")} ${tag}`;
  }
  return { ...entry, def, example };
}

export function glossaryEntryCopy(term: string, locale: LocaleId): GlossaryEntry | null {
  const base = GLOSSARY[term] ?? GLOSSARY[term.toLowerCase()];
  if (!base) return null;
  if (locale === "pt-BR") {
    const o = GLOSSARY_PT[term] ?? GLOSSARY_PT[term.toLowerCase()];
    return withGlossaryLiving(o ?? base, locale);
  }
  return withGlossaryLiving(base, locale);
}

export function glossaryCoverageIds(): string[] {
  return Object.keys(GLOSSARY);
}
