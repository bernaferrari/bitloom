import { Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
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
  let fileInput: HTMLInputElement | undefined;
  return (
    <div data-logisim-import>
      <SectionLabel>{t("share.logisim", locale())}</SectionLabel>
      <div class="my-1.5 text-xs leading-snug text-muted-foreground" data-logisim-import-help>
        {t("share.logisimHelp", locale())}
        <p class="mt-1 text-xs" data-logisim-parity>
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
      <div class="grid">
        <Button variant="outline" disabled={props.importing} onClick={() => fileInput?.click()}>
          {importCircLabel(props.importing, locale())}
        </Button>
        <input
          ref={(element) => {
            fileInput = element;
          }}
          type="file"
          accept=".circ,application/xml,text/xml"
          class="hidden"
          tabindex={-1}
          data-logisim-import-input
          disabled={props.importing}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            props.onCircPicked(file);
          }}
        />
      </div>
      <Show when={props.importErr}>
        <div
          class="mt-2 rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-1.5 text-xs text-destructive"
          data-logisim-import-error
          role="alert"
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
