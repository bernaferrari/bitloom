import type { Fet } from "../lib/implementationDepth";

export function forgeHeading(title: string): string {
  return `CMOS Forge · ${title}`;
}

export function forgeFetCountLabel(count: number): string {
  return `${count} FETs`;
}

export function forgeFetLine(f: Pick<Fet, "id" | "gate" | "a" | "b">): string {
  return `${f.id}: g=${f.gate} · ${f.a}—${f.b}`;
}

export function forgePinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function forgeYLabel(y: unknown): string {
  return `Y = ${y}`;
}

export function forgeHasInputB(inputs: readonly string[]): boolean {
  return inputs.includes("B");
}

export function forgeCheckClass(ok: boolean): {
  "border border-emerald-500/30 bg-emerald-500/10": boolean;
  "border border-amber-500/30 bg-amber-500/10": boolean;
} {
  return {
    "border border-emerald-500/30 bg-emerald-500/10": ok,
    "border border-amber-500/30 bg-amber-500/10": !ok,
  };
}

export function forgeCheckStatus(ok: boolean): string {
  return ok ? "complementary structure OK" : "issues";
}

export function forgeCheckLine(ok: boolean): string {
  return `Network check: ${forgeCheckStatus(ok)}`;
}

export function cloneFets(fets: readonly Fet[]): Fet[] {
  return fets.map((f) => ({ ...f }));
}
