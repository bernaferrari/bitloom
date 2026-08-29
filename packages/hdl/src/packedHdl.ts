import type { PackedLogicValue } from "@signal-foundry/core";
import type { FlatPackedNetlistV2, PackedGateV2 } from "@signal-foundry/simulator-js";

export type PackedHdlPort = Readonly<{
  id: string;
  node: string;
  direction: "input" | "output";
  width: number;
}>;

export type PackedHdlDesign = Readonly<{
  name: string;
  netlist: FlatPackedNetlistV2;
  ports: readonly PackedHdlPort[];
}>;

function baseIdentifier(id: string): string {
  const clean = id.replace(/[^A-Za-z0-9_]/g, "_");
  return /^[A-Za-z_]/.test(clean) ? clean : `n_${clean}`;
}

function uniqueSymbols(ids: readonly string[], prefix = ""): ReadonlyMap<string, string> {
  const used = new Set<string>();
  const result = new Map<string, string>();
  for (const id of ids) {
    const base = `${prefix}${baseIdentifier(id)}`;
    let symbol = base;
    let suffix = 2;
    while (used.has(symbol.toLowerCase())) symbol = `${base}_${suffix++}`;
    used.add(symbol.toLowerCase());
    result.set(id, symbol);
  }
  return result;
}

function validateDesign(design: PackedHdlDesign): ReadonlyMap<string, number> {
  const widths = new Map(design.netlist.nodes.map(({ id, width }) => [id, width]));
  if (new Set(design.ports.map(({ id }) => id.toLowerCase())).size !== design.ports.length) {
    throw new Error("packed HDL port names must be unique ignoring case");
  }
  for (const port of design.ports) {
    const width = widths.get(port.node);
    if (width === undefined)
      throw new Error(`packed HDL port ${port.id} references missing node ${port.node}`);
    if (width !== port.width)
      throw new Error(
        `packed HDL port ${port.id} width ${port.width} does not match node width ${width}`,
      );
  }
  return widths;
}

function bits(value: PackedLogicValue): string {
  return value.bits.join("").toLowerCase();
}

function zero(width: number): PackedLogicValue {
  return { width, bits: Array.from({ length: width }, () => "0") };
}

/**
 * Synthesizable SystemVerilog for the binary hardware domain. Four-state literals and equal-strength
 * resolved nets are preserved, but conservative unknown control semantics remain simulator-only.
 */
