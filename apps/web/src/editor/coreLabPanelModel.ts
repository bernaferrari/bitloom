import type { RunMode } from "../lib/rv32iMini";

export function defaultCoreLabMode(mode: RunMode | undefined): RunMode {
  return mode ?? "single";
}

export function coreLabErrorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export function coreLabMismatchDetail(
  mismatches: readonly { reg: number; want: unknown; got: unknown }[],
): string {
  return mismatches.map((m) => `x${m.reg} want ${m.want} got ${m.got}`).join(", ");
}

export function coreLabPassLooksOk(msg: string): boolean {
  return msg.startsWith("PASS");
}

export function coreLabPassAttr(msg: string): "1" | "0" {
  return coreLabPassLooksOk(msg) ? "1" : "0";
}

export function coreLabProgClass(selected: boolean): {
  "border-violet-400/50 bg-violet-500/15": boolean;
  "border-border/60 text-muted-foreground": boolean;
} {
  return {
    "border-violet-400/50 bg-violet-500/15": selected,
    "border-border/60 text-muted-foreground": !selected,
  };
}

export function coreLabModeClass(on: boolean, onClass: string): Record<string, boolean> {
  return {
    [onClass]: on,
    "border-border/60": !on,
  };
}

export function coreLabRegLabel(i: number, value: unknown): string {
  return `x${i}=${value}`;
}

export function coreLabTraceLine(pc: unknown, asm: string, stallMark: string): string {
  return `[${pc}] ${asm}${stallMark}`;
}

export function coreLabSupportDetail(): { topic: "testStructure" } {
  return { topic: "testStructure" };
}

export const CORE_LAB_REG_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const CORE_LAB_TRACE_TAIL = 8;
