import type { YComponent } from "@signal-foundry/collab";
import { createPackedLogicValue, type PackedLogicValue } from "@signal-foundry/core";

export type MemorySpec = Readonly<{ cells: number; bits: number; writable: boolean }>;
export type MemoryContentsError = Readonly<{
  code: "empty" | "syntax" | "address" | "value" | "duplicate" | "count" | "size";
  line: number;
}>;
export type MemoryContentsResult =
  | Readonly<{ ok: true; words: readonly number[] }>
  | Readonly<{ ok: false; error: MemoryContentsError }>;
export const MEMORY_FILE_MAX_BYTES = 65_536;
type MemoryComponent = Pick<YComponent, "typeId"> & Partial<Pick<YComponent, "code" | "label">>;

export function memorySpec(typeId: string): MemorySpec | null {
  if (typeId === "C-ROM4" || typeId === "C-PLA") return { cells: 4, bits: 1, writable: false };
  if (typeId === "C-RAM8") return { cells: 8, bits: 1, writable: true };
  if (typeId === "C-BUS8-RAM16") return { cells: 16, bits: 8, writable: true };
  return null;
}

/** Addressed hex or Logisim's v2.0 raw format. Missing cells are explicitly zero-filled. */
export function parseMemoryContents(source: string, spec: MemorySpec): MemoryContentsResult {
  const fail = (code: MemoryContentsError["code"], line: number): MemoryContentsResult => ({
    ok: false, error: { code, line },
  });
  if (source.length > MEMORY_FILE_MAX_BYTES) return fail("size", 0);
  const lines = source.split(/\r?\n/).map((text, index) => ({
    text: text.replace(/(?:#|\/\/).*$/, "").trim(), line: index + 1,
  })).filter((entry) => entry.text);
  if (!lines.length) return fail("empty", 0);
  const raw = /^v2\.0\s+raw$/i.test(lines[0]!.text);
  if (raw) lines.shift();
  if (!lines.length) return fail("empty", 0);
  const words = Array<number>(spec.cells).fill(0);
  const seen = new Set<number>();
  let next = 0;
  for (const entry of lines) {
    let tokens: string[];
    if (raw) tokens = entry.text.split(/\s+/);
    else {
      const match = /^(?:0x)?([\da-f]+)\s*:\s*(.+)$/i.exec(entry.text);
      if (!match) return fail("syntax", entry.line);
      next = Number.parseInt(match[1]!, 16);
      if (!Number.isSafeInteger(next) || next >= spec.cells) return fail("address", entry.line);
      tokens = match[2]!.trim().split(/\s+/);
    }
    for (const token of tokens) {
      const match = /^(?:(\d+)\*)?(?:0x)?([\da-f]+)$/i.exec(token);
      if (!match || (!raw && match[1])) return fail("syntax", entry.line);
      const count = match[1] ? Number(match[1]) : 1;
      const value = Number.parseInt(match[2]!, 16);
      if (!Number.isSafeInteger(value) || value >= 2 ** spec.bits) return fail("value", entry.line);
      if (!Number.isSafeInteger(count) || count < 1 || next + count > spec.cells)
        return fail("count", entry.line);
      for (let offset = 0; offset < count; offset++) {
        if (seen.has(next)) return fail("duplicate", entry.line);
        seen.add(next);
        words[next++] = value;
      }
    }
  }
  return { ok: true, words };
}

export function formatMemoryContents(words: readonly number[], spec: MemorySpec): string {
  const digits = Math.ceil(spec.bits / 4);
  return words.map((word, address) =>
    `${address.toString(16).toUpperCase()}: ${word.toString(16).toUpperCase().padStart(digits, "0")}`,
  ).join("\n");
}

export function memoryContentsFor(component: MemoryComponent): readonly number[] {
  const spec = memorySpec(component.typeId);
  if (!spec) return [];
  if (spec.bits === 1) {
    const fallback = spec.writable ? "00000000" : "1010";
    const source = component.code || (spec.writable ? "" : component.label) || fallback;
    return new RegExp(`^[01]{${spec.cells}}$`).test(source)
      ? [...source].map(Number) : [...fallback].map(Number);
  }
  const parsed = parseMemoryContents(component.code ?? "", spec);
  return parsed.ok ? parsed.words : Array<number>(spec.cells).fill(0);
}

export function serializeMemoryContents(words: readonly number[], spec: MemorySpec): string {
  return spec.bits === 1 ? words.join("") : formatMemoryContents(words, spec);
}

export function exportMemoryContents(words: readonly number[], spec: MemorySpec): string {
  const digits = Math.ceil(spec.bits / 4);
  return `v2.0 raw\n${words.map((word) => word.toString(16).toUpperCase().padStart(digits, "0")).join(" ")}\n`;
}

export function packedMemoryInitialContents(component: MemoryComponent): readonly PackedLogicValue[] {
  return memoryContentsFor(component).map((word) =>
    createPackedLogicValue([...word.toString(2).padStart(8, "0")] as ("0" | "1")[]),
  );
}
