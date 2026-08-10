import type { YComponent } from "@signal-foundry/collab";
import type { ComponentCodeLang } from "@signal-foundry/hdl";
import { Button } from "@signal-foundry/ui";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { CodeView } from "./CodeView";
import { componentDisplayName } from "./labels";

type MobileCodeSheetProps = {
  open: boolean;
  locale: LocaleId;
  selected: YComponent | null;
  language: ComponentCodeLang;
  code: string;
  onClose: () => void;
  onLanguageChange: (language: "vhdl" | "verilog" | "starlark") => void;
  onCopy: () => void | Promise<void>;
};

export function MobileCodeSheet(props: MobileCodeSheetProps) {
  return (
    <Show when={props.open}>
      <div class="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-3 min-[1101px]:hidden" role="dialog" aria-modal="true" aria-label={t("props.componentCode", props.locale)} data-mobile-code-sheet onClick={(event) => event.target === event.currentTarget && props.onClose()}>
        <div class="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-sidebar shadow-2xl">
          <div class="flex h-11 items-center justify-between border-b border-border px-3">
            <div class="text-[13px] font-semibold tracking-normal">{t("chrome.componentCode", props.locale)}</div>
            <Button variant="ghost" size="xs" class="h-7 px-2" data-mobile-code-close onClick={props.onClose}>{t("common.close", props.locale)}</Button>
          </div>
          <div class="cs-scroll min-h-0 flex-1 space-y-2 overflow-auto p-3">
            <Show when={props.selected} fallback={<div class="cs-insp-empty"><div class="cs-insp-empty-title">{t("empty.noPart", props.locale)}</div><p class="cs-insp-empty-body">{t("empty.noPartBody", props.locale)}</p></div>}>
              {(selected) => (
                <>
                  <div class="text-[12px] font-medium">{componentDisplayName(selected())}</div>
                  <p class="text-[12px] text-muted-foreground">{t("rail.structuralPinStub", props.locale)}</p>
                  <div class="flex flex-wrap gap-1" role="tablist" aria-label={t("chrome.codeLang", props.locale)}>
                    {([ ["vhdl", "VHDL"], ["verilog", "Verilog"], ["starlark", "Starlark"] ] as const).map(([id, label]) => <button type="button" role="tab" class="cs-tab" aria-selected={props.language === id} data-mobile-code-language={id} onClick={() => props.onLanguageChange(id)}>{label}</button>)}
                  </div>
                  <CodeView code={props.code} lang={props.language} class="min-h-[10rem]" title={t("status.componentCodeSource", props.locale).replace("{name}", componentDisplayName(selected())).replace("{lang}", props.language)} />
                  <Button size="xs" class="h-8" data-mobile-code-copy onClick={props.onCopy}>{t("common.copy", props.locale)}</Button>
                </>
              )}
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
}

export function MobileCodeLauncher(props: { visible: boolean; locale: LocaleId; onOpen: () => void }) {
  return <Show when={props.visible}><button type="button" data-testid="mobile-code" class="fixed bottom-4 right-4 z-[70] rounded-full border border-border bg-sidebar px-3 py-2 text-[12px] font-medium shadow-lg min-[1101px]:hidden" onClick={props.onOpen}>{t("chrome.mobileCode", props.locale)}</button></Show>;
}
