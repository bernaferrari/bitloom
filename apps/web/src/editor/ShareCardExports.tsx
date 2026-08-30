import { For } from "solid-js";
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
  "share.png" | "share.svg" | "share.git" | "share.vhdl" | "share.verilog" | "share.circ";

export function ShareCardExports(props: ShareCardProps & { locale: LocaleId }) {
  const exports = () =>
    visibleShareExports({
      svg: !!props.onExportSvg,
      verilog: !!props.onExportVerilog,
      circ: !!props.onExportCirc,
    });
  return (
    <div>
      <SectionLabel class="mb-1.5">{t("share.export", props.locale)}</SectionLabel>
      <div class="grid grid-cols-1 gap-1.5">
        <For each={exports()}>
          {(action) => (
            <Button
              variant="outline"
              class="w-full"
              {...shareExportAttr(action.attr)}
              onClick={() => runShareExport(action.kind as ShareExportKind, props)}
            >
              {t(action.labelKey as ShareExportLabelKey, props.locale)}
            </Button>
          )}
        </For>
      </div>
    </div>
  );
}