export function packedDesignToSystemVerilog(design: PackedHdlDesign): string {
  const widths = validateDesign(design);
  const safeName = baseIdentifier(design.name || "circuit");
  const portNames = uniqueSymbols(
    design.ports.map(({ id }) => id),
    "port_",
  );
  const nodeNames = uniqueSymbols(
    design.netlist.nodes.map(({ id }) => id),
    "net_",
  );
  const gateNames = uniqueSymbols(
    design.netlist.gates.map(({ id }) => id),
    "state_",
  );
  const width = (node: string) => widths.get(node)!;
  const node = (id: string) => nodeNames.get(id)!;
  const range = (size: number) => (size === 1 ? "" : ` [${size - 1}:0]`);
  const literal = (value: PackedLogicValue) => `${value.width}'b${bits(value)}`;
  const declarations: string[] = [];
  const statements: string[] = [];

  for (const entry of design.netlist.nodes)
    declarations.push(`  wire${range(entry.width)} ${node(entry.id)};`);
  for (const port of design.ports) {
    const external = portNames.get(port.id)!;
    if (port.direction === "input") statements.push(`  assign ${node(port.node)} = ${external};`);
    else statements.push(`  assign ${external} = ${node(port.node)};`);
  }

  for (const gate of design.netlist.gates) {
    const delay = "delayPs" in gate && gate.delayPs ? `#(${gate.delayPs}) ` : "";
    if (gate.kind === "input") {
      if (!design.ports.some((port) => port.direction === "input" && port.node === gate.output)) {
        statements.push(`  assign ${node(gate.output)} = ${literal(gate.value)};`);
      }
    } else if (gate.kind === "unary") {
      statements.push(`  assign ${delay}${node(gate.output)} = ~${node(gate.input)};`);
    } else if (gate.kind === "binary") {
      const operators = { and: "&", or: "|", xor: "^", add: "+", sub: "-" } as const;
      const expression =
        gate.op === "equal"
          ? `(${node(gate.left)} == ${node(gate.right)})`
          : gate.op === "unsigned-less-than"
            ? `(${node(gate.left)} < ${node(gate.right)})`
            : `${node(gate.left)} ${operators[gate.op]} ${node(gate.right)}`;
      statements.push(`  assign ${delay}${node(gate.output)} = ${expression};`);
    } else if (gate.kind === "mux") {
      statements.push(
        `  assign ${delay}${node(gate.output)} = ${node(gate.select)} ? ${node(gate.whenOne)} : ${node(gate.whenZero)};`,
      );
    } else if (gate.kind === "decoder") {
      statements.push(
        `  assign ${delay}${node(gate.output)} = ${width(gate.output)}'b1 << ${node(gate.input)};`,
      );
    } else if (gate.kind === "concat") {
      statements.push(
        `  assign ${delay}${node(gate.output)} = {${gate.inputs.map(node).join(", ")}};`,
      );
    } else if (gate.kind === "slice") {
      statements.push(
        `  assign ${delay}${node(gate.output)} = ${node(gate.input)}[${gate.msb}:${gate.lsb}];`,
      );
    } else if (gate.kind === "split") {
      let msb = width(gate.input) - 1;
      for (const outputNode of gate.outputs) {
        const lsb = msb - width(outputNode) + 1;
        statements.push(
          `  assign ${delay}${node(outputNode)} = ${node(gate.input)}[${msb}:${lsb}];`,
        );
        msb = lsb - 1;
      }
    } else if (gate.kind === "shift") {
      const expression =
        gate.direction === "left"
          ? `${node(gate.value)} << ${node(gate.amount)}`
          : gate.direction === "right"
            ? `${node(gate.value)} >> ${node(gate.amount)}`
            : `$signed(${node(gate.value)}) >>> ${node(gate.amount)}`;
      statements.push(`  assign ${delay}${node(gate.output)} = ${expression};`);
    } else if (gate.kind === "resolve") {
      for (const input of gate.inputs)
        statements.push(`  assign ${delay}${node(gate.output)} = ${node(input)};`);
    } else if (gate.kind === "register" || gate.kind === "counter") {
      const state = gateNames.get(gate.id)!;
      const initial = gate.initial ?? zero(width(gate.output));
      declarations.push(`  logic${range(initial.width)} ${state} = ${literal(initial)};`);
      const update = gate.kind === "register" ? node(gate.data) : `${state} + 1'b1`;
      const enable =
        gate.kind === "counter"
          ? ` else if (${node(gate.enable)}) ${state} <= ${update};`
          : ` else ${state} <= ${update};`;
      statements.push(`  always_ff @(posedge ${node(gate.clock)}) begin`);
      statements.push(`    if (${node(gate.reset)}) ${state} <= '0;${enable}`);
      statements.push("  end");
      statements.push(`  assign ${node(gate.output)} = ${state};`);
    } else if (gate.kind === "ram") {
      const memory = gateNames.get(gate.id)!;
      const cells = 2 ** gate.addressWidth;
      declarations.push(`  logic [${gate.dataWidth - 1}:0] ${memory} [0:${cells - 1}];`);
      declarations.push(`  integer ${memory}_i;`);
      statements.push("  initial begin");
      statements.push(
        `    for (${memory}_i = 0; ${memory}_i < ${cells}; ${memory}_i = ${memory}_i + 1) ${memory}[${memory}_i] = '0;`,
      );
      for (const [index, value] of (gate.initial ?? []).entries())
        statements.push(`    ${memory}[${index}] = ${literal(value)};`);
      statements.push("  end");
      statements.push(
        `  always_ff @(posedge ${node(gate.clock)}) if (${node(gate.writeEnable)}) ${memory}[${node(gate.address)}] <= ${node(gate.writeData)};`,
      );
      statements.push(`  assign ${node(gate.readData)} = ${memory}[${node(gate.address)}];`);
    }
  }

  const ports = design.ports.map(
    (port) => `  ${port.direction} wire${range(port.width)} ${portNames.get(port.id)}`,
  );
  return [
    "// Generated by Signal Foundry from flat-packed-netlist-v2",
    "// Binary-domain synthesis is equivalent; conservative X/Z control behavior remains simulator-only.",
    `module ${safeName} (`,
    ports.join(",\n"),
    ");",
    ...declarations,
    ...statements,
    "endmodule",
    "",
  ].join("\n");
}

