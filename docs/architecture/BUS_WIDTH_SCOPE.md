# Bus width scope

The editor supports two explicit simulation contracts: scalar four-state logic and
`flat-packed-netlist-v2`. Packed values carry their width and four-state bits;
wire width is executable metadata on the packed path, rather than a cosmetic label.

The native catalog includes 1-bit packed controls, 4- and 8-bit inputs/outputs,
4- and 8-bit NOT/AND/OR/XOR, explicit 8-to-4+4 split/join adapters, and 8-bit
mux, add/subtract, comparisons, register, counter, and 16-word RAM. See
`packages/components/src/catalog.ts` for exact ports and reset/clock semantics.

`apps/web/src/editor/simulation/packedStudioNetlist.ts` builds the packed circuit,
checks exact net/wire widths, and rejects unsupported components and mixed scalar/
packed boards. A scalar component is not an implicit adapter. The production packed
worker executes the resulting netlist. `packedStudioNetlist.test.ts` exercises
wired circuits and width errors against `PackedEngineV2`.

Packed SystemVerilog and VHDL export use the same versioned netlist. Their exported
binary-equivalence contract does not promise identical conservative X/Z control
behavior in external tools. Generated testbenches sample after an explicit settling
interval; the default is 1 ps. `packages/hdl/src/workflowToolchain.test.ts` executes
correct and deliberately incorrect vectors with Icarus Verilog and GHDL.

These native capabilities do not imply packed Logisim import parity. The importer
has a separate, narrower mapping and geometry contract; see
`docs/release-evidence/logisim-supported-subset.md`.

## Junctions

Junctions are persisted entities with explicit wire membership and undoable add,
move, and delete commands. Both the collaboration model and packed net builder
represent them. Crossings alone do not establish a connection. See
`packages/collab/src/circuitDoc.test.ts` and the packed netlist tests for executable
connectivity evidence.
