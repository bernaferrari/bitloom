import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const logic = readFileSync(join(here, "../../../../crates/simulator-core/src/logic.rs"), "utf8");
const net = readFileSync(join(here, "../../../../crates/simulator-core/src/netlist.rs"), "utf8");
const eng = readFileSync(join(here, "../../../../crates/simulator-core/src/engine.rs"), "utf8");
const wasm = readFileSync(join(here, "../../../../crates/simulator-wasm/src/lib.rs"), "utf8");

describe("Rust simulator XNOR", () => {
  it("has xnor2, GateKind::Xnor, engine arm, and wasm opcode", () => {
    expect(logic).toMatch(/fn xnor2/);
    expect(net).toMatch(/Xnor/);
    expect(eng).toMatch(/GateKind::Xnor/);
    expect(wasm).toMatch(/"XNOR"/);
  });
});
