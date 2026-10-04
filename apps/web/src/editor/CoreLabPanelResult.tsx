import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { RunResult } from "../lib/rv32iMini";
import {
  CORE_LAB_REG_IDS,
  CORE_LAB_TRACE_TAIL,
  coreLabPassAttr,
  coreLabPassLooksOk,
  coreLabRegLabel,
  coreLabTraceLine,
} from "./coreLabPanelModel";

export function CoreLabPanelResult(props: {
  locale: LocaleId;
  error: string | null;
  passMsg: string | null;
  result: RunResult | null;
}) {
  return (
    <>
      <Show when={props.error}>
        <div
          class="rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-1.5 text-xs text-destructive"
          data-core-error
        >
          {props.error}
        </div>
      </Show>
      <Show when={props.passMsg}>
        <div
          class="rounded-lg border px-2 py-1.5 font-mono text-xs"
          classList={{
            "border-success/30 bg-success/10 text-success": coreLabPassLooksOk(
              props.passMsg!,
            ),
            "border-warning/30 bg-warning/10 text-warning": !coreLabPassLooksOk(
              props.passMsg!,
            ),
          }}
          data-core-result
          data-core-pass={coreLabPassAttr(props.passMsg!)}
        >
          {props.passMsg}
        </div>
      </Show>
      <Show when={props.result}>
        {(r) => (
          <div
            class="rounded-lg border border-border/60 bg-background/40 p-2 font-mono text-xs"
            data-core-trace
          >
            <div data-core-cpi>
              {t("core.cyclesLine", props.locale)
                .replace("{cycles}", String(r().cycles))
                .replace("{inst}", String(r().instructions))
                .replace("{cpi}", String(r().cpi))
                .replace("{ipc}", String(r().ipc))}
              {r().stalls ? t("core.stalls", props.locale).replace("{n}", String(r().stalls)) : ""}
            </div>
            <div
              class="mt-1 grid grid-cols-4 gap-x-2 gap-y-0.5 text-muted-foreground"
              data-core-regs
            >
              <For each={[...CORE_LAB_REG_IDS]}>
                {(i) => <span data-core-reg={i}>{coreLabRegLabel(i, r().regs[i])}</span>}
              </For>
            </div>
            <div class="mt-1 max-h-16 overflow-auto text-xs text-muted-foreground">
              <For each={r().trace.slice(-CORE_LAB_TRACE_TAIL)}>
                {(tr) => (
                  <div>
                    {coreLabTraceLine(
                      tr.pc,
                      tr.asm,
                      tr.stall ? t("core.stallMark", props.locale) : "",
                    )}
                  </div>
                )}
              </For>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
