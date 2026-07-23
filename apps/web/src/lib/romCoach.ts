/**
 * ROM / LUT coach — address → data pure function (MIT memory/FPGA spine).
 * 2-bit address, 1-bit data; default contents implement XOR.
 */

import type { LocaleId } from "./i18n";

export type RomSnap = {
  a: 0 | 1;
  b: 0 | 1;
  addr: number;
  /** length 4, index = AB */
  mem: (0 | 1)[];
  y: 0 | 1;
  blurb: string;
  title: string;
  rows: { addr: number; ab: string; y: 0 | 1; active: boolean }[];
};

/** Default LUT: Y = A XOR B → rows 01 and 10 are 1 */
export function defaultXorRom(): (0 | 1)[] {
  // index AB: 0=00,1=01,2=10,3=11 → XOR ones at 01 and 10
  return [0, 1, 1, 0];
}

export function addrOf(a: 0 | 1, b: 0 | 1): number {
  return ((a << 1) | b) >>> 0;
}

export function buildRomSnap(opts: {
  a: 0 | 1;
  b: 0 | 1;
  mem: (0 | 1)[];
  locale?: LocaleId;
}): RomSnap {
  const pt = opts.locale === "pt-BR";
  const mem = opts.mem.slice(0, 4) as (0 | 1)[];
  while (mem.length < 4) mem.push(0);
  const addr = addrOf(opts.a, opts.b);
  const y = mem[addr] ?? 0;
  const rows = [0, 1, 2, 3].map((i) => ({
    addr: i,
    ab: ((i >> 1) & 1).toString() + (i & 1).toString(),
    y: mem[i]!,
    active: i === addr,
  }));
  const isXor =
    mem[0] === 0 && mem[1] === 1 && mem[2] === 1 && mem[3] === 0;
  let blurb = pt
    ? "ROM/LUT: endereço escolhe a linha; data out é verdade fio no Dispositivo Vivo — fabric FPGA é LUTs."
    : "ROM/LUT: address selects a row; data out is wired truth on Living Device — FPGA fabric is LUTs.";
  if (isXor) {
    blurb = pt
      ? `Addr ${rows[addr]!.ab} → Y=${y} no Dispositivo Vivo. Tabela é A⊕B (1s em 01 e 10).`
      : `Addr ${rows[addr]!.ab} → Y=${y} on Living Device. Table is A⊕B (1s at 01 and 10).`;
  } else {
    blurb = pt
      ? `Addr ${rows[addr]!.ab} → Y=${y} no Dispositivo Vivo. Alterne células para reprogramar a LUT.`
      : `Addr ${rows[addr]!.ab} → Y=${y} on Living Device. Toggle cells to reprogram the LUT.`;
  }
  return {
    a: opts.a,
    b: opts.b,
    addr,
    mem,
    y,
    blurb,
    title: pt ? "ROM · LUT 2→1 · Y" : "ROM · 2→1 LUT · Y",
    rows,
  };
}

export function toggleRomCell(mem: (0 | 1)[], index: number): (0 | 1)[] {
  const next = mem.slice() as (0 | 1)[];
  if (index < 0 || index > 3) return next;
  next[index] = next[index] ? 0 : 1;
  return next;
}

export function isRomCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.rom-lut" ||
    missionId === "sf.code-and" ||
    missionId === "sf.pla-sop"
  ) {
    return true;
  }
  return /rom|lut|code-and/i.test(missionId);
}
