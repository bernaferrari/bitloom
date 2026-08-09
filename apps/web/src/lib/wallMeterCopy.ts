/** Locale for hierarchy wall HUD chips + stamp coach. */
import type { LocaleId } from "./i18n";
import type { WallBudgetMeter } from "./foundryFloor";

const PT_JOB: Record<string, string> = {
  "Byte ALU production": "Produção ALU byte",
  "Cache compare tile": "Tile de compare de cache",
  "Cache tile job": "Job de tile de cache",
  "Core integration bay": "Baía de integração do núcleo",
  "Core sum bring-up": "Subida (bring-up) da soma do núcleo",
  "Datapath assembly": "Montagem do caminho de dados (datapath)",
  "Datapath stage-1 bay": "Baía caminho de dados estágio-1",
  "Door FSM bay": "Baía FSM de porta",
  "Full-adder cell fab": "Fábrica de célula somador completo",
  "Hold register bay": "Baía de registrador hold (retenção)",
  "JK cell fab": "Fábrica de célula JK",
  "Link bay · ready/valid": "Baía de link · ready/valid",
  "Mux tree assembly": "Montagem da árvore mux",
  "Nibble ALU contract": "Contrato ALU nibble",
  "Nibble adder contract": "Contrato somador nibble",
  "Nibble counter line": "Linha contador nibble",
  "Nibble register bay": "Baía registrador nibble",
  "Register file cell": "Célula de banco de registradores",
  "Sequence detector bay": "Baía detector de sequência",
  "Setup/hold lab": "Lab setup/hold (montagem/retenção)",
  "Shift chain fab": "Fábrica da cadeia de deslocamento",
  "Toggle cell bay": "Baía célula toggle",
  "Traffic controller bay": "Baía controlador de tráfego",
  "Two-bit counter cell": "Célula contador 2 bits",
  "Two-bit shift bay": "Baía shift 2 bits",
  "UART shift bay": "Baía shift UART",
};

export function localizeJobTitle(title: string, locale: LocaleId = "en"): string {
  if (locale === "en") return title;
  return PT_JOB[title] ?? title;
}

function withWallLiving(blurb: string, locale: LocaleId): string {
  if (!blurb) return blurb;
  if (locale === "pt-BR") {
    if (/Dispositivo Vivo/i.test(blurb)) return blurb;
    return `${blurb.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  }
  if (/Living Device/i.test(blurb)) return blurb;
  return `${blurb.replace(/[.\s]+$/, "")} · Living Device`;
}

export function localizeWallMeter(
  meter: WallBudgetMeter,
  locale: LocaleId = "en",
): WallBudgetMeter {
  if (locale === "en") {
    if (!meter.stamp) return meter;
    return {
      ...meter,
      stamp: { ...meter.stamp, blurb: withWallLiving(meter.stamp.blurb, locale) },
    };
  }
  const chips = meter.chips.map((ch) => {
    let label = ch.label;
    if (ch.id === "mod") label = label.replace(/^mod /, "mód ");
    else if (ch.id === "flat") label = label.replace(/^flat /, "plano ");
    else if (ch.id === "inv") label = label.replace(/^chips /, "chips ");
    // delay τ and area A stay symbolic
    return { ...ch, label };
  });
  let stamp = meter.stamp;
  if (stamp) {
    const blurb = stamp.canStamp
      ? `Carimbe ${stamp.need}× chip do inventário — largura é cópia, não redesenho.`
      : `Faça Make Chip de um bit-slice primeiro, depois carimbe ×${stamp.need} para a largura.`;
    stamp = { ...stamp, blurb: withWallLiving(blurb, locale) };
  }
  const next: WallBudgetMeter = {
    ...meter,
    jobTitle: localizeJobTitle(meter.jobTitle, locale),
    chips,
  };
  if (stamp) next.stamp = stamp;
  else delete next.stamp;
  return next;
}
