import { describe, expect, it } from "vitest";
import { createBoardExchangeZip } from "./boardExchangeZip";

describe("native board exchange archive", () => {
  it("matches an independent Python ZIP fixture with UTF-8 names and a known CRC", async () => {
    const archive = createBoardExchangeZip([{ fileName: "µ.txt", content: "123456789" }]);
    const bytes = new Uint8Array(await archive.arrayBuffer());
    // Python zipfile's stored ZIP fixture: its optional DOS permission field is cleared.
    const golden =
      "504b0304140000080000000021002639f4cb090000000900000006000000c2b52e747874313233343536373839504b01021400140000080000000021002639f4cb0900000009000000060000000000000000000000000000000000c2b52e747874504b05060000000001000100340000002d0000000000";
    expect(Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")).toBe(golden);
    expect(archive.type).toBe("application/zip");
    expect(
      new Uint8Array(
        await createBoardExchangeZip([{ fileName: "µ.txt", content: "123456789" }]).arrayBuffer(),
      ),
    ).toEqual(bytes);
  });

  it("rejects filenames that could escape or overwrite another file when unpacked", () => {
    for (const fileName of [
      "",
      "../board.kicad_pcb",
      "/board.kicad_pcb",
      "a\\board",
      "C:board",
      "a/./board",
      "a//board",
      "a\u0000board",
      "board. ",
    ])
      expect(() => createBoardExchangeZip([{ fileName, content: "board" }])).toThrow();
    expect(() =>
      createBoardExchangeZip([
        { fileName: "Board", content: "first" },
        { fileName: "board", content: "second" },
      ]),
    ).toThrow(/duplicate/);
  });

  it("rejects empty and oversized packages before allocating the archive", () => {
    expect(() => createBoardExchangeZip([])).toThrow(/file count/);
    expect(() =>
      createBoardExchangeZip([{ fileName: "board", content: "x".repeat(64 * 1024 * 1024) }]),
    ).toThrow(/64 MiB/);
  });
});
