import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { livingFlag, type LivingDevicePanelProps } from "./livingDevicePanelModel";

export function LivingDeviceActions(props: {
  readonly locale: LocaleId;
  readonly demandLevel: number;
  readonly guide: LivingDevicePanelProps["guide"];
  readonly onEaseDemand: LivingDevicePanelProps["onEaseDemand"];
  readonly onRaiseDemand: LivingDevicePanelProps["onRaiseDemand"];
  readonly onOpenSupport: LivingDevicePanelProps["onOpenSupport"];
}) {
  return (
    <>
      <div class="cs-living-device__actions">
        <button
          type="button"
          class="cs-btn cs-btn--sm"
          data-demand-ease
          aria-label={t("living.demandEaseAria", props.locale)}
          title={
            props.demandLevel <= 0
              ? t("living.demandMinHint", props.locale)
              : t("living.demandEaseAria", props.locale)
          }
          disabled={props.demandLevel <= 0}
          onClick={props.onEaseDemand}
        >
          {t("living.demandEase", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm cs-btn--primary"
          data-demand-raise
          data-demand-raise-maxed={livingFlag(props.demandLevel >= 5)}
          aria-label={t("living.demandRaiseAria", props.locale)}
          title={
            props.demandLevel >= 5
              ? t("living.demandMaxHint", props.locale)
              : t("living.demandRaiseAria", props.locale)
          }
          disabled={props.demandLevel >= 5}
          onClick={props.onRaiseDemand}
        >
          {t("living.demandRaise", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm"
          data-demand-support-faq
          onClick={() => props.onOpenSupport("progress")}
        >
          {t("living.demandSupport", props.locale)}
        </button>
      </div>
      <Show when={props.demandLevel >= 5}>
        <div
          class="mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
          data-demand-max-tip
        >
          <div class="font-650 opacity-90" data-demand-max-tip-goal>
            {t("living.demandMaxHint", props.locale)}
          </div>
          <div class="opacity-85" data-demand-max-tip-blurb>
            {t("living.demandMaxMakeChip", props.locale)}
          </div>
        </div>
      </Show>
      <Show when={props.guide}>
        {(guide) => (
          <div class="cs-living-guide" data-living-guide data-living-guide-kind={guide().kind}>
            <strong>{guide().goal}</strong>
            <span>{guide().blurb}</span>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-living-guide-support-faq
              onClick={() => props.onOpenSupport("progress")}
            >
              {t("living.guideSupport", props.locale)}
            </button>
          </div>
        )}
      </Show>
      <p class="cs-living-device__tip">{t("living.makeChipTip", props.locale)}</p>
    </>
  );
}
