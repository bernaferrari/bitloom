import { createSignal } from "solid-js";
import { configuredLocale, uiText as t, type LocaleId } from "../lib/i18n";
import { voltageClassLabel, voltageVinLabel } from "./assessmentPanelCopy";
import {
  voltageClass,
  voltageOut,
  voltageSpec,
  type VoltageSpecName,
} from "./assessmentPanelModel";
import { AssessmentVoltageTip } from "./AssessmentVoltageTip";

export function VoltagePanel() {
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const [v, setV] = createSignal(2.5);
  const [specName, setSpecName] = createSignal<VoltageSpecName>("cmos");
  const spec = () => voltageSpec(specName());
  const cls = () => voltageClass(v(), spec());
  const vout = () => voltageOut(v(), spec());

  return (
    <div
      class="space-y-2 rounded-xl border border-sky-500/25 bg-sky-500/5 p-2.5"
      data-voltage-panel="1"
    >
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-sky-100/90">
        {t("volt.gatehouse", localeId())}
      </div>
      <AssessmentVoltageTip locale={localeId()} />
      <div class="flex gap-2">
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px]"
          classList={{ "bg-muted/50": specName() === "cmos" }}
          onClick={() => setSpecName("cmos")}
        >
          {t("volt.specCmos5", localeId())}
        </button>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px]"
          classList={{ "bg-muted/50": specName() === "ttl" }}
          onClick={() => setSpecName("ttl")}
        >
          {t("volt.specTtlLike", localeId())}
        </button>
      </div>
      <label class="block text-[12px] text-muted-foreground">
        {voltageVinLabel(v(), localeId())}
        <input
          class="mt-1 w-full"
          type="range"
          min="0"
          max="5"
          step="0.05"
          value={v()}
          onInput={(e) => setV(Number(e.currentTarget.value))}
        />
      </label>
      <div class="font-mono text-[12px]">
        class:{" "}
        <span
          classList={{
            "text-emerald-400": cls() !== "invalid",
            "text-amber-300": cls() === "invalid",
          }}
        >
          {voltageClassLabel(cls(), localeId())}
        </span>
        {" · "}
        Vout≈{vout().toFixed(2)}V
      </div>
      <div class="text-[12px] text-muted-foreground">
        VOL≤{spec().volMax} · VIL≤{spec().vilMax} · VIH≥{spec().vihMin} · VOH≥{spec().vohMin}
      </div>
    </div>
  );
}
