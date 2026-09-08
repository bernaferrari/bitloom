# External port geometry probe

`PortProbe.java` is independently authored interoperability tooling. It invokes
component factories in a separately supplied Logisim-evolution binary and prints
observable port positions. No upstream implementation, tests, artwork, or icons
are copied. The external JAR is not a runtime dependency or committed artifact.

The reference is the official [4.1.0 release](https://github.com/logisim-evolution/logisim-evolution/releases/tag/v4.1.0),
SHA-256 `fe6386a3217a591bcc311a4eda49e1f43a389b499dd3d0f6f40f344fc85f2577`.
Use Java 21 or later. Verify the committed 111 observations with:

```sh
node scripts/check-logisim-port-reference.mjs \
  --java /opt/homebrew/opt/openjdk@21/bin/java \
  --jar .local/logisim-reference/logisim-evolution-4.1.0-all.jar
```

The runner validates the binary hash before execution and compares every port,
direction, and ordering against `test-vectors/logisim/reference-ports.json`.
The port probe proves geometry only. A separate file/simulator probe now works
headlessly through the binary's public APIs, even though the full CLI vector
runner hits a Swing initialization failure on this host.

```sh
node scripts/check-logisim-truth-reference.mjs \
  --java /opt/homebrew/opt/openjdk@21/bin/java \
  --jar .local/logisim-reference/logisim-evolution-4.1.0-all.jar
```

`TruthProbe.java` sets the public `Main.headless` flag, loads a real `.circ` file
with `Loader`, creates a root simulation state owned by the calling thread, drives
named pins, propagates, and reads output pins. The runner verifies the pinned JAR
hash, rejects loader warnings/errors, and compares all 112 vectors in
`test-vectors/logisim/reference-truth.json`. The independently authored fixture
contains NOT, Buffer, AND, OR, XOR, NAND, NOR, and XNOR in all four orientations.
Each row starts with fresh state; this is scalar combinational evidence only.
Missing or duplicate inputs, nonbinary outputs, oscillation, and wrong expected
truth fail the check. `--cases` accepts another case manifest with the same shape
for checking future exporter output.

The editor's `studioExternalImport.test.ts` loads the same file, converts each
circuit into real editor commands, builds the production netlist, and runs the
same vectors through the JS simulator. Thus these 112 rows establish external
file → native placement → simulator agreement, not just agreement between two
handwritten netlists. Standard export, packed buses, sequential behavior, and
hierarchy remain outside this evidence.

The independently implemented `externalPorts.ts` is checked against these
observations. It is deliberately separate from historical `ports.ts` fixtures,
whose positions differ from the external defaults. The external topology resolver
and native placement converter preserve electrical connections by pin identity.
Both application import entry points now use this converter for external files.
The browser XOR fixture uses external anchors and exercises import, edit, native
round-trip export, and reopen. A separate browser flow exercises standard export
and reopens its actual download. Standard export currently supports scalar pins
and the eight combinational gates above, with normalized pin names and a new
layout. The native action remains available for preserving native wire geometry.

Check exporter-generated files in the external engine with:

```sh
pnpm exec tsx scripts/check-studio-logisim-export.mts \
  --java /opt/homebrew/opt/openjdk@21/bin/java \
  --jar .local/logisim-reference/logisim-evolution-4.1.0-all.jar
```

This calls `exportStandardLogisimCircuit`, writes temporary standard circuits,
and checks 40 vectors through the same external loader and simulator. It covers
all eight gates, fan-out/reconvergence, and crossing wires carrying independent
signals. The editor import test also performs standard export/re-import for all
32 oriented reference circuits. The browser's saved `standard-export.circ` was
separately verified against all four XOR rows using `--cases`.

Standard export does not yet cover packed, sequential, LED/probe, or hierarchical
circuits. Its generated layout is intended for small circuits; large-circuit
layout quality and timing equivalence remain unverified.
