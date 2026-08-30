import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { DEMO_PROGRAMS, type RunMode } from "../lib/rv32iMini";
import { coreLabModeClass, coreLabProgClass } from "./coreLabPanelModel";

export function CoreLabPanelControls(props: {
  locale: LocaleId;
  progId: string;
  mode: RunMode;
  source: string;
  onPickProgram: (id: string, source: string) => void;
  onMode: (mode: RunMode) => void;
  onSource: (source: string) => void;
  onRun: () => void;
}) {
  return (
    <>
      <div class="flex flex-wrap gap-1" data-core-programs>
        <For each={DEMO_PROGRAMS}>
          {(d) => (
            <button
              type="button"
              class="rounded-md border px-1.5 py-0.5 text-[12px]"
              data-core-prog-id={d.id}
              aria-pressed={props.progId === d.id}
              classList={coreLabProgClass(props.progId === d.id)}
              onClick={() => props.onPickProgram(d.id, d.source)}
            >
              {d.title}
            </button>
          )}
        </For>
      </div>
      <div class="flex gap-1" data-core-modes>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px] font-600"
          data-core-mode-single
          aria-pressed={props.mode === "single"}
          classList={coreLabModeClass(
            props.mode === "single",
            "border-emerald-400/40 bg-emerald-500/10",
          )}
          onClick={() => props.onMode("single")}
        >
          {t("core.modeSingle", props.locale)}
        </button>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px] font-600"
          data-core-mode-pipe5
          aria-pressed={props.mode === "pipe5"}
          classList={coreLabModeClass(
            props.mode === "pipe5",
            "border-amber-400/40 bg-amber-500/10",
          )}
          onClick={() => props.onMode("pipe5")}
        >
          {t("core.modePipe5", props.locale)}
        </button>
      </div>
      <textarea
        class="h-28 w-full resize-y rounded-lg border border-border bg-black/30 p-2 font-mono text-[12px] leading-relaxed outline-none focus-visible:border-violet-400/40"
        spellcheck={false}
        aria-label={t("core.asmAria", props.locale)}
        data-core-source
        value={props.source}
        onInput={(e) => props.onSource(e.currentTarget.value)}
      />
      <button type="button" class="cs-btn cs-btn--sm w-full" data-core-run onClick={props.onRun}>
        {t("core.runProgram", props.locale)}
      </button>
    </>
  );
}
