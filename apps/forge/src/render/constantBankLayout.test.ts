import { expect, it } from "vitest";
import { mipsCode } from "../game/mipsCodes";
import { placedPins } from "../model/geometry";
import { activeCircuit, emptyProject, loadProject, setProp, undo } from "../state/editor";
import { constantBankLayout } from "./constantBankLayout";

it("distinguishes a load opcode from subtract's function code", () => {
  const bank = constantBankLayout(100, 6, 35, "opcode");
  expect(bank.title).toBe("LW");
  expect(bank.switches.map((s) => s.on).join("")).toBe("100011");
  expect(mipsCode("funct", 6, 35)?.title).toBe("SUBU");
  expect(mipsCode("opcode", 6, 9)?.title).toBe("ADDIU");
  expect(mipsCode("opcode", 6, 34)?.title).toBe("OP");
  expect(mipsCode("opcode", 5, 35)).toBeNull();
  expect(mipsCode(undefined, 6, 35)).toBeNull();
});
it("keeps every bit in order across all four switch rows", () => {
  const bank = constantBankLayout(140, 32, 0x80000001, undefined);
  expect(bank.digits).toBe("0x80000001");
  expect(bank.switches.filter((s) => s.on).map((s) => s.bit)).toEqual([31, 0]);
  expect(new Set(bank.switches.map((s) => s.y)).size).toBe(4);
});
it.each([0, 1, 2, 3] as const)(
  "keeps the output in place when resizing a rotated constant (%d)",
  (rot) => {
    const p = emptyProject();
    p.circuits[p.main]!.parts = [
      { kind: "const", id: "k", x: 8, y: 8, rot, props: { bits: 6, value: 35 } },
    ];
    loadProject(p);
    const part = () => activeCircuit().parts[0]!;
    const position = () => placedPins(part(), p)[0]!.pos;
    const before = position();
    setProp("k", "display", "bank");
    expect(position()).toEqual(before);
    setProp("k", "bits", 32);
    expect(position()).toEqual(before);
    undo();
    undo();
    expect(part().props).toEqual({ bits: 6, value: 35 });
    expect(position()).toEqual(before);
  },
);
