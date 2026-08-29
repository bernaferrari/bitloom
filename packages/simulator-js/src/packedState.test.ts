import { createPackedLogicValue as value } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import {
  createPackedRamState,
  createPackedRegisterState,
  readPackedRam,
  stepPackedRegister,
  stepPackedCounter,
  writePackedRam,
} from "./packedState";

describe("SimulationContractV2 packed state", () => {
  it("samples cascaded registers simultaneously when callers use the same prior snapshot", () => {
    const first = createPackedRegisterState(2);
    const second = createPackedRegisterState(2);
    const firstNext = stepPackedRegister(first, value(["1", "0"]), "1", "0");
    const secondNext = stepPackedRegister(second, first.value, "1", "0");
    expect(firstNext.value.bits).toEqual(["1", "0"]);
    expect(secondNext.value.bits).toEqual(["0", "0"]);
  });

  it("merges possible edge and synchronous reset outcomes per bit", () => {
    let state = createPackedRegisterState(3, value(["1", "0", "1"]));
    state = stepPackedRegister(state, value(["1", "1", "0"]), "X", "0");
    expect(state.value.bits).toEqual(["1", "X", "X"]);
    state = { ...state, previousClock: "0" };
    state = stepPackedRegister(state, value(["0", "1", "Z"]), "1", "X");
    expect(state.value.bits).toEqual(["0", "X", "X"]);
  });

  it("increments, holds, resets, and merges unknown enable", () => {
    let state = createPackedRegisterState(3, value(["0", "1", "1"]));
    state = stepPackedCounter(state, "1", "0", "1");
    expect(state.value.bits).toEqual(["1", "0", "0"]);
    state = stepPackedCounter(state, "0", "0", "1");
    state = stepPackedCounter(state, "1", "0", "X");
    expect(state.value.bits).toEqual(["1", "0", "X"]);
    state = stepPackedCounter(stepPackedCounter(state, "0", "0", "1"), "1", "1", "1");
    expect(state.value.bits).toEqual(["0", "0", "0"]);
  });

  it("reads an unknown address by per-bit consensus across possible cells", () => {
    const state = createPackedRamState(2, 3, [
      value(["1", "0", "1"]),
      value(["1", "0", "0"]),
      value(["0", "1", "0"]),
      value(["0", "1", "1"]),
    ]);
    expect(readPackedRam(state, value(["0", "X"])).bits).toEqual(["1", "0", "X"]);
    expect(readPackedRam(state, value(["X", "1"])).bits).toEqual(["X", "X", "X"]);
  });

  it("merges unknown address and control write/no-write outcomes only where they differ", () => {
    const initial = createPackedRamState(2, 3, [
      value(["1", "0", "1"]),
      value(["1", "0", "1"]),
      value(["0", "0", "0"]),
      value(["0", "0", "0"]),
    ]);
    const unknownAddress = writePackedRam(initial, value(["0", "X"]), "1", value(["1", "1", "1"]));
    expect(unknownAddress.cells.map((cell) => cell.bits)).toEqual([
      ["1", "X", "1"],
      ["1", "X", "1"],
      ["0", "0", "0"],
      ["0", "0", "0"],
    ]);
    const unknownControl = writePackedRam(initial, value(["1", "0"]), "X", value(["0", "1", "0"]));
    expect(unknownControl.cells[2]!.bits).toEqual(["0", "X", "0"]);
    expect(unknownControl.cells[0]!.bits).toEqual(["1", "0", "1"]);
  });

  it("rejects RAM capacity before allocating cells", () => {
    expect(() => createPackedRamState(16, 4096)).toThrow(/capacity/);
  });
});
