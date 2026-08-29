import { stepHandshake } from "../lib/handshakeCoach";
import type { LocaleId } from "../lib/i18n";
import type { RvFunct } from "../lib/rvCoach";
import type { FamilyId } from "../lib/voltageCoach";

export function nextNibble(v: number): number {
  return (v + 1) & 15;
}

export function toggleRvS(funct: RvFunct): RvFunct {
  return ((funct & 1) ^ 1) as RvFunct;
}

export type HandshakeState = {
  valid: boolean;
  ready: boolean;
  transfers: number;
  stallBeats: number;
};

export function handshakeAfterToggle(
  kind: "valid" | "ready" | "beat",
  state: HandshakeState,
  locale: LocaleId,
): HandshakeState & { note: string } {
  const next = {
    valid: kind === "valid" ? !state.valid : state.valid,
    ready: kind === "ready" ? !state.ready : state.ready,
    transfers: state.transfers,
    stallBeats: state.stallBeats,
    locale,
  };
  const r = stepHandshake(next);
  return {
    valid: next.valid,
    ready: next.ready,
    transfers: r.transfers,
    stallBeats: r.stallBeats,
    note: r.note,
  };
}

export function delayFlipA(a: 0 | 1): { a: 0 | 1; t: number; status: string } {
  return { a: a ? 0 : 1, t: 0, status: "A flipped - watch tcd then tpd" };
}

export function nextVoltFamily(f: FamilyId): FamilyId {
  return f === "cmos5" ? "ttl" : "cmos5";
}

export function voltFamilyStatus(f: FamilyId): string {
  return f === "ttl" ? "TTL-like thresholds" : "CMOS 5V thresholds";
}

export function voltageProbeStatus(
  v: number,
  note: string,
  faceLiving: (s: string) => string,
): string {
  return `Vin=${v}V · ${faceLiving(note)}`;
}

export function graySingleBitLabel(singleBit: boolean): string {
  return singleBit ? "1-bit OK" : "multi-bit!";
}
