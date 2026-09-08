import { uiText as t, type LocaleId } from "../lib/i18n";
import { importClassLabel } from "./shareCardCopy";

export const IMPORT_CLASS_ORDER = [
  "exact",
  "equivalent",
  "approximated",
  "opaque_preserved",
  "unsupported",
] as const;

export type ShareExportKind = "png" | "svg" | "git" | "vhdl" | "verilog" | "circ" | "circ-standard";

export type ShareExportAction = {
  kind: ShareExportKind;
  attr: string;
  labelKey: string;
};

const ALWAYS_EXPORTS: readonly ShareExportAction[] = [
  { kind: "png", attr: "data-share-export-png", labelKey: "share.png" },
  { kind: "git", attr: "data-share-export-git", labelKey: "share.git" },
  { kind: "vhdl", attr: "data-share-export-vhdl", labelKey: "share.vhdl" },
];

export function visibleShareExports(opts: {
  svg: boolean;
  verilog: boolean;
  circ?: boolean;
}): ShareExportAction[] {
  const out: ShareExportAction[] = [
    ALWAYS_EXPORTS[0]!,
    ...(opts.svg
      ? [{ kind: "svg" as const, attr: "data-share-export-svg", labelKey: "share.svg" }]
      : []),
    ALWAYS_EXPORTS[1]!,
    ALWAYS_EXPORTS[2]!,
    ...(opts.verilog
      ? [{ kind: "verilog" as const, attr: "data-share-export-verilog", labelKey: "share.verilog" }]
      : []),
    ...(opts.circ
      ? [
          {
            kind: "circ-standard" as const,
            attr: "data-share-export-circ-standard",
            labelKey: "share.circStandard",
          },
          { kind: "circ" as const, attr: "data-share-export-circ", labelKey: "share.circ" },
        ]
      : []),
  ];
  return out;
}

export function shareCardLine(
  projectName: string,
  circuitName: string,
  partCount: number,
  wireCount: number,
  locale: LocaleId,
): string {
  return t("share.cardLine", locale)
    .replace("{project}", projectName)
    .replace("{circuit}", circuitName)
    .replace("{parts}", String(partCount))
    .replace("{wires}", String(wireCount));
}

export function clipboardShareText(cardLine: string, href: string): string {
  return `${cardLine}\n${href}`;
}

export function importClassSummary(
  items: readonly { classification: string }[],
  locale: LocaleId,
): string {
  const counts = new Map<string, number>();
  for (const it of items) {
    counts.set(it.classification, (counts.get(it.classification) ?? 0) + 1);
  }
  const parts: string[] = [];
  for (const k of IMPORT_CLASS_ORDER) {
    const n = counts.get(k);
    if (n) parts.push(`${importClassLabel(k, locale)} ${n}`);
  }
  for (const [k, n] of counts) {
    if (!(IMPORT_CLASS_ORDER as readonly string[]).includes(k)) {
      parts.push(`${importClassLabel(k, locale)} ${n}`);
    }
  }
  return parts.join(" · ");
}

export function importReportHeadline(
  report: {
    ok: boolean;
    profile: string;
    placeables?: readonly unknown[];
  },
  locale: LocaleId,
): string {
  const status = report.ok ? t("share.ok", locale) : t("share.errors", locale);
  const place = report.placeables?.length
    ? ` · ${t("share.placeCount", locale).replace("{n}", String(report.placeables.length))}`
    : "";
  return `${t("share.importReport", locale)} · ${report.profile} · ${status}${place}`;
}

export function importErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function hasSystemShare(nav: { share?: unknown } | undefined): boolean {
  return !!nav?.share;
}

export function pageHref(): string {
  return typeof location !== "undefined" ? location.href : "";
}

export function shareCardVisible(visible: boolean | undefined): boolean {
  return visible !== false;
}

export function shareCopyFlashMs(): number {
  return 1600;
}

export function shareExportAttr(attr: string): Record<string, string> {
  return { [attr]: "" };
}

export function runShareExport(
  kind: ShareExportKind,
  handlers: {
    onExportPng: () => void;
    onExportSvg?: () => void;
    onExportGit: () => void;
    onExportVhdl: () => void;
    onExportVerilog?: () => void;
    onExportCirc?: (format?: "native" | "standard") => string | void;
  },
): string | void {
  if (kind === "png") handlers.onExportPng();
  else if (kind === "svg") handlers.onExportSvg?.();
  else if (kind === "git") handlers.onExportGit();
  else if (kind === "vhdl") handlers.onExportVhdl();
  else if (kind === "verilog") handlers.onExportVerilog?.();
  else if (kind === "circ-standard") return handlers.onExportCirc?.("standard");
  else return handlers.onExportCirc?.();
}
