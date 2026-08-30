import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import type { CollapseFailureModel } from "./CollapseFailureToast";

export function CollapseFailureHeader(props: {
  locale: LocaleId;
  model: CollapseFailureModel;
  predictive: boolean;
  hasCheck: boolean;
}) {
  return (
    <>
      <span class="cs-toast-kicker">
        {props.predictive
          ? t("fail.predictFirst", props.locale)
          : props.model.budgetFail || props.model.kind === "budget"
            ? t("fail.overBudget", props.locale)
            : t("fail.bridgeCollapses", props.locale)}
      </span>
      <span class="cs-toast-title">{props.model.title}</span>
      <span class="cs-toast-next">
        {props.predictive
          ? t("fail.predictNext", props.locale)
          : missionCheckMessageCopy(props.model.message ?? undefined, props.locale) ||
            t("fail.rebuild", props.locale)}
      </span>
      <Show when={props.hasCheck && !props.predictive}>
        <span class="cs-toast-budget" data-fail-coach>
          {props.model.coach ||
            missionCheckMessageCopy(props.model.message ?? undefined, props.locale) ||
            t("coach.genericFail", props.locale)}
        </span>
      </Show>
    </>
  );
}
