/**
 * Lightweight CPI / efficiency score for Core rung factories.
 * Not a cycle-accurate simulator — a teaching HUD.
 */
import type { CpuFactory } from "./cpuFactoriesMulti";
import { factoryById } from "./cpuFactoriesMulti";

export type CpiSnapshot = {
  factoryId: string;
  title: string;
  cpi: number;
  ipc: number;
  label: string;
  hazards: number;
  stages: number;
};

export function detectFactoryOnBoard(labels: string[]): string | null {
  const L = labels.map((x) => x.toUpperCase());
  if (L.some((x) => x === "IF") && L.some((x) => x === "WB") && L.some((x) => x === "EX")) {
    return "rv32i-pipe5";
  }
  if (
    L.some((x) => x === "PC") &&
    (L.some((x) => x.includes("SUM")) || L.some((x) => x === "ALU"))
  ) {
    return "rv32i-single";
  }
  if (L.some((x) => x.includes("RV32") || x.includes("SINGLE"))) return "rv32i-single";
  return null;
}

export function scoreCpi(factoryId: string, opts?: { hazardFlags?: number }): CpiSnapshot | null {
  const f = factoryById(factoryId) as CpuFactory | undefined;
  if (!f?.cpiModel && factoryId === "rv32i-single") {
    return {
      factoryId,
      title: "RV32I single-cycle",
      cpi: 1,
      ipc: 1,
      label: "single-cycle CPI≈1",
      hazards: 0,
      stages: 1,
    };
  }
  const model = f?.cpiModel ?? {
    baseCpi: factoryId.includes("pipe") ? 1.0 : 1,
    hazardPenalty: factoryId.includes("pipe") ? 0.4 : 0,
    label: factoryId,
  };
  const hazards = opts?.hazardFlags ?? (factoryId.includes("pipe") ? 1 : 0);
  const cpi = model.baseCpi + hazards * model.hazardPenalty;
  return {
    factoryId,
    title: f?.title ?? factoryId,
    cpi: Math.round(cpi * 100) / 100,
    ipc: Math.round((1 / cpi) * 100) / 100,
    label: model.label,
    hazards,
    stages: factoryId.includes("pipe") ? 5 : 1,
  };
}
