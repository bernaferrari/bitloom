import { mipsCode } from "../game/mipsCodes";

export const bankColors = {
  base: "#21489a",
  face: "#3769cd",
  recess: "#163f90",
  rim: "#6991df",
  rocker: "#fff",
  shadow: "#b9cce6",
  groove: "#d3dce9",
} as const;

// Both renderers show the binary word high bit first, just as in the inspector.
export function constantBankLayout(width: number, bits: number, value: number, field: unknown) {
  const count = Math.max(1, Math.min(32, Math.trunc(bits) || 1));
  const columns = Math.min(8, count);
  const pitch = Math.min(15, (width - 12) / columns);
  const switches = Array.from({ length: count }, (_, i) => {
    const bit = count - i - 1;
    return {
      bit,
      on: (value >>> bit) & 1,
      x: width / 2 + ((i % columns) - (columns - 1) / 2) * pitch,
      y: 26 + Math.floor(i / columns) * 40,
      w: Math.min(pitch - 3, 10),
    };
  });
  return {
    title: mipsCode(field, count, value)?.title ?? "DIP",
    digits: count <= 8 ? String(value) : "0x" + value.toString(16).toUpperCase(),
    switches,
    pitch,
  };
}
