# Prove your 32-bit adder

In the processor lab, connect all eight slices and choose **Download Verilog**. Keep a copy of the first design you test, including any mistakes. The export contains your own chip definitions and wires. Every placed copy uses its definition. Open pins, feedback loops, missing chips and unsupported parts block export. A fully connected circuit can still implement the wrong function.

The browser runs a sample of input values. The downloadable file lets you simulate independently and ask a stronger question. Does *any* binary input produce the wrong sum, carry or signed overflow?

## Prepare a work directory

Use a machine with Icarus Verilog and Yosys installed. On Debian or Ubuntu the packages are `iverilog` and `yosys`. On macOS the Homebrew formulae are `icarus-verilog` and `yosys`. A teaching assistant can prepare a shared lab machine in advance. The remaining steps run locally without a network connection.

Save the download as `bitloom-adder.v`. Open a terminal in the same directory. Check that all three commands are available.

```sh
iverilog -V
vvp -V
yosys -V
```

## 1. Predict two outcomes

The module `bitloom_adder` accepts two 32-bit inputs `a` and `b`, and one carry input `cin`. Its outputs are `sum[31:0]`, unsigned `carry` and signed overflow `v`.

With `cin = 0`, predict all three outputs for `0xffffffff + 1` and `0x7fffffff + 1`. Sketch the carry into and out of bit 31. Explain what changes when the bits represent two’s-complement integers.

## 2. Simulate the exported gates

```sh
iverilog -g2012 -s bitloom_tb -o adder.vvp bitloom-adder.v
vvp adder.vvp
```

The testbench tries six edge cases, propagates a carry through each of the eight slice boundaries and tries 256 seeded input pairs. A working design prints `PASS 270 cases`. A failure stops at the first counterexample and prints both sets of outputs. Record the first failing inputs and identify the lowest bit that differs. An unknown output fails the check too.

## 3. Synthesize

```sh
yosys -p 'read_verilog bitloom-adder.v; synth -top bitloom_adder; check -assert; stat'
```

Find the one-bit gate instances inside a full adder. Trace a path between `cin` and the highest carry. The statistics describe a generic synthesized netlist. Cell counts can vary by tool version and optimization. They do not measure the clock rate, silicon area or routing delay on a particular chip. Other synthesis tools should define `SYNTHESIS` to exclude verification code.

## 4. Check every binary input

```sh
yosys -p 'read_verilog -formal bitloom-adder.v; prep -top bitloom_compare -flatten; check -assert; sat -verify -prove mismatch 0 -show-ports'
```

The reference widens both operands to 33 bits in two ways. Zero extension exposes unsigned carry. Sign extension preserves the signed result, so a difference between bits 32 and 31 means the result cannot fit in 32 signed bits. Both computations include `cin`.

The solver searches for a mismatch across all 65 binary input bits. A successful proof rules out a mismatch for all 2⁶⁵ assignments in the exported combinational design. A failed proof returns a nonzero exit code. Inspect `a`, `b`, `cin`, `actual` and `expected`. The output vectors pack overflow in bit 33, carry in bit 32 and sum in bits 31 through 0. A tool error or timeout is inconclusive.

This proof covers the adder’s binary input/output function only. It says nothing about transient hazards, physical timing, unknown input values or the processor’s memory and control logic.

## 5. Create a counterexample and repair it

Connect the slice for bits 7 through 4 directly to `Cin` instead of the preceding slice’s carry. Keep every other wire intact. Export again. Before running the tools, predict what `0 + 0 + 1` will do. Check whether synthesis still succeeds, then run the simulation and proof. Restore the original link and repeat both checks.

Submit both exported files, one counterexample, a brief explanation of the wrong bit and the final verification results. Include the tool versions. An instructor should regenerate HDL from the submitted circuit before treating the proof as evidence. Students can edit the testbench and reference in a downloaded file.

## Repository verification

The following command exercises the export on both connected designs. It requires real tools and fails if they are missing.

```sh
HDL_TOOLS_REQUIRED=1 pnpm --dir apps/forge exec vitest run src/campaign/hdl.test.ts
```
