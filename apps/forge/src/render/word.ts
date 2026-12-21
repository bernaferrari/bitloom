// A circuit word is always a bit pattern. Endianness only determines how
// we serialize that pattern to bytes, never its numerical value.
export function wordBytes(value: number, bits: number, little = false) {
  const n = Math.ceil(bits / 8);
  const word = value & (2 ** bits - 1);
  return Array.from({ length: n }, (_, i) => (word >>> (8 * (little ? i : n - i - 1))) & 255);
}

export function asciiBytes(bytes: number[]) {
  return bytes
    .map((b) =>
      b >= 32 && b < 127
        ? b === 92
          ? "\\\\"
          : String.fromCharCode(b)
        : "\\x" + b.toString(16).toUpperCase().padStart(2, "0"),
    )
    .join("");
}

export function decodeWord(v: number, u: number, bits: number, little = false) {
  bits = Math.max(1, Math.min(32, Math.trunc(bits) || 1));
  const mask = 2 ** bits - 1;
  const word = (v & mask) >>> 0;
  const unknown = u & mask;
  const binary = Array.from({ length: bits }, (_, i) => {
    const shift = bits - i - 1;
    return (unknown >>> shift) & 1 ? "X" : String((word >>> shift) & 1);
  }).join("");
  if (unknown) return { binary, known: false as const };
  const bytes = wordBytes(word, bits, little);
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, word);
  return {
    binary,
    known: true as const,
    unsigned: String(word),
    signed: String(word >= 2 ** (bits - 1) ? word - 2 ** bits : word),
    hex:
      "0x" +
      word
        .toString(16)
        .toUpperCase()
        .padStart(Math.ceil(bits / 4), "0"),
    octal: "0o" + word.toString(8),
    float:
      bits === 32 ? (Object.is(view.getFloat32(0), -0) ? "-0" : String(view.getFloat32(0))) : null,
    ascii: asciiBytes(bytes),
    base64: btoa(String.fromCharCode(...bytes)),
  };
}
