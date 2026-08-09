
import { t, type LocaleId, type MessageKey } from "./i18n";
import type { VizLens } from "./productLenses";

const TITLE: Partial<Record<VizLens, MessageKey>> = {
  logic_propagation: "lens.logic_propagation.title",
  teaching_electrons: "lens.teaching_electrons.title",
  electron_flow: "lens.teaching_electrons.title",
  power: "lens.power.title",
  instruction_transaction: "lens.instruction_transaction.title",
  conventional_current: "lens.conventional_current.title",
  voltage: "lens.voltage.title",
  electron_flow: "lens.teaching_electrons.title",
};

const LEGEND: Partial<Record<VizLens, MessageKey>> = {
  logic_propagation: "lens.logic_propagation.legend",
  teaching_electrons: "lens.teaching_electrons.legend",
  electron_flow: "lens.teaching_electrons.legend",
  power: "lens.power.legend",
  instruction_transaction: "lens.instruction_transaction.legend",
  conventional_current: "lens.conventional_current.legend",
  voltage: "lens.voltage.legend",
  electron_flow: "lens.teaching_electrons.legend",
};

export function lensTitle(id: VizLens, locale: LocaleId): string {
  return t(TITLE[id] ?? "lens.label", locale);
}

export function lensLegend(id: VizLens, locale: LocaleId): string {
  return t(LEGEND[id] ?? "lens.label", locale);
}
