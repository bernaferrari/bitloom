import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { completedPath } from "./exampleComputer";
import { exportAdderHDL } from "./hdl";
import { buildWide, correctChain } from "./wide";

const p = completedPath();
const valid = buildWide(p, correctChain);
const bypass = buildWide(
  p,
  correctChain.map((source, i) => (i === 1 ? "cin" : source)),
);

describe("32-bit lab HDL", () => {
  it("preserves a student's physical connections and leaves the source untouched", () => {
    const before = structuredClone(valid);
    const source = exportAdderHDL(valid);
    expect(valid).toEqual(before);
    expect(source).not.toBe(exportAdderHDL(bypass));
    expect(source).toContain("module bitloom_adder(");
    expect(source).not.toMatch(/'bx\b/);
  });

  it("rejects an open slice input and an open socket in a nested gate", () => {
    const chain = correctChain.map((source, i) => (i === 5 ? "" : source));
    expect(() => exportAdderHDL(buildWide(p, chain))).toThrow(/wide.s5.cin/);
    const missing = structuredClone(valid);
    missing.circuits.not!.wires = missing.circuits.not!.wires.filter((w) => w.to.pin !== "i1");
    expect(() => exportAdderHDL(missing)).toThrow(/not.gate.i1/);
  });

  it("rejects feedback, multiple drivers, unsupported logic and unexpected ports", () => {
    const feedback = structuredClone(valid);
    feedback.circuits.wide!.wires.find((w) => w.to.part === "s1" && w.to.pin === "cin")!.from.part =
      "s2";
    expect(() => exportAdderHDL(feedback)).toThrow(/Feedback/);
    const duplicate = structuredClone(valid);
    duplicate.circuits.wide!.wires.push(duplicate.circuits.wide!.wires[0]!);
    expect(() => exportAdderHDL(duplicate)).toThrow(/multiple drivers/);
    const storage = structuredClone(valid);
    storage.circuits.half!.parts.find((q) => q.id === "xor")!.kind = "reg";
    expect(() => exportAdderHDL(storage)).toThrow(/Unsupported component half.xor/);
    const narrow = structuredClone(valid);
    narrow.circuits.wide!.parts.find((q) => q.id === "a")!.props.bits = 16;
    expect(() => exportAdderHDL(narrow)).toThrow(/32-bit/);
  });
});

const optional = process.env.HDL_TOOLS_REQUIRED !== "1";
function unavailable(...tools: string[]) {
  return (
    optional &&
    tools.some((tool) => {
      const { error } = spawnSync(tool, ["-V"], { stdio: "ignore" });
      return error && "code" in error && error.code === "ENOENT";
    })
  );
}

function run(cwd: string, tool: string, args: string[], expected = 0) {
  const result = spawnSync(tool, args, { cwd, timeout: 30_000, encoding: "utf8" });
  if (result.error) throw result.error;
  const text = result.stdout + result.stderr;
  expect(result.status, text.slice(-1600)).toBe(expected);
  return text;
}

for (const [name, project, fails] of [
  ["eight student slices", valid, false],
  ["a second slice miswired to Cin", bypass, true],
] as const) {
  describe(name, () => {
    function fixture() {
      const dir = mkdtempSync(join(tmpdir(), "bitloom-hdl-"));
      writeFileSync(join(dir, "bitloom-adder.v"), exportAdderHDL(project));
      return dir;
    }
    it.skipIf(unavailable("iverilog", "vvp"))(
      "checks the simulation independently",
      () => {
        const dir = fixture();
        try {
          run(dir, "iverilog", [
            "-g2012",
            "-s",
            "bitloom_tb",
            "-o",
            "adder.vvp",
            "bitloom-adder.v",
          ]);
          const log = run(dir, "vvp", ["adder.vvp"], fails ? 1 : 0);
          expect(log).toContain(fails ? "got V=0 C=0 sum=00000011" : "PASS 270 cases");
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      },
      65_000,
    );

    it.skipIf(unavailable("yosys"))(
      "synthesizes and checks every binary input with Yosys",
      () => {
        const dir = fixture();
        try {
          run(dir, "yosys", [
            "-p",
            "read_verilog bitloom-adder.v; synth -top bitloom_adder; check -assert; stat",
          ]);
          const log = run(
            dir,
            "yosys",
            [
              "-p",
              "read_verilog -formal bitloom-adder.v; prep -top bitloom_compare -flatten; check -assert; sat -verify -prove mismatch 0 -show-ports",
            ],
            fails ? 1 : 0,
          );
          expect(log).toMatch(
            fails ? /proof did fail|model found: FAIL/ : /no model found: SUCCESS/,
          );
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      },
      65_000,
    );
  });
}
