# Forge campaign — from one wire to your own GPU

Goal: 50+ hours of play that cover MIT 6.004 and go past Turing Complete (TC). Each new idea gets the same rhythm:

1. **Try it** (30 s): toy with the new part or idea.
2. **Build it** (the puzzle).
3. **Practice:** 1–2 short variations, often as factory orders, so the skill sticks.
4. **Stretch** (optional): a hard version for stars and leaderboards.

Rules, learned from TC's reviews (docs/competitor-turing-complete.md):
- No cliffs. Every level needs only ideas the player has already used, plus one new idea.
- Every spec is readable at a glance: labelled pins with widths, a one-sentence goal, live progress dots, and every failing row shown.
- Hints are free and explain *why*. Diagnosis turns failing rows into a sentence.
- Every solved level becomes a chip, a hotbar part and a factory order. Your own work is what you build with.
- The factory (Workshop) is the practice field: orders reuse what the campaign just taught, and throughput rewards optimising.

Status: ✅ exists · 🆕 to build · 🔁 exists as a factory order only

## Chapter 1 — First light (the digital abstraction)
- ✅ Make the light turn on (wire)
- 🆕 Two lights, one switch: fan-out; a junction dot is born
- 🆕 Opposites: NOT from a NAND (✅ "NOT from NAND")
- 🆕 Noise and thresholds: a "fuzzy" input that only counts above 0.7 (digital abstraction, L02)

## Chapter 2 — Logic from NAND (L03–L04)
- ✅ AND · ✅ OR · 🆕 NOR · ✅ XOR (+ bridge: "A and not B") · 🆕 XNOR / equality
- 🆕 Three-input AND, from 2-input parts
- 🆕 Majority vote (2 of 3): sum of products by hand
- 🆕 Any truth table, built from a sum of products: the K-map panel helps
- 🆕 De Morgan swap: rebuild OR with only NAND (fewest gates)
- ✅ Multiplexer (+ bridge: "pick A or B")
- 🆕 Demultiplexer · 🆕 Decoder 1→2 → 2→4 (bridge) · 🆕 Encoder (priority)
- 🆕 Parity of 4 bits (XOR chains; error detection, L01)

## Chapter 3 — Arithmetic (L01, L04, L07)
- ✅ Half adder · ✅ Full adder · ✅ 4-bit adder (ripple) · 🆕 8-bit adder with buses (split/merge)
- 🆕 Negate: two's complement (invert + 1)
- 🆕 Subtractor (A − B = A + ¬B + 1)
- 🆕 Equal? · 🆕 Less than (unsigned) · 🆕 Less than (signed): overflow explained
- 🆕 Shifter: ×2, ÷2, then a barrel shifter (stretch)
- 🆕 Carry-lookahead (stretch): beat the ripple adder's delay (critical path, L07)
- 🆕 4×4 multiplier (array) · stretch: shift-and-add multiplier (needs memory)
- ✅ ALU (4 ops) → 🆕 ALU with flags (zero, negative, carry, overflow)

## Chapter 4 — Memory (L05)
- ✅ SR latch (+ bridge: two NORs) · ✅ D latch · ✅ edge-triggered flip-flop
- 🆕 "Hiding the clock" moment: from now on flip-flops are a part; this is explicit, not hidden
- 🆕 Register with load enable (bridge: 1 bit first) → 8-bit register
- ✅ Counter → 🆕 counter with reset and load
- 🆕 Shift register (serial to parallel)
- 🆕 Register file: 4 registers, 2 read ports, 1 write port
- 🆕 RAM 16×8 from a decoder plus registers (and then the RAM part unlocks)
- 🆕 ROM as a lookup table (✅ display-driver order)

## Chapter 5 — State machines (L06)
- ✅ Pattern spotter (order) → 🆕 level version with a state diagram view
- 🆕 Traffic light (3 states, timer)
- 🆕 Vending machine (coins → product, with change)
- 🆕 Button debouncer (why real switches bounce)
- 🆕 Sequence lock (enter 4 digits)

## Chapter 6 — Your own CPU (L09, L13)
- 🆕 Program counter (🔁 "pc" order) · 🆕 instruction decoder (opcode → control lines)
- 🆕 Accumulator machine: LDI / ADDI / JMP / BNZ (🔁 "cpu" order)
- 🆕 Add a register file: MOV and ADD between registers
- 🆕 Load/store to RAM
- 🆕 Conditional jumps using ALU flags
- 🆕 Your CPU passes the "torture test" program: the chapter finale, with a big ceremony

## Chapter 7 — Programming the CPU you built (L10–L12)
In-game assembler for *your* ISA, a step debugger, and a register/memory watch (BetaLab tech):
- 🆕 Count down · 🆕 Add two numbers from input · 🆕 Multiply by repeated addition
- 🆕 Maximum of a list · 🆕 Sort 4 numbers · 🆕 Fibonacci
- 🆕 Function calls and a stack (L12) · 🆕 Recursion: factorial
- 🆕 A tiny compiler moment: watch `a = b + c * 2` turn into your instructions (L11)

## Chapter 8 — Making it fast (L07, L14, L15)
- 🆕 Pipelining a datapath (✅ hub CLK lock teaches this in the factory)
- 🆕 Hazards: stall vs bypass
- 🆕 A cache: hits vs misses, with a hit-rate leaderboard
- 🆕 Branch prediction (stretch)

## Chapter 9 — Toward a GPU (L21 + beyond TC)
- ✅ Pixel shader: XOR pattern · ✅ checkerboard · ✅ colour blend
- 🆕 Gradient · 🆕 circle test (x² + y² < r²) with your multiplier
- 🆕 SIMD: one instruction, 4 lanes (replicate in the factory)
- 🆕 Rasterise a triangle (edge functions)
- 🆕 Finale: your GPU renders a frame drawn by your own shader program

## Chapter 10 — Systems (L16–L20, optional epilogue)
Virtual memory, OS context switches, interrupts and concurrency, as playable widgets (✅ course topics) with puzzle versions.

## Meta-loops that keep people playing
- **Stars and histograms** on every level (gates × delay), with a shared histogram per level.
- **Factory orders** repeat every chapter's skills at scale (lanes, dies, rush, endless).
- **Your journey** shows the MIT topics filling up, and every idea you can now explain.
- **Sandbox** with every part you've unlocked and every chip you've made; share blueprints.
