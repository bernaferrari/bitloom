import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { componentCopy } from "../lib/componentCopy";
import { getComponentDef } from "@signal-foundry/components";
import type { YComponent } from "@signal-foundry/collab";

/** Human label for probes and inspector — never expose raw cs_ ids. */
export function componentDisplayName(
  c: Pick<YComponent, "id" | "typeId" | "label">,
  locale: LocaleId = configuredLocale(),
): string {
  if (c.label && !/^cs[_-]/i.test(c.label)) return c.label;
  const def = getComponentDef(c.typeId);
  const baseName = def?.name || c.typeId.replace(/^C-/, "");
  const baseDesc = def?.description || "";
  const copy = componentCopy(c.typeId, locale, { name: baseName, description: baseDesc });
  if (copy?.name && copy.name.trim()) return copy.name;
  return baseName;
}

export function pinSignalName(
  c: Pick<YComponent, "id" | "typeId" | "label">,
  pinId: string,
  locale: LocaleId = configuredLocale(),
): string {
  const base = componentDisplayName(c, locale);
  if (c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT" || c.typeId === "C-CLOCK") return base;
  if (c.typeId === "C-LED") return base;
  return `${base}.${pinId.toUpperCase()}`;
}

export function shortenNodeId(node: string): string {
  return humanizeNode(node);
}

/** Collapse engine node ids to friendly probe names when no map is available. */
export function humanizeNode(node: string, locale: LocaleId = configuredLocale()): string {
  if (!node) return t("labels.signal", locale);
  if (!node.includes("cs_") && !node.startsWith("n_")) {
    const tail = node.includes(".") ? node.split(".").slice(-2).join(".") : node;
    return tail.length > 18 ? `${tail.slice(0, 16)}…` : tail;
  }
  const parts = node.split(".");
  const pin = parts.length > 1 ? parts[parts.length - 1]! : "";
  const pinLabel = pin ? pin.toUpperCase() : "OUT";
  if (pin && !/^cs[_-]/i.test(pin) && pin.length <= 8) {
    return t("labels.netPin", locale).replace("{pin}", pinLabel);
  }
  return t("labels.netPin", locale).replace("{pin}", pinLabel);
}

/** Rewrite any free-form explanation so raw component ids never reach the UI. */
export function humanizeExplainText(
  text: string,
  names: Record<string, string> = {},
  locale: LocaleId = configuredLocale(),
): string {
  let out = text;
  const keys = Object.keys(names).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const pretty = names[k];
    if (!pretty) continue;
    out = out.split(k).join(pretty);
  }
  const part = locale === "pt-BR" ? "peça" : "part";
  const net = locale === "pt-BR" ? "net" : "net"; // net stays technical loanword
  out = out.replace(/\bcs[_-][a-z0-9]+\b/gi, part);
  out = out.replace(/\bn_[a-z0-9]+\b/gi, net);
  // If a prior EN pass left bare "part" tokens beside PT prose, normalize in pt-BR.
  if (locale === "pt-BR") {
    out = out.replace(/\bpart\b/g, "peça");
  }
  // Why panel: keep stranger factory vocabulary on causal chains.
  const causal =
    /\b(drives?|driven|high|low|pulls?|asserts?|from|gate|net|peça|excita|alto|baixo|aciona)\b/i.test(
      out,
    );
  if (causal) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out)) {
        out = `${out.replace(/[.\s]+$/, "")} · no Dispositivo Vivo`;
      }
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · on Living Device`;
    }
  }
  return out;
}
