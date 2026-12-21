import { expect, it } from "vitest";
import { signalValueText } from "../render/signalValueFormat";
import { formatProbe } from "../canvas/valueBases";
import { decodeWord } from "../render/word";
import { parseWordDraft } from "./inputValue";

it("shows numeric bits and serialized bytes without changing the word", () => {
  const n = 0x4d495053;
  expect(signalValueText(n, 0, 32, "ascii")).toBe("MIPS");
  expect(formatProbe(n, 0, 32, "base64")).toBe("TUlQUw==");
  expect(signalValueText(5, 8, 4, "ascii")).toBe("X101");
  expect(decodeWord(n, 0, 32)).toMatchObject({
    ascii: "MIPS",
    hex: "0x4D495053",
    base64: "TUlQUw==",
  });
  expect(decodeWord(n, 0, 32, true)).toMatchObject({
    ascii: "SPIM",
    hex: "0x4D495053",
    base64: "U1BJTQ==",
  });
  for (const [format, draft] of [
    ["Binary", "01001101 01001001 01010000 01010011"],
    ["ASCII", "MIPS"],
    ["Base64", "TUlQUw=="],
    ["Hex", "4d49_5053"],
    ["Auto", "0x4d495053"],
  ] as const)
    expect(parseWordDraft(draft, 32, format)).toEqual({ ok: true, value: n });
});
it("keeps signs, leading zeroes, control bytes and partial unknowns exact", () => {
  expect(decodeWord(0xffffffff, 0, 32)).toMatchObject({
    signed: "-1",
    unsigned: "4294967295",
    base64: "/////w==",
  });
  expect(decodeWord(0x80000000, 0, 32)).toMatchObject({ float: "-0", signed: "-2147483648" });
  expect(decodeWord(0x3f800000, 0, 32)).toMatchObject({ float: "1" });
  expect(decodeWord(0xff, 0, 5)).toMatchObject({ ascii: "\\x1F", signed: "-1", base64: "Hw==" });
  expect(decodeWord(5, 8, 4)).toEqual({ known: false, binary: "X101" });
  expect(parseWordDraft("-128", 8, "Signed")).toEqual({ ok: true, value: 128 });
  expect(parseWordDraft("\\x00A\\\\", 24, "ASCII")).toEqual({ ok: true, value: 0x415c });
  expect(parseWordDraft("10000000000000000000000000000000", 32, "Binary")).toEqual({
    ok: true,
    value: 2147483648,
  });
});
it("rejects overflow and malformed codes instead of silently truncating them", () => {
  for (const [format, draft] of [
    ["Binary", "102"],
    ["Hex", "100"],
    ["ASCII", "é"],
    ["ASCII", "AB"],
    ["Signed", "-129"],
    ["Signed", "128"],
    ["Base64", "AB=="],
    ["Base64", "QUI="],
    ["Base64", "A"],
  ] as const)
    expect(parseWordDraft(draft, 8, format).ok).toBe(false);
});
