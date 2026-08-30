import { Button } from "@signal-foundry/ui";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { halfAdderStarName, isStarlarkLang, type CodeLanguage } from "./componentCodeSelectedModel";

export function ComponentCodeStarlarkActions(props: {
  locale: LocaleId;
  language: CodeLanguage;
  onExport: (language: CodeLanguage) => void;
  onRunStarlarkExample: (example: "inverter" | "half_adder") => void;
}) {
  return (
    <div class="flex flex-wrap gap-2">
      <Button
        variant="ghost"
        size="xs"
        class="h-7 px-2 text-[12px]"
        data-code-export
        onClick={() => props.onExport(props.language)}
      >
        {t("status.fullCircuitExport", props.locale)}
      </Button>
      <Show when={isStarlarkLang(props.language)}>
        <Button
          variant="soft"
          size="xs"
          class="h-7 px-2 text-[12px]"
          data-code-run-inverter
          onClick={() => props.onRunStarlarkExample("inverter")}
        >
          {t("rail.runInverterStar", props.locale)}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          class="h-7 px-2 text-[12px]"
          data-code-run-half-adder
          onClick={() => props.onRunStarlarkExample("half_adder")}
        >
          {t("status.runStarlarkNamed", props.locale).replace("{name}", halfAdderStarName())}
        </Button>
      </Show>
    </div>
  );
}
