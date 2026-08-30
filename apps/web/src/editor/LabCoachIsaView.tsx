import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildMicroSnap, nextMicroCase } from "../lib/microCoach";
import { decodeCostKey, isaHeading, uopNounKey } from "./labCoachAluIoView";
import type { LabCoachAluIoPanelsProps } from "./LabCoachAluIoPanels";

export function LabCoachIsaView(p: LabCoachAluIoPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const microSnap = p.microSnap;
  return (
    <Show when={p.tab === "isa" && microSnap()}>
      <div
        class="text-[12px] leading-snug"
        data-isa-coach
        data-micro-coach
        data-isa-case={microSnap()!.caseId}
        data-isa-cost={microSnap()!.decodeCost}
      >
        <div class="mb-0.5 font-650">
          {isaHeading(t("coach.sec.isa", localeId()), p.faceLiving(microSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-isa-cost-chip>
            {t("coach.chip.decode", localeId())}{" "}
            {t(decodeCostKey(microSnap()!.decodeCost), localeId())}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-isa-uop-count>
            {microSnap()!.microOps.length} {t(uopNounKey(microSnap()!.microOps.length), localeId())}
          </span>
        </div>
        <p class="mb-0.5 font-mono" data-isa-x86>
          {t("coach.isa.x86", localeId())}: {microSnap()!.x86Surface}
        </p>
        <div class="mb-0.5" data-isa-uops>
          <For each={microSnap()!.microOps}>
            {(u) => (
              <div class="cs-chip cs-chip--xs mb-0.5 block w-full text-left" data-isa-uop={u.id}>
                {t("coach.isa.uop", localeId())} {u.label} — {p.faceLiving(u.note)}
              </div>
            )}
          </For>
        </div>
        <p class="mb-0.5 opacity-90" data-isa-rv>
          {t("coach.isa.rv", localeId())}: {p.faceLiving(microSnap()!.rvAnalog)}
        </p>
        <p class="mb-0.5 opacity-80" data-isa-blurb>
          {p.faceLiving(microSnap()!.blurb)}
        </p>
        <p class="mb-1 text-[12px] text-sky-100/90" data-isa-takeaway>
          {p.faceLiving(microSnap()!.takeaway)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-isa-next
          onClick={() => {
            const n = nextMicroCase(p.microCase());
            p.setMicroCase(n);
            p.status(buildMicroSnap(n).takeaway);
          }}
        >
          {t("coach.nextCase", localeId())}
        </button>
      </div>
    </Show>
  );
}
