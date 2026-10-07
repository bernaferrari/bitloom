import { createEffect, createSignal, For, Show } from "solid-js";
import { ArrowLeft, CircleAlert, Check, Layers, Route, Scan, Undo2, Redo2 } from "lucide-solid";
import type { BoardDocument, ProjectDocument } from "@signal-foundry/project-model";
import { StudioViewSwitcher } from "./StudioViewSwitcher";
import { BoardViewport } from "./BoardViewport";
import { BoardConnectionInspector } from "./BoardConnectionInspector";
import { BoardDeviceInspector } from "./BoardDeviceInspector";
import { BoardExchangeControls } from "./BoardExchangeControls";
import { createBoardWorkspaceModel } from "./boardWorkspaceModel";
import type { LocaleId } from "../lib/i18n";
import "./boardWorkspace.css";

export default function BoardWorkspace(props: {
  project: () => ProjectDocument;
  locale: LocaleId;
  canMutate: boolean;
  active: boolean;
  onSave: (next: BoardDocument | undefined, previous: BoardDocument | undefined) => boolean;
  onClose: () => void;
}) {
  let workspace: HTMLElement | undefined;
  let surface: HTMLDivElement | undefined;
  const [padsExpanded, setPadsExpanded] = createSignal(false);
  const model = createBoardWorkspaceModel({
    project: props.project,
    locale: () => props.locale,
    canMutate: () => props.canMutate,
    save: props.onSave,
  });
  const {
    text,
    board: currentBoard,
    geometry,
    report,
    dimensions,
    selectedNet,
    selected,
    mode,
    activeLayer,
    exploded,
    xray,
    fitRevision,
    routing,
    assisted,
    preview,
    problems,
    metrics,
    hasDraft,
    canPlaceCorner,
  } = model;
  createEffect(() => {
    if (props.active)
      queueMicrotask(() => {
        if (props.active) workspace?.focus();
      });
  });
  return (
    <section
      ref={(node) => {
        workspace = node;
      }}
      class="cs-pcb-workspace"
      tabIndex={-1}
      aria-label={text("Physical board layout", "Layout físico da placa")}
      data-pcb-workspace
      data-board-id={currentBoard()?.id}
      data-track-count={currentBoard()?.tracks.length ?? 0}
      data-via-count={currentBoard()?.vias.length ?? 0}
      data-board-connected={report()?.connectivity.every((net) => net.connected) ? "true" : "false"}
      onKeyDown={(event) => {
        if (!props.active) return;
        event.stopPropagation();
        if (event.key === "Escape" && model.hasDeviceDraft()) {
          event.preventDefault();
          model.cancelDevicePlacement();
          return;
        }
        if ((event.target as HTMLElement).matches("input,textarea,select")) return;
        if (event.key === "Escape") {
          event.preventDefault();
          if (routing()) model.cancelRoute();
          else props.onClose();
        }
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
          event.preventDefault();
          if (event.shiftKey) model.redo();
          else model.undo();
        }
        if (event.ctrlKey && event.key.toLowerCase() === "y") {
          event.preventDefault();
          model.redo();
        }
        // Native buttons and disclosures keep their own Enter, Space, and arrow behavior.
        if ((event.target as HTMLElement).closest("button,a,summary")) return;
        if (
          model.movingDevice() &&
          props.canMutate &&
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
        ) {
          event.preventDefault();
          const distance = event.shiftKey ? 1 : 0.25;
          model.moveDevice(
            event.key === "ArrowLeft" ? -distance : event.key === "ArrowRight" ? distance : 0,
            event.key === "ArrowUp" ? -distance : event.key === "ArrowDown" ? distance : 0,
          );
        }
        if (event.key === " " && routing()) {
          event.preventDefault();
          model.toggleBend();
        }
        if (event.key.toLowerCase() === "f") {
          event.preventDefault();
          model.fitBoard();
        }
        if (event.key === "Enter" && assisted() && hasDraft()) {
          event.preventDefault();
          model.applyRoute();
        } else if (event.key === "Enter" && canPlaceCorner()) {
          event.preventDefault();
          model.placeCursorPoint();
        }
        if (
          canPlaceCorner() &&
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
        ) {
          event.preventDefault();
          const distance = event.shiftKey ? 1 : 0.25;
          model.moveCursor(
            event.key === "ArrowLeft" ? -distance : event.key === "ArrowRight" ? distance : 0,
            event.key === "ArrowUp" ? -distance : event.key === "ArrowDown" ? distance : 0,
          );
        }
      }}
    >
      <header class="cs-pcb-header">
        <button
          type="button"
          class="cs-pcb-button"
          onClick={() => {
            model.cancelRoute();
            model.cancelDevicePlacement();
            props.onClose();
          }}
          aria-label={text("Return to circuit", "Voltar ao circuito")}
        >
          <ArrowLeft size={16} />
          {text("Circuit", "Circuito")}
        </button>
        <div class="cs-pcb-title">
          <strong title={currentBoard()?.name}>
            {currentBoard()?.name ?? text("Board layout", "Layout da placa")}
          </strong>
          <span>{dimensions() || text("Physical dimensions · mm", "Dimensões físicas · mm")}</span>
        </div>
        <StudioViewSwitcher
          locale={props.locale}
          label={text("Board view", "Vista da placa")}
          mode={mode()}
          onChange={model.changeView}
        />
        <button
          type="button"
          class="cs-pcb-button"
          disabled={!model.canUndo() || !props.canMutate}
          aria-label={text("Undo board edit", "Desfazer edição da placa")}
          onClick={model.undo}
        >
          <Undo2 size={16} />
        </button>
        <button
          type="button"
          class="cs-pcb-button"
          disabled={!model.canRedo() || !props.canMutate}
          aria-label={text("Redo board edit", "Refazer edição da placa")}
          onClick={model.redo}
        >
          <Redo2 size={16} />
        </button>
      </header>
      <Show
        when={currentBoard()}
        fallback={
          <div class="cs-pcb-welcome">
            <span class="cs-pcb-eyebrow">
              {text("From connections to copper", "Das conexões ao cobre")}
            </span>
            <h2>{text("Explore physical layout.", "Explore o layout físico.")}</h2>
            <p>
              {text(
                "Open a two-layer example, select a device to move it, then route between its pads. One signal passes underneath another through plated vias. Every view shows the same physical board.",
                "Abra um exemplo de duas camadas, selecione um componente para movê-lo e trace entre seus pads. Um sinal passa por baixo de outro por vias metalizadas. Cada vista mostra a mesma placa física.",
              )}
            </p>
            <button
              type="button"
              class="cs-pcb-button cs-pcb-primary"
              disabled={!props.canMutate}
              onClick={model.openCrossingLab}
            >
              {text("Open crossing lab", "Abrir laboratório de cruzamentos")}
            </button>
            <Show when={model.error()}>
              <p role="alert">
                <CircleAlert size={16} class="text-destructive" />{" "}
                {text(
                  "The board could not be saved. Free browser storage or reload the current project, then try again. Your schematic is intact.",
                  "Não foi possível salvar a placa. Libere espaço no navegador ou recarregue o projeto atual e tente novamente. Seu esquema está intacto.",
                )}
              </p>
            </Show>
            <Show when={!props.canMutate}>
              <p class="cs-pcb-caption">
                {text(
                  "Board creation and routing need an editable local project.",
                  "A criação da placa e o roteamento precisam de um projeto local editável.",
                )}
              </p>
            </Show>
            <p class="cs-pcb-caption">
              {text(
                "This example adds a board to this local project. Your schematic remains available through Circuit.",
                "Este exemplo adiciona uma placa ao projeto local. Seu esquema continua disponível em Circuito.",
              )}
            </p>
          </div>
        }
      >
        {(board) => (
          <div class="cs-pcb-body">
            <aside class="cs-pcb-sidebar">
              <Show when={!model.hasDeviceDraft()}>
                <div class="cs-pcb-actions">
                  <button
                    type="button"
                    class="cs-pcb-button"
                    aria-pressed={routing()}
                    disabled={!props.canMutate}
                    onClick={model.startManualRoute}
                  >
                    {text("Route manually", "Traçar manualmente")}
                  </button>
                  <Show when={selected() && !routing()}>
                    <button
                      type="button"
                      class="cs-pcb-button"
                      disabled={!props.canMutate || !selected() || routing()}
                      onClick={model.suggestRoute}
                    >
                      {text("Suggest route", "Sugerir rota")}
                    </button>
                    <button
                      type="button"
                      class="cs-pcb-button"
                      disabled={!props.canMutate || !selectedNet() || routing()}
                      onClick={model.clearRoute}
                    >
                      {text("Clear selected route", "Limpar rota selecionada")}
                    </button>
                  </Show>
                </div>
                <Show when={routing()}>
                  <div class="cs-pcb-route-card">
                    <strong>{selected()?.name ?? text("Choose a pad", "Escolha um pad")}</strong>
                    <Show when={assisted()}>
                      <button
                        type="button"
                        class="cs-pcb-button cs-pcb-primary"
                        disabled={!!problems().length || !props.canMutate}
                        onClick={model.applyRoute}
                      >
                        {text("Apply route", "Aplicar rota")}
                      </button>
                    </Show>
                    <button type="button" class="cs-pcb-button" onClick={model.cancelRoute}>
                      {text("Cancel route", "Cancelar rota")}
                    </button>
                    <Show when={hasDraft()}>
                      <span>
                        {model.previewViaCount()} {text("vias in preview", "vias na prévia")}
                      </span>
                    </Show>
                  </div>
                </Show>
              </Show>
              <BoardDeviceInspector
                board={board()}
                selected={routing() ? undefined : model.selectedDevice()}
                draft={model.deviceDraft()}
                locale={props.locale}
                canMutate={props.canMutate}
                routing={routing()}
                flat={mode() === "2d"}
                moving={model.movingDevice()}
                canApply={model.canApplyDevicePlacement()}
                problems={model.deviceProblems()}
                needsRouteReview={model.deviceNeedsRouteReview()}
                placementIssues={model.deviceReport()?.issues}
                disconnectedNets={model
                  .deviceReport()
                  ?.connectivity.filter(
                    (connection) =>
                      !connection.connected &&
                      report()?.connectivity.some(
                        (saved) => saved.netId === connection.netId && saved.connected,
                      ),
                  )
                  .map(
                    (connection) =>
                      board().nets.find((net) => net.id === connection.netId)?.name ??
                      connection.netId,
                  )}
                onSelect={model.selectDevice}
                onField={model.updateDeviceField}
                onMove={() => {
                  model.startDeviceMove();
                  if (model.movingDevice()) surface?.focus({ preventScroll: true });
                }}
                onApply={() => {
                  if (model.applyDevicePlacement()) surface?.focus({ preventScroll: true });
                }}
                onCancel={() => {
                  model.cancelDevicePlacement();
                  surface?.focus({ preventScroll: true });
                }}
              />
              <BoardExchangeControls
                board={board()}
                hasPreview={routing() || model.hasDeviceDraft()}
                locale={props.locale}
              />
              <div class="cs-pcb-section-heading">
                <Layers size={15} />
                <strong>{text("Copper layers", "Camadas de cobre")}</strong>
              </div>
              <label class="cs-pcb-field">
                {text("Work on", "Trabalhar em")}
                <select
                  aria-label={text("Active copper layer", "Camada de cobre ativa")}
                  value={activeLayer()}
                  onChange={(event) => model.changeLayer(event.currentTarget.value)}
                >
                  <For each={board().stackup.filter((layer) => layer.kind === "copper")}>
                    {(layer) => <option value={layer.id}>{layer.name}</option>}
                  </For>
                </select>
              </label>
              <details class="cs-pcb-checks">
                <summary>{text("Layer stack", "Pilha de camadas")}</summary>
                <div class="cs-pcb-stackup">
                  <For each={board().stackup}>
                    {(layer) => (
                      <div>
                        <span>
                          <Show when={layer.kind === "copper"}>
                            <i
                              class="cs-pcb-layer-color"
                              aria-hidden="true"
                              style={{
                                "--pcb-layer-color":
                                  layer.kind === "copper"
                                    ? (layer.color ?? "var(--warning)")
                                    : "transparent",
                              }}
                            />
                          </Show>
                          {layer.name}
                        </span>
                        <span>{layer.thicknessMm} mm</span>
                      </div>
                    )}
                  </For>
                </div>
                <p class="cs-pcb-caption">
                  {geometry()!.thicknessMm.toFixed(2)} mm {text("board thickness", "de espessura")}
                </p>
              </details>
              <div class="cs-pcb-layer-actions">
                <button
                  type="button"
                  class="cs-pcb-button"
                  aria-pressed={exploded()}
                  onClick={model.toggleExploded}
                  disabled={mode() === "2d"}
                >
                  {text("Explode layers", "Separar camadas")}
                </button>
                <Show when={mode() !== "2d"}>
                  <button
                    type="button"
                    class="cs-pcb-button"
                    aria-pressed={xray()}
                    onClick={model.toggleXray}
                  >
                    {text("Inspect copper", "Inspecionar cobre")}
                  </button>
                </Show>
              </div>
              <Show when={exploded() && mode() !== "2d"}>
                <p class="cs-pcb-caption">
                  {text(
                    "Display spacing only. Actual dimensions stay unchanged.",
                    "Separação apenas visual. As dimensões reais permanecem iguais.",
                  )}
                </p>
              </Show>
              <div class="cs-pcb-section-heading">
                <Route size={15} />
                <strong>{text("Connections", "Conexões")}</strong>
              </div>
              <div class="cs-pcb-nets">
                <For each={board().nets}>
                  {(net) => (
                    <button
                      type="button"
                      class="cs-pcb-net"
                      aria-pressed={selectedNet() === net.id}
                      onClick={() => model.selectNet(net.id)}
                    >
                      <span>{net.name}</span>
                      <span>
                        {report()?.connectivity.find((item) => item.netId === net.id)?.connected ? (
                          <Check size={15} aria-label={text("Connected", "Conectada")} />
                        ) : (
                          text("Unrouted", "Sem rota")
                        )}
                      </span>
                    </button>
                  )}
                </For>
              </div>
              <Show when={selected()}>
                <p class="cs-pcb-caption">
                  {metrics()!.copperLengthMm.toFixed(2)} mm {text("copper", "de cobre")} ·{" "}
                  {metrics()!.viaCount} {text("vias", "vias")}
                  <Show when={hasDraft()}>
                    <span> · {text("preview", "prévia")}</span>
                  </Show>
                </p>
              </Show>
              <BoardConnectionInspector
                board={board()}
                netId={selectedNet()}
                locale={props.locale}
                inspection={report()}
                preview={routing() ? preview() : undefined}
                onInspectLayers={model.inspectLayers}
              />
              <details
                class="cs-pcb-checks"
                open={routing()}
                onToggle={(event) => setPadsExpanded(event.currentTarget.open)}
              >
                <summary>
                  {text("Pads", "Pads")} · {geometry()!.pads.length}
                </summary>
                <Show when={routing() || padsExpanded()}>
                  <For each={geometry()!.pads}>
                    {(pad) => (
                      <button
                        type="button"
                        data-board-pad-action={pad.id}
                        onClick={() => model.activatePad(pad.id)}
                      >
                        {board().devices.find((device) => device.id === pad.deviceId)?.reference}.
                        {pad.packagePin} ·{" "}
                        {board().nets.find((net) => net.id === pad.netId)?.name ??
                          text("Unassigned", "Sem rede")}
                      </button>
                    )}
                  </For>
                </Show>
              </details>
              <details class="cs-pcb-checks">
                <summary>
                  {model.hasDeviceDraft()
                    ? text("Board checks (saved)", "Verificações da placa (salva)")
                    : text("Board checks", "Verificações da placa")}{" "}
                  · {report()?.issues.length ?? 0}
                </summary>
                <p>
                  {text(
                    "Connectivity, shorts, copper clearance, edge clearance, and track width. Package envelopes are approximate; manufacturing checks and exports are still to come.",
                    "Conectividade, curtos, distância entre cobre e bordas e largura das trilhas. Os envelopes dos componentes são aproximados; verificações de fabricação e exportações virão depois.",
                  )}
                </p>
                <For each={report()?.issues}>
                  {(issue) => (
                    <button type="button" onClick={() => model.inspectIssue(issue.netIds[0] ?? "")}>
                      {issue.message}
                    </button>
                  )}
                </For>
              </details>
              <Show when={geometry()!.bodies.some((body) => body.kind === "placeholder")}>
                <p class="cs-pcb-caption">
                  {text(
                    "Dashed body: no package dimensions supplied.",
                    "Corpo tracejado: dimensões do encapsulamento não fornecidas.",
                  )}
                </p>
              </Show>
            </aside>
            <div
              ref={(node) => {
                surface = node;
              }}
              class="cs-pcb-canvas"
              tabIndex={0}
              aria-label={text("Board editing surface", "Superfície de edição da placa")}
            >
              <BoardViewport
                board={board()}
                mode={mode()}
                activeLayerId={activeLayer()}
                exploded={exploded()}
                xray={xray()}
                selectedNet={selectedNet()}
                preview={preview()}
                invalid={!!problems().length}
                routing={routing()}
                selectedDeviceId={model.selectedDeviceId()}
                movingDevice={model.movingDevice() && props.canMutate}
                onSelectDevice={model.selectDevice}
                onDevicePosition={model.updateDevicePosition}
                onPoint={model.placePoint}
                onCursor={model.updateCursor}
                onSelectNet={model.selectNet}
                label={text(
                  "Copper layout and component assembly",
                  "Layout do cobre e montagem dos componentes",
                )}
                fitRevision={fitRevision()}
              />
              <div class="cs-pcb-canvas-tools">
                <button
                  type="button"
                  class="cs-pcb-button"
                  title={text("Fit board (F)", "Enquadrar placa (F)")}
                  onClick={() => model.fitBoard()}
                >
                  <Scan size={16} />
                  <span>{text("Fit", "Enquadrar")}</span>
                </button>
              </div>
              <div class="cs-pcb-guidance" aria-live="polite" role="status">
                {model.error()
                  ? text(
                      "The board could not be saved. Your last saved board is intact. Reload to load the current revision, or free storage and retry.",
                      "Não foi possível salvar a placa. A última versão salva está intacta. Recarregue para carregar a versão atual ou libere espaço e tente novamente.",
                    )
                  : (problems()[0] ?? (props.canMutate ? model.message() : "")) ||
                    (mode() === "3d"
                      ? text(
                          "Drag to orbit · Shift-drag or two fingers to pan · Scroll or pinch to zoom",
                          "Arraste para orbitar · Shift + arrastar ou dois dedos para mover · Role ou pince para ampliar",
                        )
                      : text(
                          "Click a device or connection to inspect · Drag to pan · Scroll or pinch to zoom",
                          "Clique em um componente ou conexão para inspecionar · Arraste para mover · Role ou pince para ampliar",
                        ))}
                <Show when={routing() && !assisted()}>
                  <span>
                    {text(
                      "Space changes bend · Arrows move preview · Enter places corner · Escape cancels",
                      "Espaço muda o canto · Setas movem a prévia · Enter posiciona o canto · Esc cancela",
                    )}
                  </span>
                </Show>
                <Show when={model.movingDevice() && props.canMutate && mode() === "2d"}>
                  <span>
                    {text(
                      "Drag the selected device · Arrows move 0.25 mm · Shift moves 1 mm · Apply saves · Escape cancels",
                      "Arraste o componente selecionado · Setas movem 0,25 mm · Shift move 1 mm · Aplicar salva · Esc cancela",
                    )}
                  </span>
                </Show>
              </div>
            </div>
          </div>
        )}
      </Show>
    </section>
  );
}
