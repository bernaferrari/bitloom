import type { NamedVersion } from "@signal-foundry/collab";
import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { componentCopy } from "../lib/componentCopy";
import { t, type LocaleId } from "../lib/i18n";

type StudioDiffPart = { id: string; typeId: string; label: string; x?: number; y?: number };
type StudioDiffMoved = { id: string; typeId: string; from: { x: number; y: number }; to: { x: number; y: number } };

export type StudioCircuitDiff = {
  added: StudioDiffPart[];
  removed: StudioDiffPart[];
  moved: StudioDiffMoved[];
  changed: string[];
  wireAdded: string[];
  wireRemoved: string[];
  summary: string;
};

type VersionHistoryPanelProps = {
  locale: LocaleId;
  name: string;
  versions: readonly NamedVersion[];
  diff: StudioCircuitDiff | null;
  comparedVersionId: string | null;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onOpenSupport: () => void;
  onClearDiff: () => void;
  onCompare: (version: NamedVersion) => void;
  onRestore: (version: NamedVersion) => void;
};

export function VersionHistoryPanel(props: VersionHistoryPanelProps) {
  const componentName = (typeId: string) =>
    componentCopy(typeId, props.locale, { name: typeId.replace(/^C-/, "") }).name || typeId.replace(/^C-/, "");

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-history-panel>
      <div class="space-y-2 border-b border-border p-3">
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("history.title", props.locale)}</div>
        <p class="text-[12px] leading-snug text-muted-foreground" data-history-help>{t("history.help", props.locale)}</p>
        <p class="mb-2 text-[12px] leading-snug text-muted-foreground" data-history-tip>{t("settings.historyTip", props.locale)}</p>
        <button type="button" class="cs-btn cs-btn--xs w-full" data-history-support-faq onClick={props.onOpenSupport}>
          {t("history.supportFaq", props.locale)}
        </button>
        <div class="flex gap-1.5">
          <input
            class="h-8 min-w-0 flex-1 rounded-lg border border-border bg-black/20 px-2.5 text-[12px] outline-none placeholder:text-muted-foreground focus-visible:border-white/15"
            placeholder={t("versions.namePlaceholder", props.locale)}
            value={props.name}
            onInput={(event) => props.onNameChange(event.currentTarget.value)}
            onKeyDown={(event) => event.key === "Enter" && props.onSave()}
          />
          <Button size="sm" class="h-8 shrink-0" onClick={props.onSave}>{t("common.save", props.locale)}</Button>
        </div>
      </div>
      <Show when={props.diff}>
        {(diff) => (
          <div class="border-b border-violet-500/25 bg-violet-500/5 px-3 py-2 text-[12px]" data-version-diff>
            <div class="text-[12px] font-medium uppercase tracking-wide text-violet-200/90">{t("chrome.overlayDiff", props.locale)}</div>
            <div class="mt-0.5 font-medium tracking-normal">{diff().summary}</div>
            <div class="mt-1 max-h-28 space-y-0.5 overflow-auto font-mono text-[12px] text-muted-foreground">
              <For each={diff().added.slice(0, 8)}>{(part) => <div class="text-emerald-400/90">+ {componentName(part.typeId)}{part.label ? ` ${part.label}` : ""}</div>}</For>
              <For each={diff().removed.slice(0, 8)}>{(part) => <div class="text-rose-400/90">− {componentName(part.typeId)}{part.label ? ` ${part.label}` : ""}</div>}</For>
              <For each={diff().moved.slice(0, 8)}>{(part) => <div>↔ {componentName(part.typeId)} ({part.from.x},{part.from.y})→({part.to.x},{part.to.y})</div>}</For>
            </div>
            <Button variant="ghost" size="xs" class="mt-1" onClick={props.onClearDiff}>{t("chrome.clearDiff", props.locale)}</Button>
          </div>
        )}
      </Show>
      <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2">
        <Show when={props.versions.length > 0} fallback={<p class="px-1 py-8 text-center text-[12px] text-muted-foreground">{t("history.empty", props.locale)}</p>}>
          <ul class="flex flex-col gap-1">
            <For each={props.versions}>
              {(version) => (
                <li class="rounded-lg border border-border/80 bg-black/15 px-2.5 py-2 data-[active=true]:border-violet-400/40" data-active={props.comparedVersionId === version.id ? "true" : undefined}>
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <div class="truncate text-[12px] font-medium tracking-normal">{version.name}</div>
                        <span class="shrink-0 rounded bg-white/[0.06] px-1 py-px text-[12px] uppercase tracking-wide text-muted-foreground">{t("versions.kindNamed", props.locale)}</span>
                      </div>
                      <div class="text-[12px] text-muted-foreground">
                        {new Date(version.createdAt).toLocaleString()} · {t("versions.partsWires", props.locale).replace("{parts}", String(version.summary.components)).replace("{wires}", String(version.summary.wires))}
                      </div>
                    </div>
                    <div class="flex shrink-0 flex-col gap-1">
                      <Button variant="ghost" size="xs" data-version-compare={version.id} onClick={() => props.onCompare(version)}>{t("rail.compare", props.locale)}</Button>
                      <Button variant="soft" size="xs" data-version-restore={version.id} onClick={() => props.onRestore(version)}>{t("rail.restore", props.locale)}</Button>
                    </div>
                  </div>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </div>
  );
}
