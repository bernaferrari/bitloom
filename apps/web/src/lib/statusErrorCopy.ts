/** Calm status-bar errors for Steam strangers (no raw stack / exception dumps). */
import type { LocaleId } from "./i18n";
import { uiText as t } from "./i18n";

/** Collapse tool exceptions into a short, locale-safe detail (or empty). */
export function statusErrorDetail(err: unknown, max = 120): string {
  const raw = err instanceof Error ? err.message : err != null ? String(err) : "";
  let s = raw.replace(/\r/g, "").trim();
  if (!s) return "";
  // First line only — drop V8 stacks pasted into message
  s = (s.split("\n")[0] ?? s).trim();
  s = s.replace(/\s+at\s+.*$/i, "").trim();
  // Strip absolute / home-ish paths
  s = s.replace(/(?:\/Users\/|\/home\/|[A-Za-z]:\\)[^\s)]+/g, "");
  s = s.replace(/\s+/g, " ").trim();
  if (s.length > max) s = s.slice(0, max - 1) + "…";
  return s;
}

export function statusToolFailed(
  kind: "starlark" | "fsm" | "bsv" | "svg",
  err: unknown,
  locale: LocaleId,
): string {
  const detail = statusErrorDetail(err);
  if (kind === "svg") {
    if (!detail) return t("status.svgExportFailed", locale);
    return t("status.svgExportFailedMsg", locale).replace("{msg}", detail);
  }
  if (kind === "starlark") {
    return t("status.starlarkError", locale).replace("{err}", detail || "—");
  }
  if (kind === "fsm") {
    return t("status.fsmFailed", locale).replace("{err}", detail || "—");
  }
  return t("status.bsvFailed", locale).replace("{err}", detail || "—");
}
