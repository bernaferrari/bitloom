import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionPredCoachProps } from "./missionPanelTypes";
import { lockedPredValue } from "./missionPanelModel";
import { reviewPrediction } from "./predictionReview";

export function MissionPredictionReview(
  props: Pick<MissionPredCoachProps, "locale" | "mission" | "prediction" | "predLocal" | "check">,
) {
  const rows = () =>
    reviewPrediction(
      props.mission,
      Object.fromEntries(
        props.mission.outputs.map((output) => [
          output,
          lockedPredValue(output, props.predLocal, props.prediction),
        ]),
      ),
      props.check,
    );
  const feedbackKey = () =>
    rows().some((row) => row.state === "unknown")
      ? "mission.reviewUnknown"
      : rows().some((row) => row.state === "circuit")
        ? "mission.reviewCircuit"
        : rows().some((row) => row.state === "revised")
          ? "mission.reviewRevised"
          : "mission.reviewMatched";
  return (
    <Show when={rows().length > 0}>
      <div class="mt-2" data-pred-review>
        <p class="mb-2 text-[12px] text-muted-foreground">
          {t("mission.reviewInputs", props.locale)}{" "}
          {Object.entries(props.mission.rows[0]!.in)
            .map(([key, value]) => `${key}=${value}`)
            .join(", ")}
        </p>
        <table class="w-full text-left text-[12px]">
          <caption class="mb-1 text-left font-semibold">
            {t("mission.reviewTitle", props.locale)}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t("mission.reviewOutput", props.locale)}</th>
              <th scope="col">{t("mission.reviewPredicted", props.locale)}</th>
              <th scope="col">{t("mission.reviewObserved", props.locale)}</th>
              <th scope="col">{t("mission.reviewExpected", props.locale)}</th>
            </tr>
          </thead>
          <tbody>
            <For each={rows()}>
              {(row) => (
                <tr data-pred-review-state={row.state}>
                  <th scope="row" class="py-1 font-mono">
                    {row.output}
                  </th>
                  <td class="font-mono">{row.predicted}</td>
                  <td class="font-mono" data-pred-observed>
                    {row.observed}
                  </td>
                  <td class="font-mono">{row.expected}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <p class="mt-2 text-[12px] leading-relaxed" role="status" data-pred-review-feedback>
          {t(feedbackKey(), props.locale)}
        </p>
      </div>
    </Show>
  );
}
