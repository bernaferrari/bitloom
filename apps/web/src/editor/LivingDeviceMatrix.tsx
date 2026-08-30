import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  livingCellClass,
  livingCellTitle,
  livingFlag,
  type LivingDeviceModel,
} from "./livingDevicePanelModel";

export function LivingDeviceMatrix(props: {
  readonly locale: LocaleId;
  readonly device: LivingDeviceModel;
}) {
  return (
    <div
      class="cs-living-matrix"
      data-living-matrix
      role="img"
      aria-label={t("living.matrixAria", props.locale)}
      style={{ "--living-grid": String(props.device.grid) }}
    >
      <For each={props.device.cells}>
        {(cell) => (
          <i
            class={livingCellClass(cell)}
            data-living-cell
            data-lit={livingFlag(cell.lit)}
            data-empty={livingFlag(!cell.emitterId)}
            title={livingCellTitle(
              cell,
              t("living.lit", props.locale),
              t("living.dark", props.locale),
              t("living.emptySocket", props.locale),
            )}
          />
        )}
      </For>
    </div>
  );
}
