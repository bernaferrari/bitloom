import { createSignal, For, Show } from "solid-js";
import { Button, SectionLabel, Badge } from "@signal-foundry/ui";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { t, configuredLocale } from "../lib/i18n";
import { CollaborationPanel, type CollaborationPanelProps } from "./CollaborationPanel";


function importClassLabel(c: string, locale: ReturnType<typeof configuredLocale>): string {
  switch (c) {
    case "exact":
      return t("share.classExact", locale);
    case "equivalent":
      return t("share.classEquivalent", locale);
    case "approximated":
      return t("share.classApproximated", locale);
    case "opaque_preserved":
      return t("share.classOpaque", locale);
    case "unsupported":
      return t("share.classUnsupported", locale);
    default:
      return c;
  }
}

function importClassSummary(items: { classification: string }[], locale: ReturnType<typeof configuredLocale>): string {
  const counts = new Map<string, number>();
  for (const it of items) {
    counts.set(it.classification, (counts.get(it.classification) ?? 0) + 1);
  }
  const order = ["exact", "equivalent", "approximated", "opaque_preserved", "unsupported"];
  const parts: string[] = [];
  for (const k of order) {
    const n = counts.get(k);
    if (n) parts.push(`${importClassLabel(k, locale)} ${n}`);
  }
  for (const [k, n] of counts) {
    if (!order.includes(k)) parts.push(`${importClassLabel(k, locale)} ${n}`);
  }
  return parts.join(" · ");
}

export type ShareCardProps = {
  visible?: boolean;
  projectName: string;
  circuitName: string;
  partCount: number;
  wireCount: number;
  onExportPng: () => void;
  onExportSvg?: () => void;
  onExportGit: () => void;
  onExportVhdl: () => void;
  onExportVerilog?: () => void;
  onCopyRemix: () => Promise<void> | void;
  onClose?: () => void;
  /** Web vs desktop — share stays local-first until Steam Cloud exists. */
  offlineHint?: string;
  /** Secure .circ parse → report (never silent drop). */
  onImportCirc?: (file: File) => Promise<ImportReport | null> | ImportReport | null;
  importReport?: ImportReport | null;
  collaboration?: Omit<CollaborationPanelProps, "locale">;
};