/** VHDL-2008 companion to packedDesignToSystemVerilog with the same binary-domain contract. */
export function packedDesignToVhdl(design: PackedHdlDesign): string {
  const widths = validateDesign(design);
  const safeName = baseIdentifier(design.name || "circuit");
  const portNames = uniqueSymbols(
    design.ports.map(({ id }) => id),
    "port_",
  );
  const nodeNames = uniqueSymbols(
    design.netlist.nodes.map(({ id }) => id),
    "net_",
  );
  const gateNames = uniqueSymbols(
    design.netlist.gates.map(({ id }) => id),
    "state_",
  );
  const width = (id: string) => widths.get(id)!;
  const node = (id: string) => nodeNames.get(id)!;
  const vector = (size: number) => `std_logic_vector(${size - 1} downto 0)`;
  const control = (id: string) => `${node(id)}(0)`;
  const declarations: string[] = design.netlist.nodes.map(
    ({ id, width: size }) => `  signal ${node(id)} : ${vector(size)};`,
  );
  const statements: string[] = [];

  for (const port of design.ports) {
    const external = portNames.get(port.id)!;
    statements.push(
      port.direction === "input"
        ? `  ${node(port.node)} <= ${external};`
        : `  ${external} <= ${node(port.node)};`,
    );
  }
  for (const gate of design.netlist.gates) {
    if (gate.kind === "input") {
      if (!design.ports.some((port) => port.direction === "input" && port.node === gate.output)) {
        statements.push(`  ${node(gate.output)} <= "${gate.value.bits.join("")}";`);
      }
    } else if (gate.kind === "unary") {
      statements.push(`  ${node(gate.output)} <= not ${node(gate.input)};`);
    } else if (gate.kind === "binary") {
      if (gate.op === "equal" || gate.op === "unsigned-less-than") {
        const operator = gate.op === "equal" ? "=" : "<";
        statements.push(
          `  ${node(gate.output)} <= "1" when unsigned(${node(gate.left)}) ${operator} unsigned(${node(gate.right)}) else "0";`,
        );
      } else {
        const operators = { and: "and", or: "or", xor: "xor" } as const;
        const expression =
          gate.op === "add" || gate.op === "sub"
            ? `std_logic_vector(unsigned(${node(gate.left)}) ${gate.op === "add" ? "+" : "-"} unsigned(${node(gate.right)}))`
            : `${node(gate.left)} ${operators[gate.op]} ${node(gate.right)}`;
        statements.push(`  ${node(gate.output)} <= ${expression};`);
      }
    } else if (gate.kind === "mux") {
      statements.push(
        `  ${node(gate.output)} <= ${node(gate.whenOne)} when ${control(gate.select)} = '1' else ${node(gate.whenZero)};`,
      );
    } else if (gate.kind === "decoder") {
      statements.push(
        `  ${node(gate.output)} <= std_logic_vector(shift_left(to_unsigned(1, ${width(gate.output)}), to_integer(unsigned(${node(gate.input)}))));`,
      );
    } else if (gate.kind === "concat") {
      statements.push(`  ${node(gate.output)} <= ${gate.inputs.map(node).join(" & ")};`);
    } else if (gate.kind === "slice") {
      statements.push(
        `  ${node(gate.output)} <= ${node(gate.input)}(${gate.msb} downto ${gate.lsb});`,
      );
    } else if (gate.kind === "split") {
      let msb = width(gate.input) - 1;
      for (const output of gate.outputs) {
        const lsb = msb - width(output) + 1;
        statements.push(`  ${node(output)} <= ${node(gate.input)}(${msb} downto ${lsb});`);
        msb = lsb - 1;
      }
    } else if (gate.kind === "shift") {
      const fn = gate.direction === "left" ? "shift_left" : "shift_right";
      const cast = gate.direction === "arithmetic-right" ? "signed" : "unsigned";
      statements.push(
        `  ${node(gate.output)} <= std_logic_vector(${fn}(${cast}(${node(gate.value)}), to_integer(unsigned(${node(gate.amount)}))));`,
      );
    } else if (gate.kind === "resolve") {
      for (const input of gate.inputs) statements.push(`  ${node(gate.output)} <= ${node(input)};`);
    } else if (gate.kind === "register" || gate.kind === "counter") {
      const state = gateNames.get(gate.id)!;
      const initial = gate.initial ?? zero(width(gate.output));
      declarations.push(
        `  signal ${state} : ${vector(initial.width)} := "${initial.bits.join("")}";`,
      );
      statements.push(`  process (${node(gate.clock)}) begin`);
      statements.push(`    if rising_edge(${control(gate.clock)}) then`);
      statements.push(`      if ${control(gate.reset)} = '1' then ${state} <= (others => '0');`);
      if (gate.kind === "register")
        statements.push(`      else ${state} <= ${node(gate.data)}; end if;`);
      else
        statements.push(
          `      elsif ${control(gate.enable)} = '1' then ${state} <= std_logic_vector(unsigned(${state}) + 1); end if;`,
        );
      statements.push("    end if;");
      statements.push("  end process;");
      statements.push(`  ${node(gate.output)} <= ${state};`);
    } else if (gate.kind === "ram") {
      const memory = gateNames.get(gate.id)!;
      const typeName = `${memory}_type`;
      const cells = 2 ** gate.addressWidth;
      declarations.push(
        `  type ${typeName} is array (0 to ${cells - 1}) of ${vector(gate.dataWidth)};`,
      );
      const initial = gate.initial
        ?.map((value, index) => `${index} => "${value.bits.join("")}"`)
        .join(", ");
      declarations.push(
        `  signal ${memory} : ${typeName} := (${initial ? `${initial}, ` : ""}others => (others => '0'));`,
      );
      statements.push(`  process (${node(gate.clock)}) begin`);
      statements.push(
        `    if rising_edge(${control(gate.clock)}) and ${control(gate.writeEnable)} = '1' then`,
      );
      statements.push(
        `      ${memory}(to_integer(unsigned(${node(gate.address)}))) <= ${node(gate.writeData)};`,
      );
      statements.push("    end if;");
      statements.push("  end process;");
      statements.push(
        `  ${node(gate.readData)} <= ${memory}(to_integer(unsigned(${node(gate.address)})));`,
      );
    }
  }

  const ports = design.ports.map(
    (port) =>
      `    ${portNames.get(port.id)} : ${port.direction === "input" ? "in " : "out"} ${vector(port.width)}`,
  );
  return [
    "-- Generated by Signal Foundry from flat-packed-netlist-v2",
    "-- Binary-domain synthesis is equivalent; conservative X/Z control behavior remains simulator-only.",
    "library ieee;",
    "use ieee.std_logic_1164.all;",
    "use ieee.numeric_std.all;",
    "",
    `entity ${safeName} is`,
    "  port (",
    ports.join(";\n"),
    "  );",
    `end entity ${safeName};`,
    "",
    `architecture rtl of ${safeName} is`,
    ...declarations,
    "begin",
    ...statements,
    "end architecture rtl;",
    "",
  ].join("\n");
}
