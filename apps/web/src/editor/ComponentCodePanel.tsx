import type { YComponent } from "@signal-foundry/collab";
import type { ComponentCodeLang } from "@signal-foundry/hdl";
import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { representationCopy } from "../lib/productModelCopy";
import { REPRESENTATION_MODES, type RepresentationMode } from "../lib/productLenses";
import { CodeView } from "./CodeView";
import { componentDisplayName } from "./labels";

export type CodeLanguage = ComponentCodeLang;

export type ComponentCodePanelProps = {
  locale: LocaleId;
  representationMode: RepresentationMode;
  selected: YComponent | null;
  components: readonly YComponent[];
  language: CodeLanguage;
  code: string;
  onRepresentationModeChange: (mode: RepresentationMode) => void;
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenShare: () => void;
  onCopy: () => void | Promise<void>;
  onLanguageChange: (language: CodeLanguage) => void;
  onExport: (language: CodeLanguage) => void;
  onRunStarlarkExample: (example: "inverter" | "half_adder") => void;
};

export function ComponentCodePanel(props: ComponentCodePanelProps) {
  const representationBlurb = () => {
    const mode = REPRESENTATION_MODES.find((entry) => entry.id === props.representationMode);
    return mode ? representationCopy(mode.id, props.locale, mode).blurb : "";
  };

  return (
    <div class="cs-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-3" data-component-code-panel>
      <div class="cs-rep-mode" title={t("rep.honestyTitle", props.locale)}>
        <span class="cs-rep-mode-kicker">{t("rep.kicker", props.locale)}</span>
        <select class="cs-fig-input" value={props.representationMode} onChange={(event) => props.onRepresentationModeChange(event.currentTarget.value as RepresentationMode)} aria-label={t("props.representation", props.locale)}>
          <For each={REPRESENTATION_MODES}>{(mode) => <option value={mode.id}>{representationCopy(mode.id, props.locale, mode).title}</option>}</For>
        </select>
        <p class="cs-rep-mode-blurb" data-rep-mode-blurb>{representationBlurb()}</p>
        <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-code-support-faq onClick={props.onOpenSupport}>{t("code.supportFaq", props.locale)}</button>
      </div>
      <Show
        when={props.selected}
        fallback={
          <div class="rounded-md border border-border bg-background/40 p-3" data-code-empty>
            <div class="cs-panel-title">{t("chrome.componentCode", props.locale)}</div>
            <p class="mt-1.5 text-[12px] leading-relaxed text-muted-foreground" data-props-empty-hdl>{t("status.propsEmptyHdl", props.locale)}</p>
            <div class="mt-3 flex flex-col gap-1.5">
              <button type="button" class="cs-btn cs-btn--sm w-full" data-code-select-first disabled={props.components.length === 0} onClick={() => props.components[0] && props.onSelectComponent(props.components[0])}>
                {props.components.length ? t("empty.selectFirst", props.locale) : t("empty.boardEmpty", props.locale)}
              </button>
              <button type="button" class="cs-btn cs-btn--sm w-full" data-code-empty-support-faq onClick={props.onOpenSupport}>{t("empty.codeSupport", props.locale)}</button>
              <button type="button" class="cs-btn cs-btn--ghost cs-btn--sm w-full" data-code-open-share onClick={props.onOpenShare}>{t("rail.openShareExports", props.locale)}</button>
            </div>
          </div>
        }
      >
        {(selected) => (
          <>
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="truncate text-[13px] font-semibold tracking-normal">{componentDisplayName(selected())}</div>
                <div class="font-mono text-[12px] text-muted-foreground">{selected().typeId}</div>
              </div>
              <Button variant="ghost" size="xs" class="h-7 shrink-0 px-2 text-[12px]" data-code-copy onClick={props.onCopy}>{t("common.copy", props.locale)}</Button>
            </div>
            <p class="text-[12px] leading-relaxed text-muted-foreground">{t("share.structuralPinView", props.locale)}</p>
            <div class="flex flex-wrap gap-1" role="tablist" aria-label={t("chrome.codeLang", props.locale)}>
              {([ ["vhdl", "VHDL"], ["verilog", "Verilog"], ["starlark", "Starlark"] ] as const).map(([id, label]) => (
                <button type="button" role="tab" class="cs-tab" aria-selected={props.language === id} data-code-language={id} onClick={() => props.onLanguageChange(id)}>{label}</button>
              ))}
            </div>
            <CodeView code={props.code} lang={props.language} class="min-h-[12rem] flex-1" title={t("status.componentCodeSource", props.locale).replace("{name}", componentDisplayName(selected())).replace("{lang}", props.language)} />
            <div class="flex flex-wrap gap-2">
              <Button variant="ghost" size="xs" class="h-7 px-2 text-[12px]" data-code-export onClick={() => props.onExport(props.language)}>{t("status.fullCircuitExport", props.locale)}</Button>
              <Show when={props.language === "starlark"}>
                <Button variant="soft" size="xs" class="h-7 px-2 text-[12px]" data-code-run-inverter onClick={() => props.onRunStarlarkExample("inverter")}>{t("rail.runInverterStar", props.locale)}</Button>
                <Button variant="ghost" size="xs" class="h-7 px-2 text-[12px]" data-code-run-half-adder onClick={() => props.onRunStarlarkExample("half_adder")}>{t("status.runStarlarkNamed", props.locale).replace("{name}", "half_adder.star")}</Button>
              </Show>
            </div>
          </>
        )}
      </Show>
    </div>
  );
}
