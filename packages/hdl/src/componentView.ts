export type ComponentCodeLang = "vhdl" | "verilog" | "starlark" | "text";
export type ComponentPinView = {
  name: string;
  dir?: "in" | "out" | "inout" | string;
  offset?: { x: number; y: number };
};
export type ComponentHdlInput = {
  typeId?: string;
  label?: string;
  pins?: ComponentPinView[];
  width?: number;
  height?: number;
  [key: string]: unknown;
};

function entityName(c: ComponentHdlInput): string {
  const base = (c.label || c.typeId || "part").replace(/[^A-Za-z0-9_]/g, "_");
  return /^[A-Za-z]/.test(base) ? base : `c_${base}`;
}

function pinsOf(c: ComponentHdlInput): ComponentPinView[] {
  if (c.pins?.length) return c.pins;
  const t = c.typeId ?? "";
  if (t === "C-INPUT") return [{ name: "Y", dir: "out" }];
  if (t === "C-OUTPUT" || t === "C-LED") return [{ name: "A", dir: "in" }];
  if (t === "C-NOT")
    return [
      { name: "A", dir: "in" },
      { name: "Y", dir: "out" },
    ];
  if (t === "C-AND" || t === "C-OR" || t === "C-XOR" || t === "C-XNOR") {
    return [
      { name: "A", dir: "in" },
      { name: "B", dir: "in" },
      { name: "Y", dir: "out" },
    ];
  }
  if (t === "C-CLOCK") return [{ name: "Y", dir: "out" }];
  if (t === "C-REGISTER") {
    return [
      { name: "D", dir: "in" },
      { name: "CLK", dir: "in" },
      { name: "Q", dir: "out" },
    ];
  }
  return [];
}

export function componentToVhdl(c: ComponentHdlInput): string {
  const name = entityName(c);
  const pins = pinsOf(c);
  const ports = pins.map((p) => {
    const dir = p.dir === "out" ? "out" : p.dir === "inout" ? "inout" : "in";
    return `    ${p.name} : ${dir} std_logic`;
  });
  const t = c.typeId ?? "";
  let arch = "  -- black-box / structural placeholder\n";
  if (t === "C-NOT") arch = "  Y <= not A;\n";
  else if (t === "C-AND") arch = "  Y <= A and B;\n";
  else if (t === "C-OR") arch = "  Y <= A or B;\n";
  else if (t === "C-XOR") arch = "  Y <= A xor B;\n";
  else if (t === "C-XNOR") arch = "  Y <= not (A xor B);\n";
  else if (t === "C-INPUT") arch = "  -- driven by testbench / pad\n";
  else if (t === "C-OUTPUT" || t === "C-LED") arch = "  -- probe\n";
  else if (t === "C-REGISTER") {
    arch = [
      "  process(CLK)",
      "  begin",
      "    if rising_edge(CLK) then",
      "      Q <= D;",
      "    end if;",
      "  end process;",
      "",
    ].join("\n");
  }

  return [
    "-- Component view · Circuit Studio",
    "library ieee;",
    "use ieee.std_logic_1164.all;",
    "",
    `entity ${name} is`,
    "  port (",
    ports.join(";\n") || "    -- no pins",
    "  );",
    `end entity ${name};`,
    "",
    `architecture rtl of ${name} is`,
    "begin",
    arch.trimEnd(),
    `end architecture rtl;`,
    "",
  ].join("\n");
}

export function componentToVerilog(c: ComponentHdlInput): string {
  const name = entityName(c);
  const pins = pinsOf(c);
  const ports = pins.map((p) => {
    const dir = p.dir === "out" ? "output" : p.dir === "inout" ? "inout" : "input";
    return `  ${dir} wire ${p.name}`;
  });
  const t = c.typeId ?? "";
  let body = "  // black-box\n";
  if (t === "C-NOT") body = "  assign Y = ~A;\n";
  else if (t === "C-AND") body = "  assign Y = A & B;\n";
  else if (t === "C-OR") body = "  assign Y = A | B;\n";
  else if (t === "C-XOR") body = "  assign Y = A ^ B;\n";
  else if (t === "C-XNOR") body = "  assign Y = ~(A ^ B);\n";
  else if (t === "C-REGISTER") {
    body = "  always @(posedge CLK) Q <= D;\n";
  }
  return [
    "// Component view · Circuit Studio",
    `module ${name} (`,
    ports.join(",\n") || "  /* no pins */",
    ");",
    body.trimEnd(),
    "endmodule",
    "",
  ].join("\n");
}

export function componentToStarlark(c: ComponentHdlInput): string {
  const name = entityName(c);
  const pins = pinsOf(c);
  return [
    `# Starlark component sketch · ${name}`,
    `type_id = "${c.typeId ?? ""}"`,
    `label = "${c.label ?? ""}"`,
    "pins = [",
    ...pins.map((p) => `  {"name": "${p.name}", "dir": "${p.dir ?? "in"}"},`),
    "]",
    "",
  ].join("\n");
}

export function componentToCode(
  c: ComponentHdlInput,
  lang: ComponentCodeLang = "vhdl",
  _position?: { x: number; y: number },
): string {
  if (lang === "verilog") return componentToVerilog(c);
  if (lang === "starlark") return componentToStarlark(c);
  if (lang === "text") {
    return (
      `${c.typeId ?? "part"} ${c.label ?? ""}\n` +
      pinsOf(c)
        .map((p) => `  ${p.dir ?? "in"} ${p.name}`)
        .join("\n")
    );
  }
  return componentToVhdl(c);
}
