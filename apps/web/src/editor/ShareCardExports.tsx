import { For, Show, createSignal } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  runShareExport,
  shareExportAttr,
  type ShareExportKind,
  visibleShareExports,
} from "./shareCardModel";
import type { ShareCardProps } from "./ShareCard";

type ShareExportLabelKey =
  | "share.png"
  | "share.svg"
  | "share.git"
  | "share.vhdl"
  | "share.verilog"
  | "share.circ"
  | "share.circStandard";

export function ShareCardExports(props: ShareCardProps & { locale: LocaleId }) {
  const [feedback, setFeedback] = createSignal("");
  const exports = () =>
    visibleShareExports({
      svg: !!props.onExportSvg,
      verilog: !!props.onExportVerilog,
      circ: !!props.onExportCirc,
    }).filter((action) => action.kind !== "png");
  return (
    <div>
      <SectionLabel>{t("share.export", props.locale)}</SectionLabel>
      <div class="mt-1.5 grid grid-cols-1 gap-1.5">
        <For each={exports()}>
          {(action) => (
            <Button
              variant="outline"
              {...shareExportAttr(action.attr)}
              onClick={() =>
                setFeedback(runShareExport(action.kind as ShareExportKind, props) ?? "")
              }
            >
              {t(action.labelKey as ShareExportLabelKey, props.locale)}
            </Button>
          )}
        </For>
      </div>
      <Show when={feedback()}>
        <p
          class="mt-2 text-xs leading-relaxed text-muted-foreground"
          role="status"
          aria-live="polite"
          data-share-export-feedback
        >
          {feedback()}
        </p>
      </Show>
    </div>
  );
}
