import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import {
  labCoachCacheAmatLabel,
  labCoachCacheHitMiss,
  labCoachCacheLineLabel,
  labCoachCacheMissPct,
} from "./labCoachPipeBitsView";
import type { LabCoachCacheViewProps } from "./LabCoachCacheView";

export function LabCoachCacheHeader(p: LabCoachCacheViewProps) {
  const localeId = () => p.locale;
  const snap = () => p.cacheSnap()!;
  return (
    <>
      <div class="mb-0.5 font-650">
        {t("coach.cache", localeId())}
        <span class="cs-chip cs-chip--xs ml-1" data-cache-rate>
          {t("coach.chip.miss", localeId())} {labCoachCacheMissPct(snap().missRate)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-cache-stats>
        <span class="cs-chip cs-chip--xs">
          {t("coach.chip.hit", localeId())} {snap().hits}
        </span>
        <span class="cs-chip cs-chip--xs">
          {t("coach.chip.miss", localeId())} {snap().misses}
        </span>
        <span class="cs-chip cs-chip--xs" data-cache-amat>
          {labCoachCacheAmatLabel(snap().amat)}
        </span>
      </div>
      <Show when={snap().last}>
        <div class="mb-0.5 font-mono text-[12px]" data-cache-last>
          {t("coach.cache.last", localeId())} {t("coach.cache.addr", localeId())}=
          {snap().last!.addr} {t("coach.cache.idx", localeId())}={snap().last!.index}{" "}
          {t("coach.cache.tag", localeId())}={snap().last!.tag}{" "}
          <span data-cache-hitmiss>{p.faceLiving(labCoachCacheHitMiss(snap().last!.hit))}</span>
        </div>
      </Show>
      <div class="mb-1 grid grid-cols-2 gap-0.5 font-mono text-[12px]" data-cache-line-table>
        <For each={snap().lines}>
          {(ln) => (
            <span class="cs-chip cs-chip--xs">
              {labCoachCacheLineLabel(ln.index, ln.valid, ln.tag)}
            </span>
          )}
        </For>
      </div>
      <p class="mb-1 opacity-80" data-cache-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
    </>
  );
}