export function ShareCard(props: ShareCardProps) {
  const locale = () => configuredLocale();
  const [copied, setCopied] = createSignal<"link" | "remix" | null>(null);
  const [importing, setImporting] = createSignal(false);
  const [importErr, setImportErr] = createSignal<string | null>(null);
  const shareText = () =>
    t("share.cardLine", locale())
      .replace("{project}", props.projectName)
      .replace("{circuit}", props.circuitName)
      .replace("{parts}", String(props.partCount))
      .replace("{wires}", String(props.wireCount));

  async function copy(kind: "link" | "remix", fn: () => Promise<void> | void) {
    await fn();
    setCopied(kind);
    setTimeout(() => setCopied(null), 1600);
  }

  async function onCircPicked(file: File | undefined) {
    if (!file || !props.onImportCirc) return;
    setImportErr(null);
    setImporting(true);
    try {
      await props.onImportCirc(file);
    } catch (e) {
      setImportErr(e instanceof Error ? e.message : String(e));
    } finally {
      setImporting(false);
    }
  }

  return <Show when={props.visible !== false}>
    <div class="cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3" data-share-card role="region" aria-label={t("share.panelAria", locale())}>
      <Show when={props.collaboration}>{(collaboration) =>
        <CollaborationPanel locale={locale()} {...collaboration()} />
      }</Show>
      <div class="rounded-md border border-border bg-card p-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="text-[15px] font-semibold tracking-normal">{props.projectName}</div>
            <div class="mt-0.5 text-[12px] text-muted-foreground">{props.circuitName}</div>
          </div>
          <Badge variant="live">{t("share.badge", locale())}</Badge>
        </div>
        <p class="mt-3 font-mono text-[12px] leading-relaxed text-muted-foreground">{shareText()}</p>
        <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-share-offline-hint>
          {props.offlineHint ?? t("share.localFirst", locale())}
        </p>
        <div
          class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug"
          data-share-tip
        >
          <div class="font-650 opacity-90" data-share-tip-goal>
            {t("share.tipGoal", locale())}
          </div>
          <div class="opacity-85" data-share-tip-blurb>
            {t("share.tipBlurb", locale())}
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-share-support-faq
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("cs:open-support", { detail: { topic: "progress" } }),
              );
            }}
          >
            {t("share.supportFaq", locale())}
          </button>
        </div>
      </div>

      <div>
        <SectionLabel class="mb-1.5">{t("share.quick", locale())}</SectionLabel>
        <div class="flex flex-col gap-1.5">
          <Button
            variant="secondary"
            class="w-full justify-between"
            data-share-copy-card
            onClick={() =>
              copy("link", async () => {
                await navigator.clipboard.writeText(
                  `${shareText()}\n${typeof location !== "undefined" ? location.href : ""}`,
                );
              })
            }
          >
            <span>{t("share.copyCard", locale())}</span>
            <span class="font-mono text-[12px] text-muted-foreground">
              {copied() === "link" ? t("share.copied", locale()) : t("share.fmtTxt", locale())}
            </span>
          </Button>
          <Button
            variant="outline"
            class="w-full justify-between"
            data-share-copy-remix
            onClick={() => copy("remix", props.onCopyRemix)}
          >
            <span>{t("share.copyRemix", locale())}</span>
            <span class="font-mono text-[12px] text-muted-foreground">
              {copied() === "remix" ? t("share.copied", locale()) : t("share.fmtJson", locale())}
            </span>
          </Button>
        </div>
      </div>

      <div>
        <SectionLabel class="mb-1.5">{t("share.export", locale())}</SectionLabel>
        <div class="grid grid-cols-1 gap-1.5">
          <Button variant="outline" class="w-full" data-share-export-png onClick={() => props.onExportPng()}>
            {t("share.png", locale())}
          </Button>
          <Show when={!!props.onExportSvg}>
            <Button
              variant="outline"
              class="w-full"
              data-share-export-svg
              onClick={() => props.onExportSvg?.()}
            >
              {t("share.svg", locale())}
            </Button>
          </Show>
          <Button variant="outline" class="w-full" data-share-export-git onClick={() => props.onExportGit()}>
            {t("share.git", locale())}
          </Button>
          <Button variant="outline" class="w-full" data-share-export-vhdl onClick={() => props.onExportVhdl()}>
            {t("share.vhdl", locale())}
          </Button>
          <Show when={!!props.onExportVerilog}>
            <Button variant="outline" class="w-full" data-share-export-verilog onClick={() => props.onExportVerilog?.()}>
              {t("share.verilog", locale())}
            </Button>
          </Show>
        </div>
      </div>

      <Show when={!!props.onImportCirc}>
        <div data-logisim-import>
          <SectionLabel class="mb-1.5">{t("share.logisim", locale())}</SectionLabel>
          <div class="mb-1.5 text-[12px] leading-snug text-muted-foreground" data-logisim-import-help>
            {t("share.logisimHelp", locale())}
            <p class="mt-1 text-[12px] opacity-85" data-logisim-parity>{t("share.logisimParityNote", locale())}</p>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs mb-1.5 w-full"
            data-logisim-import-support-faq
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
              );
            }}
          >
            {t("share.logisimSupport", locale())}
          </button>
          <label class="cs-btn cs-btn--sm flex w-full cursor-pointer items-center justify-center">
            <span>{importing() ? t("share.scanning", locale()) : t("share.importCirc", locale())}</span>
            <input
              type="file"
              accept=".circ,application/xml,text/xml"
              class="hidden"
              data-logisim-import-input
              disabled={importing()}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                void onCircPicked(f);
              }}
            />
          </label>
          <Show when={importErr()}>
            <div class="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[12px] text-rose-100" data-logisim-import-error>
              {importErr()}
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-logisim-import-error-support-faq
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent("cs:open-support", { detail: { topic: "softlock" } }),
                  );
                }}
              >
                {t("share.logisimSupport", locale())}
              </button>
            </div>
          </Show>
          <Show when={props.importReport}>
            {(r) => (
              <div
                class="mt-2 max-h-48 space-y-1 overflow-auto rounded-lg border border-border/70 bg-background/50 p-2"
                data-logisim-report
                data-logisim-ok={r().ok ? "1" : "0"}
                data-logisim-profile={r().profile}
              >
                <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground" data-logisim-place-count={String(r().placeables?.length ?? 0)}>
                  {t("share.importReport", locale())} · {r().profile} · {r().ok ? t("share.ok", locale()) : t("share.errors", locale())}
                  {r().placeables?.length
                    ? ` · ${t("share.placeCount", locale()).replace("{n}", String(r().placeables.length))}`
                    : ""}
                </div>
                <Show when={r().items.length}>
                  <div class="text-[12px] text-muted-foreground" data-logisim-class-summary>
                    {t("share.classSummary", locale()).replace(
                      "{summary}",
                      importClassSummary(r().items, locale()),
                    )}
                  </div>
                </Show>
                <Show when={r().errors.length}>
                  <For each={r().errors}>
                    {(e) => (
                      <div class="font-mono text-[12px] text-rose-200" data-logisim-error>
                        {t("share.errTag", locale())} {e}
                      </div>
                    )}
                  </For>
                </Show>
                <Show when={r().warnings.length}>
                  <For each={r().warnings}>
                    {(w) => (
                      <div class="font-mono text-[12px] text-amber-100" data-logisim-warning>
                        {t("share.warnTag", locale())} {w}
                      </div>
                    )}
                  </For>
                </Show>
                <For each={r().items}>
                  {(it) => (
                    <div
                      class="flex justify-between gap-2 font-mono text-[12px] text-muted-foreground"
                      data-logisim-item
                      data-logisim-class={it.classification}
                    >
                      <span>
                        {it.kind}:{it.name}
                      </span>
                      <span class="shrink-0 text-foreground/80">{importClassLabel(it.classification, locale())}</span>
                    </div>
                  )}
                </For>
              </div>
            )}
          </Show>
        </div>
      </Show>

      <Show when={typeof navigator !== "undefined" && !!(navigator as Navigator & { share?: unknown }).share}>
        <Button
          variant="soft"
          class="w-full"
          data-share-system
          onClick={async () => {
            try {
              await navigator.share({
                title: props.projectName,
                text: shareText(),
                url: location.href,
              });
            } catch {
              /* cancelled */
            }
          }}
        >
          {t("share.system", locale())}
        </Button>
      </Show>
    </div>
  </Show>;
}
