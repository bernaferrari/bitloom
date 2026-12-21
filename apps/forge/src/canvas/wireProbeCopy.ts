import type { Locale } from "../i18n";

const en = {
  probe: "Probe",
  pin: "Pin value",
  unpin: "Unpin value",
  cycle: "click for the next format",
} as const;

export type WireProbeKey = keyof typeof en;

const pt: Record<WireProbeKey, string> = {
  probe: "Sonda",
  pin: "Fixar valor",
  unpin: "Soltar valor",
  cycle: "clique para o próximo formato",
};

const COPY: Record<Locale, Record<WireProbeKey, string>> = { en, pt, fr: en, hi: en, "zh-TW": en, "zh-CN": en };

export const probeText = (locale: Locale, key: WireProbeKey) => COPY[locale]?.[key] ?? en[key];
