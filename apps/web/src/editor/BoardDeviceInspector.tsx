import { For, Show } from "solid-js";
import type { BoardDevice, BoardDocument, BoardIssue } from "@signal-foundry/project-model";
import type { LocaleId } from "../lib/i18n";

export type BoardDeviceFields = {
  deviceId: string;
  xMm: string;
  yMm: string;
  rotationDeg: string;
};

/** Precise placement stays available to keyboard users in every projection. */
export function BoardDeviceInspector(props: {
  board: BoardDocument;
  selected?: BoardDevice | undefined;
  draft?: BoardDeviceFields | undefined;
  locale: LocaleId;
  canMutate: boolean;
  routing: boolean;
  flat: boolean;
  moving: boolean;
  canApply: boolean;
  problems: readonly string[];
  needsRouteReview: boolean;
  disconnectedNets?: readonly string[] | undefined;
  placementIssues?: readonly BoardIssue[] | undefined;
  onSelect: (id: string) => void;
  onField: (field: "xMm" | "yMm" | "rotationDeg", value: string) => void;
  onMove: () => void;
  onApply: () => void;
  onCancel: () => void;
}) {
  const text = (en: string, pt: string) => (props.locale === "pt-BR" ? pt : en);
  const locked = () => !props.canMutate || props.routing;
  return (
    <>
      <Show when={props.selected}>
        {(device) => (
          <section
            class="cs-pcb-route-card"
            aria-label={text("Device placement", "Posicionamento do componente")}
            data-board-device-inspector={device().id}
            data-device-preview={props.draft ? "true" : "false"}
          >
            <strong>
              {text("Reference", "Referência")} · {device().reference}
            </strong>
            <span>
              {props.board.footprints.find((item) => item.id === device().footprintId)?.name}
            </span>
            <span>
              {device().body
                ? `${device().body!.widthMm} × ${device().body!.depthMm} × ${device().body!.heightMm} mm`
                : text(
                    "Package dimensions unavailable.",
                    "Dimensões do encapsulamento não disponíveis.",
                  )}
            </span>
            <Show when={props.draft}>
              <button
                type="button"
                class="cs-pcb-button cs-pcb-primary"
                disabled={locked() || !props.canApply}
                onClick={props.onApply}
              >
                {text("Apply placement", "Aplicar posicionamento")}
              </button>
              <button type="button" class="cs-pcb-button" onClick={props.onCancel}>
                {text("Cancel placement", "Cancelar posicionamento")}
              </button>
            </Show>
            <For each={["xMm", "yMm"] as const}>
              {(field) => (
                <label class="cs-pcb-field">
                  {field === "xMm" ? "X" : "Y"} (mm)
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={`${field === "xMm" ? "X" : "Y"} (mm)`}
                    value={props.draft?.[field] ?? device().positionMm[field === "xMm" ? "x" : "y"]}
                    disabled={locked()}
                    onInput={(event) => props.onField(field, event.currentTarget.value)}
                  />
                </label>
              )}
            </For>
            <label class="cs-pcb-field">
              {text("Rotation", "Rotação")}
              <select
                aria-label={text("Device rotation", "Rotação do componente")}
                value={props.draft?.rotationDeg ?? String(device().rotationDeg)}
                disabled={locked()}
                onChange={(event) => props.onField("rotationDeg", event.currentTarget.value)}
              >
                <For each={[0, 90, 180, 270]}>
                  {(degrees) => <option value={degrees}>{degrees}°</option>}
                </For>
              </select>
            </label>
            <button
              type="button"
              class="cs-pcb-button"
              aria-pressed={props.moving}
              disabled={locked() || !props.flat}
              onClick={props.onMove}
            >
              {text("Move selected device", "Mover componente selecionado")}
            </button>
            <Show when={props.canMutate}>
              <span>
                {props.flat
                  ? props.moving
                    ? text(
                        "Drag the selected device. Preview snaps to 0.25 mm; Apply saves it.",
                        "Arraste o componente selecionado. A prévia alinha em 0,25 mm; Aplicar salva.",
                      )
                    : text(
                        "Use coordinates, or choose Move selected device to drag.",
                        "Use as coordenadas ou escolha Mover componente selecionado para arrastar.",
                      )
                  : text(
                      "Edit coordinates in any view. Switch to 2D to drag a device.",
                      "Edite coordenadas em qualquer vista. Mude para 2D para arrastar um componente.",
                    )}
              </span>
            </Show>
            <Show when={!props.canMutate}>
              <span>
                {text(
                  "Inspecting a read-only board.",
                  "Inspecionando uma placa somente para leitura.",
                )}
              </span>
            </Show>
            <Show when={props.draft}>
              <Show when={props.needsRouteReview}>
                <span data-device-route-review>
                  {text(
                    "Copper stays fixed. Review the affected connections after moving pads.",
                    "O cobre permanece fixo. Revise as conexões afetadas depois de mover os pads.",
                  )}
                </span>
              </Show>
              <For each={props.disconnectedNets}>
                {(name) => (
                  <span data-device-disconnected-net>
                    {text(
                      `${name} needs routing in this preview.`,
                      `${name} precisa de uma rota nesta prévia.`,
                    )}
                  </span>
                )}
              </For>
              <For each={props.problems}>{(problem) => <span role="alert">{problem}</span>}</For>
              <Show when={props.placementIssues}>
                {(issues) => (
                  <details
                    class="cs-pcb-checks"
                    open={!!issues().length}
                    data-device-placement-checks
                  >
                    <summary>
                      {text(
                        "Placement checks (preview)",
                        "Verificações do posicionamento (prévia)",
                      )}{" "}
                      · {issues().length}
                    </summary>
                    <p>
                      {text(
                        "Copper checks are for review. Coordinate and outline problems block placement.",
                        "As verificações de cobre são para revisão. Problemas de coordenadas e contorno impedem o posicionamento.",
                      )}
                    </p>
                    <For each={issues()}>
                      {(issue) => (
                        <p data-placement-issue={issue.code}>
                          <strong>
                            {props.board.nets
                              .filter((net) => issue.netIds.includes(net.id))
                              .map((net) => net.name)
                              .join(" ↔ ")}
                          </strong>
                          <br />
                          {issue.message}
                        </p>
                      )}
                    </For>
                  </details>
                )}
              </Show>
            </Show>
          </section>
        )}
      </Show>
      <details class="cs-pcb-checks" data-board-devices>
        <summary>
          {text("Devices", "Componentes")} · {props.board.devices.length}
        </summary>
        <div class="cs-pcb-nets">
          <For each={props.board.devices}>
            {(device) => (
              <button
                type="button"
                class="cs-pcb-net"
                data-board-device-action={device.id}
                aria-pressed={props.selected?.id === device.id}
                disabled={props.routing || (!!props.draft && props.draft.deviceId !== device.id)}
                onClick={() => props.onSelect(device.id)}
              >
                <span>{device.reference}</span>
                <span>
                  {text(
                    device.side === "top" ? "Top" : "Bottom",
                    device.side === "top" ? "Superior" : "Inferior",
                  )}
                </span>
              </button>
            )}
          </For>
        </div>
      </details>
    </>
  );
}
