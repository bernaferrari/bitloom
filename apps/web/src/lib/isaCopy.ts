/** Locale overlays for multi-ISA lab families. */
import type { LocaleId } from "./i18n";
import type { IsaFamily } from "./isaLab";

const PT: Record<string, { title?: string; short?: string; blurb: string }> = {
  riscv: {
    title: "RISC-V",
    short: "RV32I",
    blurb: "ISA aberta; path estilo MIT 6.1910. Single-cycle limpo → história de pipeline.",
  },
  arm: {
    title: "ARM",
    short: "AArch32/64",
    blurb: "Modelo mental classe phone: load/store, flags/NZCV, A64 depois.",
  },
  x86: {
    title: "x86",
    short: "IA-32/x64",
    blurb: "Visão CISC de ensino: decode de comprimento variável, micro-ops, legado + long mode.",
  },
  lc3: {
    title: "LC-3",
    short: "LC-3",
    blurb: "ISA de ensino de sequências intro clássicas — computador minúsculo e completo.",
  },
  beta: {
    title: "Beta",
    short: "Beta",
    blurb: "Beta histórico MIT/Jade — mantenha a linhagem viva como skin de lab.",
  },
};

export function isaFamilyCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: Pick<IsaFamily, "title" | "short" | "blurb">,
): { title: string; short: string; blurb: string } {
  const b = { title: base.title, short: base.short, blurb: base.blurb };
  if (locale !== "pt-BR" || !id) return b;
  const o = PT[id];
  if (!o) return b;
  return {
    title: o.title || b.title,
    short: o.short || b.short,
    blurb: o.blurb || b.blurb,
  };
}

export function isaFamilyCoverageIds(): string[] {
  return Object.keys(PT);
}
