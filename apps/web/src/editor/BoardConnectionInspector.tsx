import { createMemo, createSignal, For, Show } from "solid-js";
import type { BoardDocument } from "@signal-foundry/project-model";
import type { LocaleId } from "../lib/i18n";
import {
  boardConnectionInfo,
  type BoardConnectionInfo,
  type BoardInspection,
} from "./boardConnectionInfo";

export function BoardConnectionInspector(props: {
  board: BoardDocument;
  netId: string;
  locale: LocaleId;
  inspection?: BoardInspection | undefined;
  preview?: BoardDocument | undefined;
  onInspectLayers?: (() => void) | undefined;
}) {
  const [expanded, setExpanded] = createSignal(false);
  const text = (en: string, pt: string) => (props.locale === "pt-BR" ? pt : en);
  const mm = (value: number) =>
    value.toLocaleString(props.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    });
  const info = createMemo(() =>
    expanded() ? boardConnectionInfo(props.board, props.netId, props.inspection) : undefined,
  );
  const preview = createMemo(() =>
    expanded() && props.preview ? boardConnectionInfo(props.preview, props.netId) : undefined,
  );
  const viaGroups = createMemo(() => {
    const groups = new Map<string, { via: BoardConnectionInfo["vias"][number]; ids: string[] }>();
    for (const via of info()?.vias ?? []) {
      const key = JSON.stringify([
        via.copperLayerIds,
        via.drillDiameterMm,
        via.padDiameterMm,
        via.spanMm,
      ]);
      const group = groups.get(key);
      if (group) group.ids.push(via.id);
      else groups.set(key, { via, ids: [via.id] });
    }
    return [...groups.values()];
  });
  const islands = (count: number) =>
    text(
      `${count} copper ${count === 1 ? "island" : "islands"}`,
      `${count} ${count === 1 ? "ilha" : "ilhas"} de cobre`,
    );

  return (
    <Show when={props.board.nets.some((net) => net.id === props.netId)}>
      <details
        class="cs-pcb-checks"
        data-board-connection-info
        data-net-id={props.netId}
        onToggle={(event) => setExpanded(event.currentTarget.open)}
      >
        <summary>{text("Connection details", "Detalhes da conexão")}</summary>
        <Show when={info()}>
          {(current) => (
            <div
              data-island-count={current().islands.length}
              data-connected={current().connected ? "true" : "false"}
            >
              <p>
                <strong>{current().name}</strong>
                <br />
                {current().islands.length === 0
                  ? text("No assigned copper yet.", "Ainda não há cobre atribuído.")
                  : `${islands(current().islands.length)} · ${
                      current().connected
                        ? text("connected", "conectada")
                        : text("disconnected", "desconectada")
                    }`}
              </p>
              <Show when={props.onInspectLayers}>
                <button
                  type="button"
                  class="cs-pcb-button"
                  onClick={() => props.onInspectLayers?.()}
                >
                  {text("Inspect layers", "Inspecionar camadas")}
                </button>
              </Show>
              <p>
                {text(
                  "Touching copper forms an island. Plated pads and vias connect the copper layers they span.",
                  "Cobre em contato forma uma ilha. Pads e vias metalizados conectam as camadas de cobre que atravessam.",
                )}
              </p>
              <p>
                <strong>{text("Physical pads", "Pads físicos")}</strong>
                <br />
                {current()
                  .pads.map((pad) => pad.label)
                  .join(" · ") || text("No assigned pads.", "Nenhum pad atribuído.")}
              </p>
              <p>
                <strong>{text("Track length", "Comprimento das trilhas")}</strong> ·{" "}
                {mm(current().trackLengthMm)} mm
              </p>
              <div class="cs-pcb-stackup" data-connection-track-layers>
                <For each={current().layers}>
                  {(layer) => (
                    <div data-copper-layer={layer.id}>
                      <span>{layer.name}</span>
                      <span>{mm(layer.trackLengthMm)} mm</span>
                    </div>
                  )}
                </For>
              </div>
              <p class="cs-pcb-caption">
                {text(
                  "Measured along track centerlines; excludes pads and vertical via barrels.",
                  "Medido pelo centro das trilhas; exclui pads e os cilindros verticais das vias.",
                )}
              </p>
              <p>
                <strong>{text("Plated vias", "Vias metalizadas")}</strong> · {current().vias.length}
              </p>
              <For each={viaGroups()}>
                {({ via, ids }) => (
                  <p data-connection-via={ids.join(",")}>
                    {ids.length} × {via.copperLayerNames.join(" ↔ ")}
                    <br />
                    {text("Drill", "Furo")} ⌀{mm(via.drillDiameterMm)} mm · {text("Pad", "Pad")} ⌀
                    {mm(via.padDiameterMm)} mm
                    <br />
                    {text("Physical span", "Extensão física")} {mm(via.spanMm)} mm
                  </p>
                )}
              </For>
              <Show when={current().issues.some((issue) => issue.code !== "unrouted")}>
                <p>
                  {text(
                    "This connection has board check issues. Review Board checks below.",
                    "Esta conexão tem problemas na verificação da placa. Revise Verificações da placa abaixo.",
                  )}
                </p>
              </Show>
              <Show when={preview()}>
                {(candidate) => (
                  <p data-connection-preview>
                    <strong>{text("Route preview", "Prévia da rota")}</strong>
                    <br />
                    {mm(candidate().trackLengthMm)} mm · {candidate().vias.length}{" "}
                    {text("vias", "vias")} · {islands(candidate().islands.length)}
                    <br />
                    {text(
                      "Saved copper stays unchanged until the route is placed.",
                      "O cobre salvo só muda quando a rota é aplicada.",
                    )}
                  </p>
                )}
              </Show>
            </div>
          )}
        </Show>
      </details>
    </Show>
  );
}
