import type { IsaSpec } from "./spec";

/** Syntax colours for code in any instruction set: its mnemonics, its registers, numbers, labels. */
export function highlightIsa(spec: IsaSpec) {
  const ops = new Set(spec.ops.map((o) => o.name.toUpperCase()));
  const regs = new Set(spec.registers.map((r) => r.toUpperCase()));
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return (src: string) =>
    src
      .split("\n")
      .map((line) => {
        const at = line.search(/(;|\/\/|\|)/);
        const code = at >= 0 ? line.slice(0, at) : line;
        const comment = at >= 0 ? `<span class="bc-c">${esc(line.slice(at))}</span>` : "";
        const body = esc(code).replace(/(\.?[A-Za-z_][\w.]*)(\s*:)?|(#?-?0x[0-9a-fA-F]+|#?-?0b[01]+|#?-?\b\d+\b)/g, (all, id: string | undefined, colon: string | undefined, num: string | undefined) => {
          if (num) return `<span class="bc-n">${num}</span>`;
          if (!id) return all;
          if (colon) return `<span class="bc-l">${id}</span>${colon}`;
          const up = id.toUpperCase();
          if (ops.has(up)) return `<span class="bc-i">${id}</span>`;
          if (regs.has(up)) return `<span class="bc-r">${id}</span>`;
          if (up === ".WORD") return `<span class="bc-m">${id}</span>`;
          return id;
        });
        return body + comment;
      })
      .join("\n");
}
