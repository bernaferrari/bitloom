export type BoardExchangeFile = Readonly<{ fileName: string; content: string }>;

const encoder = new TextEncoder();
const LIMIT = 64 * 1024 * 1024;
const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});
const checksum = (bytes: Uint8Array) => {
  let value = 0xffffffff;
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255]!;
  return (value ^ 0xffffffff) >>> 0;
};

/** One deterministic ZIP keeps the native board, rules and provenance together. */
export function createBoardExchangeZip(files: readonly BoardExchangeFile[]): Blob {
  if (!files.length || files.length > 4096) throw new Error("Invalid exchange file count");
  const seen = new Set<string>();
  let total = 22;
  const entries = files.map(({ fileName, content }) => {
    if (
      !fileName ||
      /[\\:*?"<>|\u0000-\u001f]/.test(fileName) ||
      fileName
        .split("/")
        .some((part) => !part || part === "." || part === ".." || /[. ]$/.test(part)) ||
      seen.has(fileName.toLocaleLowerCase("en-US"))
    )
      throw new Error("Unsafe or duplicate exchange filename");
    seen.add(fileName.toLocaleLowerCase("en-US"));
    if (content.length > LIMIT) throw new Error("Exchange archive exceeds 64 MiB");
    const name = encoder.encode(fileName),
      bytes = encoder.encode(content);
    if (name.length > 65535) throw new Error("Exchange filename is too long");
    total += 30 + name.length + bytes.length + 46 + name.length;
    if (total > LIMIT) throw new Error("Exchange archive exceeds 64 MiB");
    return { name, bytes, crc: checksum(bytes), offset: 0 };
  });
  const output = new Uint8Array(total);
  const view = new DataView(output.buffer);
  let cursor = 0;
  const u16 = (offset: number, value: number) => view.setUint16(cursor + offset, value, true);
  const u32 = (offset: number, value: number) => view.setUint32(cursor + offset, value, true);
  for (const entry of entries) {
    entry.offset = cursor;
    u32(0, 0x04034b50);
    u16(4, 20);
    u16(6, 0x0800);
    u16(12, 0x0021);
    u32(14, entry.crc);
    u32(18, entry.bytes.length);
    u32(22, entry.bytes.length);
    u16(26, entry.name.length);
    output.set(entry.name, cursor + 30);
    output.set(entry.bytes, cursor + 30 + entry.name.length);
    cursor += 30 + entry.name.length + entry.bytes.length;
  }
  const centralOffset = cursor;
  for (const entry of entries) {
    u32(0, 0x02014b50);
    u16(4, 20);
    u16(6, 20);
    u16(8, 0x0800);
    u16(14, 0x0021);
    u32(16, entry.crc);
    u32(20, entry.bytes.length);
    u32(24, entry.bytes.length);
    u16(28, entry.name.length);
    u32(42, entry.offset);
    output.set(entry.name, cursor + 46);
    cursor += 46 + entry.name.length;
  }
  const centralLength = cursor - centralOffset;
  u32(0, 0x06054b50);
  u16(8, entries.length);
  u16(10, entries.length);
  u32(12, centralLength);
  u32(16, centralOffset);
  return new Blob([output.buffer], { type: "application/zip" });
}
