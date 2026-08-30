import { Show } from "solid-js";
import { SectionLabel } from "@signal-foundry/ui";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { dispatchShareSupport, importCircLabel } from "./shareCardCopy";
import { ShareLogisimReport } from "./ShareLogisimReport";

export function ShareLogisimImport(props: {
  locale: LocaleId;
  importing: boolean;
  importErr: string | null;
  importReport?: ImportReport | null | undefined;
  onCircPicked: (file: File | undefined) => void;
}) {
  const locale = () => props.locale;
  return (
    <div data-logisim-import>
      <SectionLabel class="mb-1.5">{t("share.logisim", locale())}</SectionLabel>
      <div class="mb-1.5 text-[12px] leading-snug text-muted-foreground" data-logisim-import-help>
        {t("share.logisimHelp", locale())}
        <p class="mt-1 text-[12px] opacity-85" data-logisim-parity>
          {t("share.logisimParityNote", locale())}
        </p>
      </div>
      <button
        type="button"
        class="cs-btn cs-btn--xs mb-1.5 w-full"
        data-logisim-import-support-faq
        onClick={() => dispatchShareSupport("hierarchy")}
      >
        {t("share.logisimSupport", locale())}
      </button>
      <label class="cs-btn cs-btn--sm flex w-full cursor-pointer items-center justify-center">
        <span>{importCircLabel(props.importing, locale())}</span>
        <input
          type="file"
          accept=".circ,application/xml,text/xml"
          class="hidden"
          data-logisim-import-input
          disabled={props.importing}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            props.onCircPicked(file);
          }}
        />
      </label>
      <Show when={props.importErr}>
        <div
          class="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[12px] text-rose-100"
          data-logisim-import-error
        >
          {props.importErr}
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-logisim-import-error-support-faq
            onClick={() => dispatchShareSupport("softlock")}
          >
            {t("share.logisimSupport", locale())}
          </button>
        </div>
      </Show>
      <Show when={props.importReport}>
        {(report) => <ShareLogisimReport locale={locale()} report={report()} />}
      </Show>
    </div>
  );
}
