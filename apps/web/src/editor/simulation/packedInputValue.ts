import {
  createPackedLogicValue,
  type LogicValue,
  type PackedLogicValue,
} from "@signal-foundry/core";

export type PackedInputParseResult =
  | Readonly<{ ok: true; value: PackedLogicValue }>
  | Readonly<{ ok: false; reason: "empty" | "invalid" | "overflow" | "unknown-width" }>;

function knownBits(value: bigint, width: number): PackedLogicValue {
  return createPackedLogicValue(value.toString(2).padStart(width, "0").split("") as LogicValue[]);
}

export function parsePackedInputValue(text: string, width: number): PackedInputParseResult {
  const source = text.trim().replace(/[\s_]/g, "");
  if (!source) return { ok: false, reason: "empty" };
  if (!Number.isSafeInteger(width) || width < 1 || width > 4096)
    return { ok: false, reason: "invalid" };
  if (/^[01XxZz]+$/.test(source)) {
    if (/[XxZz]/.test(source) && source.length !== width)
      return { ok: false, reason: "unknown-width" };
    if (source.length > width) return { ok: false, reason: "overflow" };
    return {
      ok: true,
      value: createPackedLogicValue(
        source.toUpperCase().padStart(width, "0").split("") as LogicValue[],
      ),
    };
  }
  let value: bigint;
  try {
    if (/^0x[0-9a-f]+$/i.test(source)) value = BigInt(source);
    else if (/^0b[01]+$/i.test(source)) value = BigInt(source);
    else if (/^[0-9]+$/.test(source)) value = BigInt(source);
    else return { ok: false, reason: "invalid" };
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (value >= 1n << BigInt(width)) return { ok: false, reason: "overflow" };
  return { ok: true, value: knownBits(value, width) };
}

export function formatPackedInputValue(value: PackedLogicValue): string {
  if (value.bits.every((bit) => bit === "0" || bit === "1") && value.width % 4 === 0) {
    return `0x${BigInt(`0b${value.bits.join("")}`)
      .toString(16)
      .toUpperCase()
      .padStart(value.width / 4, "0")}`;
  }
  return value.bits.join("");
}
