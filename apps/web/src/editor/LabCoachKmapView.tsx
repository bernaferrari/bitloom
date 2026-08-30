import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { emptyKMap, KMAP_LABELS, paintAorB, toggleKCell } from "../lib/kmapCoach";
import {
  labCoachChipOn,
  labCoachCoveredLabel,
  labCoachHasGroups,
  labCoachKmapCellValue,
  labCoachKmapGroupLabel,
  labCoachKmapSop,
  labCoachKmapTitle,
} from "./labCoachEarlyView";
import type { LabCoachEarlyPanelsProps } from "./LabCoachEarlyPanels";

export function LabCoachKmapView(p: LabCoachEarlyPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const kmapSnap = p.kmapSnap;
  return (
    <Show when={p.tab === "kmap" && kmapSnap()}>
      <div class="text-[12px]" data-kmap-coach>
        <div class="mb-0.5 font-650">
          {p.faceLiving(labCoachKmapTitle(kmapSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-kmap-sop>
            {labCoachKmapSop(kmapSnap()!.sop)}
          </span>
          <Show when={kmapSnap()!.covered}>
            <span class="cs-chip cs-chip--xs ml-1" data-kmap-covered>
              {labCoachCoveredLabel()}
            </span>
          </Show>
        </div>
        <div class="mb-0.5 text-[12px] opacity-70" data-kmap-legend>
          {t("coach.abCellsGray", localeId())}
        </div>
        <div class="mb-1 grid grid-cols-4 gap-0.5" data-kmap-grid>
          <For each={KMAP_LABELS}>
            {(lab) => (
              <button
                type="button"
                class={labCoachChipOn(!!p.kmapCells()[lab.i])}
                data-kmap-cell={lab.i}
                data-kmap-ab={lab.ab}
                onClick={() => p.setKmapCells(toggleKCell(p.kmapCells(), lab.i))}
              >
                <span class="block text-[12px] opacity-70">{lab.ab}</span>
                {labCoachKmapCellValue(!!p.kmapCells()[lab.i])}
              </button>
            )}
          </For>
        </div>
        <Show when={labCoachHasGroups(kmapSnap()!.groups.length)}>
          <div class="mb-1 flex flex-wrap gap-1 text-[12px]" data-kmap-groups>
            <For each={kmapSnap()!.groups}>
              {(g) => (
                <span class="cs-chip cs-chip--xs" data-kmap-group={g.id}>
                  {labCoachKmapGroupLabel(g.term, g.size)}
                </span>
              )}
            </For>
          </div>
        </Show>
        <p class="mb-1 opacity-80" data-kmap-blurb>
          {p.faceLiving(kmapSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-kmap-paint-aorb
          onClick={() => p.setKmapCells(paintAorB())}
        >
          {t("coach.paintAB", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-kmap-clear
          onClick={() => p.setKmapCells(emptyKMap())}
        >
          {t("coach.clear", localeId())}
        </button>
      </div>
    </Show>
  );
}
