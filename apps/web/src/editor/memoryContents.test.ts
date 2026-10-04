import { describe, expect, it } from "vitest";
import {
  MEMORY_FILE_MAX_BYTES, exportMemoryContents, formatMemoryContents, memoryContentsFor,
  memorySpec, packedMemoryInitialContents, parseMemoryContents, serializeMemoryContents,
} from "./memoryContents";
import { clearMemoryDraft, memoryDraftFor, retainMemoryDraft } from "./memoryContentsDrafts";
import { buildPackedStudioNetlist } from "./simulation/packedStudioNetlist";
import { PackedEngineV2 } from "@signal-foundry/simulator-js";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { componentWorldPins } from "./document/componentGeometry";

describe("memory contents", () => {
  const spec = memorySpec("C-BUS8-RAM16")!;
  it("imports addressed hex, zero-fills missing cells, and round-trips Logisim raw exports", () => {
    const result = parseMemoryContents("# startup\n0x0: 0xAB CD // bytes\nF: 3c", spec);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Expected valid contents");
    expect(result.words).toEqual([171, 205, ...Array(13).fill(0), 60]);
    expect(formatMemoryContents(result.words, spec)).toContain("F: 3C");
    expect(parseMemoryContents(exportMemoryContents(result.words, spec), spec)).toEqual(result);
    expect(parseMemoryContents("v2.0 raw\n2*FF 14*00", spec)).toEqual({
      ok: true, words: [255, 255, ...Array(14).fill(0)],
    });
  });

  it.each([
    ["", "empty", 0], ["0 AB", "syntax", 1], ["-1: 00", "syntax", 1],
    ["10: 00", "address", 1], ["0: 100", "value", 1],
    ["0: AB\n0: CD", "duplicate", 2], ["F: 01 02", "count", 1],
    ["v2.0 raw\n17*00", "count", 2], ["v2.0 raw\n0*00", "count", 2],
    ["v2.0 raw\n9999999999999999999*00", "count", 2],
  ] as const)("rejects invalid contents %s with a precise location", (source, code, line) => {
    expect(parseMemoryContents(source, spec)).toEqual({ ok: false, error: { code, line } });
  });

  it("bounds source size and single-bit data, preserving legacy address order", () => {
    const rom = memorySpec("C-ROM4")!;
    expect(parseMemoryContents("0: 2", rom)).toMatchObject({ ok: false, error: { code: "value" } });
    expect(parseMemoryContents(" ".repeat(MEMORY_FILE_MAX_BYTES + 1), spec)).toMatchObject({ ok: false, error: { code: "size" } });
    expect(memoryContentsFor({ typeId: "C-ROM4", code: "0101", label: "Program" })).toEqual([0, 1, 0, 1]);
    expect(serializeMemoryContents([0, 1, 0, 1], rom)).toBe("0101");
    expect(memoryContentsFor({ typeId: "C-ROM4" })).toEqual([1, 0, 1, 0]);
    expect(memoryContentsFor({ typeId: "C-RAM8", code: "bad" })).toEqual(Array(8).fill(0));
    expect(memorySpec("C-AND")).toBeNull();
    expect(packedMemoryInitialContents({ typeId: "C-BUS8-RAM16", code: "F: FF" })[15]?.bits.join("")).toBe("11111111");
  });

  it("retains session drafts and invalidates them when saved contents change", () => {
    retainMemoryDraft("memory-draft", "0: 00", "0: FF");
    expect(memoryDraftFor("memory-draft", "0: 00")).toBe("0: FF");
    expect(memoryDraftFor("memory-draft", "0: 01")).toBeUndefined();
    retainMemoryDraft("memory-draft", "0: 01", "0: AB");
    clearMemoryDraft("memory-draft");
    expect(memoryDraftFor("memory-draft", "0: 01")).toBeUndefined();
  });

  it("initializes real packed RAM, allows clocked writes, and reloads the saved seed independently", () => {
    const part = (id: string, typeId: string, x: number, y: number): YComponent => ({ id: id as YComponent["id"], typeId, x, y, rotation: 0, label: "" });
    const address = part("address", "C-BUS4-INPUT", 0, 0);
    const data = part("data", "C-BUS8-INPUT", 0, 100);
    const enable = part("enable", "C-BUS1-INPUT", 0, 200);
    const clock = part("clock", "C-BUS1-INPUT", 0, 300);
    const ram = { ...part("ram", "C-BUS8-RAM16", 200, 0), code: "0: AB\nF: 3C" };
    const output = part("output", "C-BUS8-OUTPUT", 400, 0);
    const connect = (id: string, from: YComponent, fromPin: string, to: YComponent, toPin: string, bitWidth: number): YWire => {
      const a = componentWorldPins(from).find((pin) => pin.id === fromPin)!;
      const b = componentWorldPins(to).find((pin) => pin.id === toPin)!;
      return { id: id as YWire["id"], points: [a.x, a.y, b.x, b.y], bitWidth,
        start: { componentId: from.id, pinId: fromPin, role: "source" }, end: { componentId: to.id, pinId: toPin, role: "target" } };
    };
    const build = buildPackedStudioNetlist([address, data, enable, clock, ram, output], [
      connect("wa", address, "y", ram, "address", 4), connect("wd", data, "y", ram, "writeData", 8),
      connect("we", enable, "y", ram, "writeEnable", 1), connect("wc", clock, "y", ram, "clk", 1),
      connect("wo", ram, "readData", output, "a", 8),
    ]);
    if (!build?.ok) throw new Error("RAM netlist failed");
    const engine = new PackedEngineV2(build.build.flat);
    const drive = (id: string, bits: string) => engine.setInput(build.build.inputGateByComponent[id]!, { width: bits.length, bits: [...bits] as ("0" | "1")[] });
    const read = () => engine.settle().values[build.build.nodeByComponentPin["output.a"]!]?.bits.join("");
    drive("address", "0000"); drive("data", "00000000"); drive("enable", "0"); drive("clock", "0");
    expect(read()).toBe("10101011");
    drive("address", "1111"); expect(read()).toBe("00111100");
    drive("address", "0000"); drive("data", "01000010"); drive("enable", "1"); read();
    drive("clock", "1"); expect(read()).toBe("01000010");
    expect(ram.code).toBe("0: AB\nF: 3C");
    const reloaded = new PackedEngineV2(build.build.flat);
    reloaded.setInput(build.build.inputGateByComponent.address!, { width: 4, bits: [..."0000"] as ("0" | "1")[] });
    reloaded.setInput(build.build.inputGateByComponent.enable!, { width: 1, bits: ["0"] });
    reloaded.setInput(build.build.inputGateByComponent.clock!, { width: 1, bits: ["0"] });
    expect(reloaded.settle().values[build.build.nodeByComponentPin["output.a"]!]?.bits.join("")).toBe("10101011");
  });
});
