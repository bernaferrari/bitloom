import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CmosCheck } from "../lib/implementationDepth";
import { nextBit } from "./cmosForgeModel";
import {
  forgeCheckClass,
  forgeCheckLine,
  forgeHasInputB,
  forgePinLabel,
  forgeYLabel,
} from "./cmosForgeNetworkModel";

export function CmosForgeNetworkStim(props: {
  locale: LocaleId;
  inputs: readonly string[];
  stimA: "0" | "1";
  stimB: "0" | "1";
  y: string;
  check: CmosCheck | null;
  notes: readonly string[];
  onStimA: (v: "0" | "1") => void;
  onStimB: (v: "0" | "1") => void;
}) {
  return (
    <>
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <span class="text-[12px] text-muted-foreground">{t("cmos.stimulus", props.locale)}</span>
        <button
          type="button"
          class="cs-btn cs-btn--sm font-mono"
          data-cmos-stim-a
          onClick={() => props.onStimA(nextBit(props.stimA))}
        >
          {forgePinLabel("A", props.stimA)}
        </button>
        <Show when={forgeHasInputB(props.inputs)}>
          <button
            type="button"
            class="cs-btn cs-btn--sm font-mono"
            data-cmos-stim-b
            onClick={() => props.onStimB(nextBit(props.stimB))}
          >
            {forgePinLabel("B", props.stimB)}
          </button>
        </Show>
        <span class="font-mono text-[12px] font-600">{forgeYLabel(props.y)}</span>
      </div>
      <Show when={props.check}>
        {(ch) => (
          <div class="mt-2 rounded-lg px-2 py-1.5 text-[12px]" classList={forgeCheckClass(ch().ok)}>
            {forgeCheckLine(ch().ok)}
            <For each={ch().notes}>{(n) => <div class="text-muted-foreground">{n}</div>}</For>
          </div>
        )}
      </Show>
      <ul class="mt-2 list-disc space-y-0.5 pl-4 text-[12px] text-muted-foreground">
        <For each={props.notes}>{(n) => <li>{n}</li>}</For>
      </ul>
    </>
  );
}
