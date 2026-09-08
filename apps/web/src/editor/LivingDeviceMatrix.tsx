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
  readonly limitToOrder?: boolean;
}) {
  const cells = () =>
    props.limitToOrder
      ? props.device.cells.slice(0, props.device.socketsNeeded)
      : props.device.cells;
  const unknown = (cell: LivingDeviceModel["cells"][number]) =>
    Boolean(cell.emitterId && cell.value !== undefined && cell.value !== "0" && cell.value !== "1");
  const summary = () =>
    t("living.matrixSummary", props.locale)
      .replace("{lit}", String(cells().filter((cell) => cell.lit).length))
      .replace(
        "{dark}",
        String(cells().filter((cell) => cell.emitterId && !cell.lit && !unknown(cell)).length),
      )
      .replace("{missing}", String(cells().filter((cell) => !cell.emitterId).length))
      .replace("{unknown}", String(cells().filter(unknown).length));
  return (
    <div
      class="cs-living-matrix"
      data-living-matrix
      role="img"
      aria-label={`${t("living.matrixAria", props.locale)}. ${summary()}`}
      style={{
        "--living-grid": String(
          props.limitToOrder
            ? Math.max(1, Math.min(props.device.grid, Math.ceil(Math.sqrt(cells().length))))
            : props.device.grid,
        ),
      }}
    >
      <For each={cells()}>
        {(cell) => (
          <i
            class={livingCellClass(cell)}
            data-living-cell
            data-lit={livingFlag(cell.lit)}
            data-empty={livingFlag(!cell.emitterId)}
            data-unknown={livingFlag(unknown(cell))}
            aria-hidden="true"
            title={
              unknown(cell)
                ? t("living.pixelUnknown", props.locale)
                : livingCellTitle(
                    cell,
                    t("living.lit", props.locale),
                    t("living.dark", props.locale),
                    t("living.emptySocket", props.locale),
                  )
            }
          >
            {!cell.emitterId ? "+" : unknown(cell) ? "?" : cell.lit ? "1" : "0"}
          </i>
        )}
      </For>
    </div>
  );
}
