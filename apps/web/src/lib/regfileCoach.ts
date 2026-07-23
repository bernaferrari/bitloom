/**
 * 2/4-slot 1-bit regfile coach — write port + read mux (MIT RF / width spine).
 */

import type { LocaleId } from "./i18n";

export type RegfileWidth = 2 | 4;

export type RegfileSnap = {
  width: RegfileWidth;
  sel: number;
  we: 0 | 1;
  d: 0 | 1;
  slots: (0 | 1)[];
  q: 0 | 1;
  lastOp: string;
  blurb: string;
  title: string;
  selBits: string;
};

export function clampSel(sel: number, width: RegfileWidth): number {
  const m = width - 1;
  return ((sel % width) + width) % width & m;
}

export function emptySlots(width: RegfileWidth): (0 | 1)[] {
  return Array.from({ length: width }, () => 0 as 0 | 1);
}

export function readRegfile(slots: (0 | 1)[], sel: number): 0 | 1 {
  const i = ((sel % slots.length) + slots.length) % slots.length;
  return slots[i] ?? 0;
}

/** Posedge write when WE=1 into slots[sel]. */
export function writeRegfile(
  slots: (0 | 1)[],
  opts: { sel: number; we: 0 | 1; d: 0 | 1 },
): { slots: (0 | 1)[]; wrote: boolean } {
  const next = slots.slice() as (0 | 1)[];
  if (!opts.we) return { slots: next, wrote: false };
  const i = ((opts.sel % next.length) + next.length) % next.length;
  next[i] = opts.d;
  return { slots: next, wrote: true };
}

export function buildRegfileSnap(opts: {
  width: RegfileWidth;
  sel: number;
  we: 0 | 1;
  d: 0 | 1;
  slots: (0 | 1)[];
  lastOp?: string;
  locale?: LocaleId;
}): RegfileSnap {
  const pt = opts.locale === "pt-BR";
  const width = opts.width;
  const sel = clampSel(opts.sel, width);
  const slots =
    opts.slots.length === width
      ? (opts.slots.slice() as (0 | 1)[])
      : emptySlots(width);
  const q = readRegfile(slots, sel);
  const selBits =
    width === 4
      ? `${(sel >> 1) & 1}${sel & 1}`
      : String(sel & 1);
  let blurb =
    width === 4
      ? pt
        ? "SEL1,SEL0 escolhem uma de quatro células 1-bit no Dispositivo Vivo. WE+CLK escreve; Q é mux 4:1."
        : "SEL1,SEL0 pick one of four 1-bit cells on Living Device. WE+CLK writes; Q is a 4:1 read mux."
      : pt
        ? "RF = storage + WE + mux de leitura no Dispositivo Vivo. SEL escolhe slot de Q e de escrita."
        : "RF = storage array + write enable + read mux on Living Device. SEL picks the slot for Q and writes.";
  if (opts.we) {
    blurb = pt
      ? `WE=1 · próxima borda de subida escreve D=${opts.d} no slot ${sel} do Dispositivo Vivo (sel ${selBits}).`
      : `WE=1 · next rising edge writes D=${opts.d} into Living Device slot ${sel} (sel ${selBits}).`;
  } else {
    blurb = pt
      ? `WE=0 · hold. Q=${q} do slot ${sel} no Dispositivo Vivo — leitura por mux, não segunda porta de escrita.`
      : `WE=0 · hold. Q=${q} from Living Device slot ${sel} — mux read, not a second write port.`;
  }
  return {
    width,
    sel,
    we: opts.we,
    d: opts.d,
    slots,
    q,
    lastOp: opts.lastOp ?? "idle",
    blurb,
    title: pt
      ? width === 4
        ? "Regfile 4×1-bit"
        : "Regfile 2×1-bit"
      : width === 4
        ? "4×1-bit regfile"
        : "2×1-bit regfile",
    selBits,
  };
}

export function regfileWidthForMission(
  missionId: string | null | undefined,
): RegfileWidth {
  if (missionId && /reg-w4|w4.*reg|4-slot|4×/i.test(missionId)) return 4;
  return 2;
}

export function isRegfileCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.regfile2" ||
    missionId === "sf.reg-w4" ||
    missionId === "sf.reg-hold"
  ) {
    return true;
  }
  return /regfile|reg-w|reg-hold/i.test(missionId);
}
