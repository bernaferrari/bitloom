import { createMemo, createSignal, For, Show } from "solid-js";
import { ArrowLeft, Check, Layers, Route, Scan, Undo2, Redo2 } from "lucide-solid";
import { createBoardCrossingExample, deriveBoardGeometry, inspectBoard,
  type BoardDocument, type BoardPoint, type ProjectDocument } from "@signal-foundry/project-model";
import { StudioViewSwitcher } from "./StudioViewSwitcher";
import { BoardViewport } from "./BoardViewport";
import { createBoardSession } from "./boardSession";
import { assistBoardRoute, boardRouteCandidate, boardRouteProblems, changeBoardRouteLayer,
  commitBoardRoute, extendBoardRoute, snapBoardPoint, type BoardRouteDraft } from "./boardRouting";
import type { LocaleId } from "../lib/i18n";
import "./boardWorkspace.css";

export default function BoardWorkspace(props: {
  project: () => ProjectDocument; locale: LocaleId; canMutate: boolean; active: boolean;
  onSave: (next: BoardDocument | undefined, previous: BoardDocument | undefined) => boolean;
  onClose: () => void;
}) {
  const text = (en: string, pt: string) => props.locale === "pt-BR" ? pt : en;
  const session = createBoardSession(props.project().boards?.[0], props.onSave, () => props.canMutate);
  const [mode, setMode] = createSignal<"2d" | "2.5d" | "3d">("2d");
  const [activeLayer, setActiveLayer] = createSignal(session.board()?.stackup.find((layer) => layer.kind === "copper")?.id ?? "top");
  const [selectedNet, setSelectedNet] = createSignal("");
  const [exploded, setExploded] = createSignal(false);
  const [fitRevision, setFitRevision] = createSignal(0);
  const [draft, setDraft] = createSignal<BoardRouteDraft>();
  const [cursor, setCursor] = createSignal<BoardPoint>();
  const [routing, setRouting] = createSignal(false);
  const [verticalFirst, setVerticalFirst] = createSignal(false);
  const [message, setMessage] = createSignal("");
  const [assisted, setAssisted] = createSignal(false);
  const report = createMemo(() => session.board() ? inspectBoard(session.board()!) : undefined);
  const selected = () => session.board()?.nets.find((net) => net.id === selectedNet());
  const previewDraft = createMemo(() => {
    const current = draft();
    return current && cursor() && !assisted() ? extendBoardRoute(current, cursor()!, verticalFirst()) : current;
  });
  const problems = createMemo(() => session.board() && previewDraft() ? boardRouteProblems(session.board()!, previewDraft()!) : []);
  const preview = () => session.board() && previewDraft() ? boardRouteCandidate(session.board()!, previewDraft()!) : undefined;
  const cancel = () => { setDraft(undefined); setCursor(undefined); setRouting(false); setAssisted(false); setMessage(""); };
  const saveRoute = (next: BoardRouteDraft) => {
    const board = session.board(); if (!board) return;
    const result = commitBoardRoute(board, next);
    if (!result) { setMessage(text("This route needs more clearance. Adjust the preview before placing it.", "Esta rota precisa de mais espaço. Ajuste a prévia antes de aplicar.")); return; }
    if (session.commit(result)) { cancel(); setMessage(text("Route placed. Undo restores the entire edit.", "Rota aplicada. Desfazer restaura toda a edição.")); }
  };
  const onPoint = (point: BoardPoint, padId?: string) => {
    const board = session.board(); if (!board || !props.canMutate || !routing()) return;
    const pad = padId ? deriveBoardGeometry(board).pads.find((item) => item.id === padId) : undefined;
    const target = pad?.positionMm ?? snapBoardPoint(point);
    if (!draft()) {
      if (!pad?.netId) { setMessage(text("Start at a numbered pad with an assigned net.", "Comece em um pad numerado com uma rede atribuída.")); return; }
      if (!pad.copperLayerIds.includes(activeLayer())) { setMessage(text("Choose a copper layer that contains this pad.", "Escolha uma camada de cobre que contenha este pad.")); return; }
      setSelectedNet(pad.netId); setDraft({ id: crypto.randomUUID(), netId: pad.netId, layerId: activeLayer(), points: [target], tracks: [], vias: [], widthMm: Math.max(0.3, board.rules.minTrackWidthMm) });
      setCursor(target); setMessage(text("Click to add a corner. Click a matching pad to finish. Change layer to preview a via.", "Clique para adicionar um canto. Clique em um pad da mesma rede para terminar. Troque a camada para prever uma via.")); return;
    }
    const current = draft()!;
    if (assisted()) return;
    if (pad && pad.netId !== current.netId) { setMessage(text("That pad belongs to another net. These connections must stay separate.", "Esse pad pertence a outra rede. Essas conexões precisam ficar separadas.")); return; }
    let next = extendBoardRoute(current, target, verticalFirst());
    if (pad && !pad.copperLayerIds.includes(next.layerId)) {
      setMessage(text("Change to a copper layer that contains the target pad.", "Mude para uma camada de cobre que contenha o pad de destino.")); return;
    }
    if (pad && next.points.length + next.tracks.length > 1) saveRoute(next);
    else { setDraft(next); setCursor(target); }
  };
  const changeLayer = (id: string) => {
    if (draft()) {
      if (assisted()) { setMessage(text("Apply or cancel this assisted route first.", "Aplique ou cancele esta rota assistida primeiro.")); return; }
      const atCursor = previewDraft()!; setDraft(changeBoardRouteLayer(atCursor, id)); setCursor(atCursor.points.at(-1));
    }
    setActiveLayer(id);
  };
  const assist = () => {
    const board = session.board(); if (!board || !props.canMutate || !selected()) return;
    if (report()?.connectivity.find((item) => item.netId === selectedNet())?.connected) {
      setMessage(text("This net is already connected. Clear its routing to try another path.", "Esta rede já está conectada. Limpe sua rota para testar outro caminho.")); return;
    }
    const route = assistBoardRoute(board, selectedNet(), activeLayer());
    if (!route) { setMessage(text("No clear route found in this local search. Route manually or choose another layer.", "Nenhuma rota livre encontrada nesta busca local. Trace manualmente ou escolha outra camada.")); return; }
    setDraft(route); setCursor(undefined); setAssisted(true); setRouting(true);
    setMessage(text("Review the copper and vias, then apply. The board is unchanged until you apply.", "Revise o cobre e as vias antes de aplicar. A placa só muda quando você aplica."));
  };
  const clearRoute = () => {
    const board = session.board(); if (!board || !props.canMutate || !selectedNet()) return;
    if ([...board.tracks, ...board.vias].some((item) => item.netId === selectedNet() && item.locked)) {
      setMessage(text("This net contains locked copper.", "Esta rede contém cobre bloqueado.")); return;
    }
    cancel(); session.commit({ ...board, tracks: board.tracks.filter((track) => track.netId !== selectedNet()), vias: board.vias.filter((via) => via.netId !== selectedNet()) });
  };
  return <section ref={(node) => queueMicrotask(() => { if (props.active) node.focus(); })} class="cs-pcb-workspace" tabIndex={-1} aria-label={text("Physical board layout", "Layout físico da placa")} data-pcb-workspace
    data-board-id={session.board()?.id} data-track-count={session.board()?.tracks.length ?? 0} data-via-count={session.board()?.vias.length ?? 0}
    data-board-connected={report()?.connectivity.every((net) => net.connected) ? "true" : "false"}
    onKeyDown={(event) => {
      if (!props.active) return;
      event.stopPropagation();
      if ((event.target as HTMLElement).matches("input,textarea,select")) return;
      if (event.key === "Escape") { event.preventDefault(); if (routing()) cancel(); else props.onClose(); }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") { event.preventDefault(); cancel(); if (event.shiftKey) session.redo(); else session.undo(); }
      if (event.key === " " && routing()) { event.preventDefault(); setVerticalFirst((value) => !value); }
      if (event.key.toLowerCase() === "f") { event.preventDefault(); setFitRevision((value) => value + 1); }
      if (event.key === "Enter" && assisted() && draft()) { event.preventDefault(); saveRoute(draft()!); }
      else if (event.key === "Enter" && draft() && cursor()) { event.preventDefault(); onPoint(cursor()!); }
      if (draft() && cursor() && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault(); const distance = event.shiftKey ? 1 : 0.25;
        setCursor({ x: cursor()!.x + (event.key === "ArrowLeft" ? -distance : event.key === "ArrowRight" ? distance : 0),
          y: cursor()!.y + (event.key === "ArrowUp" ? -distance : event.key === "ArrowDown" ? distance : 0) });
      }
    }}>
    <header class="cs-pcb-header">
      <button type="button" class="cs-pcb-button" onClick={() => { cancel(); props.onClose(); }} aria-label={text("Return to circuit", "Voltar ao circuito")}><ArrowLeft size={16} />{text("Circuit", "Circuito")}</button>
      <div class="cs-pcb-title"><strong>{session.board()?.name ?? text("Board layout", "Layout da placa")}</strong><span>{text("Physical dimensions · mm", "Dimensões físicas · mm")}</span></div>
      <StudioViewSwitcher locale={props.locale} mode={mode()} onChange={setMode} />
      <button type="button" class="cs-pcb-button" disabled={!session.canUndo() || !props.canMutate} aria-label={text("Undo board edit", "Desfazer edição da placa")} onClick={() => { cancel(); session.undo(); }}><Undo2 size={16} /></button>
      <button type="button" class="cs-pcb-button" disabled={!session.canRedo() || !props.canMutate} aria-label={text("Redo board edit", "Refazer edição da placa")} onClick={() => { cancel(); session.redo(); }}><Redo2 size={16} /></button>
    </header>
    <Show when={session.board()} fallback={<div class="cs-pcb-welcome">
      <span class="cs-pcb-eyebrow">{text("From connections to copper", "Das conexões ao cobre")}</span>
      <h2>{text("Give your circuit a physical home.", "Dê ao seu circuito uma forma física.")}</h2>
      <p>{text("Explore a two-layer board. One connection passes underneath another through two plated vias. The same pads, copper, and dimensions appear in every view.", "Explore uma placa de duas camadas. Uma conexão passa por baixo de outra através de duas vias metalizadas. Os mesmos pads, cobre e dimensões aparecem em todas as vistas.")}</p>
      <button type="button" class="cs-pcb-button cs-pcb-primary" disabled={!props.canMutate} onClick={() => session.commit({ ...createBoardCrossingExample(), id: `board-${crypto.randomUUID()}` })}>{text("Open crossing lab", "Abrir laboratório de cruzamentos")}</button>
      <p class="cs-pcb-caption">{text("This example adds a board to this local project. Your schematic remains available through Circuit.", "Este exemplo adiciona uma placa ao projeto local. Seu esquema continua disponível em Circuito.")}</p>
    </div>}>
      {(board) => <div class="cs-pcb-body">
        <aside class="cs-pcb-sidebar">
          <div class="cs-pcb-section-heading"><Layers size={15} /><strong>{text("Copper layers", "Camadas de cobre")}</strong></div>
          <label class="cs-pcb-field">{text("Work on", "Trabalhar em")}<select aria-label={text("Active copper layer", "Camada de cobre ativa")} value={activeLayer()} onChange={(event) => changeLayer(event.currentTarget.value)}>
            <For each={board().stackup.filter((layer) => layer.kind === "copper")}>{(layer) => <option value={layer.id}>{layer.name}</option>}</For>
          </select></label>
          <div class="cs-pcb-stackup"><For each={board().stackup}>{(layer) => <div><span>{layer.name}</span><span>{layer.thicknessMm} mm</span></div>}</For></div>
          <p class="cs-pcb-caption">{deriveBoardGeometry(board()).thicknessMm.toFixed(2)} mm {text("board thickness", "de espessura")}</p>
          <button type="button" class="cs-pcb-button" aria-pressed={exploded()} onClick={() => setExploded((value) => !value)} disabled={mode() === "2d"}>{text("Explode layers", "Separar camadas")}</button>
          <Show when={exploded() && mode() !== "2d"}><p class="cs-pcb-caption">{text("Display spacing only. Actual dimensions stay unchanged.", "Separação apenas visual. As dimensões reais permanecem iguais.")}</p></Show>
          <div class="cs-pcb-section-heading"><Route size={15} /><strong>{text("Connections", "Conexões")}</strong></div>
          <div class="cs-pcb-nets"><For each={board().nets}>{(net) => <button type="button" class="cs-pcb-net" aria-pressed={selectedNet() === net.id} onClick={() => { if (!routing()) setSelectedNet(net.id); }}>
            <span>{net.name}</span><span>{report()?.connectivity.find((item) => item.netId === net.id)?.connected ? <Check size={15} aria-label={text("Connected", "Conectada")} /> : text("Unrouted", "Sem rota")}</span>
          </button>}</For></div>
          <details class="cs-pcb-checks" open={routing()}><summary>{text("Pads", "Pads")} · {deriveBoardGeometry(board()).pads.length}</summary>
            <For each={deriveBoardGeometry(board()).pads}>{(pad) => <button type="button" data-board-pad-action={pad.id}
              onClick={() => { if (routing()) onPoint(pad.positionMm, pad.id); else if (pad.netId) setSelectedNet(pad.netId); }}>
              {board().devices.find((device) => device.id === pad.deviceId)?.reference}.{pad.packagePin} · {board().nets.find((net) => net.id === pad.netId)?.name ?? text("Unassigned", "Sem rede")}
            </button>}</For>
          </details>
          <div class="cs-pcb-actions">
            <button type="button" class="cs-pcb-button" aria-pressed={routing()} disabled={!props.canMutate} onClick={() => { cancel(); setRouting(true); setMessage(text("Click a pad to start routing.", "Clique em um pad para começar a rota.")); }}>{text("Route manually", "Traçar manualmente")}</button>
            <button type="button" class="cs-pcb-button" disabled={!props.canMutate || !selected() || routing()} onClick={assist}>{text("Suggest route", "Sugerir rota")}</button>
            <button type="button" class="cs-pcb-button" disabled={!props.canMutate || !selectedNet() || routing()} onClick={clearRoute}>{text("Clear selected route", "Limpar rota selecionada")}</button>
          </div>
          <Show when={routing()}><div class="cs-pcb-route-card">
            <strong>{selected()?.name ?? text("Choose a pad", "Escolha um pad")}</strong>
            <Show when={assisted()}><button type="button" class="cs-pcb-button cs-pcb-primary" disabled={!!problems().length || !props.canMutate} onClick={() => draft() && saveRoute(draft()!)}>{text("Apply route", "Aplicar rota")}</button></Show>
            <button type="button" class="cs-pcb-button" onClick={cancel}>{text("Cancel route", "Cancelar rota")}</button>
            <Show when={draft()}><span>{previewDraft()!.vias.length} {text("vias in preview", "vias na prévia")}</span></Show>
          </div></Show>
          <details class="cs-pcb-checks"><summary>{text("Board checks", "Verificações da placa")} · {report()?.issues.length ?? 0}</summary>
            <p>{text("Connectivity, shorts, copper clearance, edge clearance, and track width. Package envelopes are approximate; manufacturing checks and exports are still to come.", "Conectividade, curtos, distância entre cobre e bordas e largura das trilhas. Os envelopes dos componentes são aproximados; verificações de fabricação e exportações virão depois.")}</p>
            <For each={report()?.issues}>{(issue) => <button type="button" onClick={() => setSelectedNet(issue.netIds[0] ?? "")}>{issue.message}</button>}</For>
          </details>
          <Show when={deriveBoardGeometry(board()).bodies.some((body) => body.kind === "placeholder")}><p class="cs-pcb-caption">{text("Dashed body: no package dimensions supplied.", "Corpo tracejado: dimensões do encapsulamento não fornecidas.")}</p></Show>
        </aside>
        <div class="cs-pcb-canvas" tabIndex={0} aria-label={text("Board editing surface", "Superfície de edição da placa")}>
          <BoardViewport board={board()} mode={mode()} activeLayerId={activeLayer()} exploded={exploded()} selectedNet={selectedNet()}
            preview={preview()} invalid={!!problems().length} routing={routing()} onPoint={onPoint}
            onCursor={(point) => { if (draft() && !assisted()) setCursor(snapBoardPoint(point)); }}
            onSelectNet={(id) => { if (!routing()) setSelectedNet(id); }} label={text("Copper layout and component assembly", "Layout do cobre e montagem dos componentes")} fitRevision={fitRevision()} />
          <div class="cs-pcb-canvas-tools">
            <button type="button" class="cs-pcb-button" title={text("Fit board (F)", "Enquadrar placa (F)")} onClick={() => setFitRevision((value) => value + 1)}><Scan size={16} /><span>{text("Fit", "Enquadrar")}</span></button>
          </div>
          <div class="cs-pcb-guidance" aria-live="polite" role="status">
            {session.error() ? text("The board could not be saved. Your last saved board is intact. Reload to load the current revision, or free storage and retry.", "Não foi possível salvar a placa. A última versão salva está intacta. Recarregue para carregar a versão atual ou libere espaço e tente novamente.") : (problems()[0] ?? message()) || (mode() === "3d" ? text("Drag to orbit · Shift-drag to pan · Scroll to zoom", "Arraste para orbitar · Shift + arrastar para mover · Role para ampliar") : text("Click a connection to inspect · Drag to pan · Scroll to zoom", "Clique em uma conexão para inspecionar · Arraste para mover · Role para ampliar"))}
            <Show when={routing() && !assisted()}><span>{text("Space changes bend · Arrows move preview · Enter places corner · Escape cancels", "Espaço muda o canto · Setas movem a prévia · Enter posiciona o canto · Esc cancela")}</span></Show>
          </div>
        </div>
      </div>}
    </Show>
  </section>;
}
