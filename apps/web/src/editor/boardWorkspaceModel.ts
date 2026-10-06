import { createMemo, createSignal } from "solid-js";
import {
  createBoardCrossingExample,
  deriveBoardGeometry,
  inspectBoard,
  type BoardDocument,
  type BoardPoint,
  type ProjectDocument,
} from "@signal-foundry/project-model";
import { createBoardSession } from "./boardSession";
import {
  assistBoardRoute,
  boardRouteCandidate,
  boardRouteMetrics,
  boardRouteProblems,
  changeBoardRouteLayer,
  commitBoardRoute,
  extendBoardRoute,
  snapBoardPoint,
  type BoardRouteDraft,
} from "./boardRouting";
import type { LocaleId } from "../lib/i18n";

type BoardViewMode = "2d" | "2.5d" | "3d";

export interface BoardWorkspaceModelOptions {
  project: () => ProjectDocument;
  locale: () => LocaleId;
  canMutate: () => boolean;
  save: (next: BoardDocument | undefined, expected: BoardDocument | undefined) => boolean;
}

/** Owns physical editing intents; drafts remain private until a complete route persists. */
export function createBoardWorkspaceModel(options: BoardWorkspaceModelOptions) {
  const text = (en: string, pt: string) => (options.locale() === "pt-BR" ? pt : en);
  const session = createBoardSession(
    options.project().boards?.[0],
    options.save,
    options.canMutate,
  );
  const [mode, setMode] = createSignal<BoardViewMode>("2d");
  const [activeLayer, setActiveLayer] = createSignal(
    session.board()?.stackup.find((layer) => layer.kind === "copper")?.id ?? "top",
  );
  const [selectedNet, setSelectedNet] = createSignal("");
  const [exploded, setExploded] = createSignal(false);
  const [xray, setXray] = createSignal(false);
  const [fitRevision, setFitRevision] = createSignal(0);
  const [draft, setDraft] = createSignal<BoardRouteDraft>();
  const [cursor, setCursor] = createSignal<BoardPoint>();
  const [routing, setRouting] = createSignal(false);
  const [verticalFirst, setVerticalFirst] = createSignal(false);
  const [message, setMessage] = createSignal("");
  const [assisted, setAssisted] = createSignal(false);
  const geometry = createMemo(() => {
    const board = session.board();
    return board ? deriveBoardGeometry(board) : undefined;
  });
  const report = createMemo(() => {
    const board = session.board();
    return board ? inspectBoard(board) : undefined;
  });
  const dimensions = createMemo(() => {
    const board = session.board(),
      physical = geometry();
    if (!board || !physical) return "";
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const point of board.outlineMm) {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
    }
    return `${(maxX - minX).toFixed(1)} × ${(maxY - minY).toFixed(1)} mm · ${physical.thicknessMm.toFixed(2)} mm ${text("thick", "de espessura")}`;
  });
  const selected = () => session.board()?.nets.find((net) => net.id === selectedNet());
  const previewDraft = createMemo(() => {
    const current = draft(),
      point = cursor();
    return current && point && !assisted()
      ? extendBoardRoute(current, point, verticalFirst())
      : current;
  });
  const problems = createMemo(() => {
    const board = session.board(),
      route = previewDraft();
    return board && route ? boardRouteProblems(board, route) : [];
  });
  const preview = createMemo(() => {
    const board = session.board(),
      route = previewDraft();
    return board && route ? boardRouteCandidate(board, route) : undefined;
  });
  const metrics = createMemo(() => {
    const board = preview() ?? session.board();
    return board ? boardRouteMetrics(board, selectedNet()) : undefined;
  });
  const cancelRoute = () => {
    setDraft(undefined);
    setCursor(undefined);
    setRouting(false);
    setAssisted(false);
    setMessage("");
  };
  const saveRoute = (next: BoardRouteDraft) => {
    const board = session.board();
    if (!board || !options.canMutate()) return;
    const result = commitBoardRoute(board, next);
    if (!result) {
      setMessage(
        text(
          "Finish at a different pad on this net and resolve any copper checks before placing the route.",
          "Termine em outro pad desta rede e resolva as verificações de cobre antes de aplicar a rota.",
        ),
      );
      return;
    }
    if (session.commit(result)) {
      cancelRoute();
      setMessage(
        text(
          "Route placed. Undo restores the entire edit.",
          "Rota aplicada. Desfazer restaura toda a edição.",
        ),
      );
    }
  };
  const placePoint = (point: BoardPoint, padId?: string) => {
    const board = session.board();
    if (!board || !options.canMutate() || !routing()) return;
    const pad = padId ? geometry()?.pads.find((item) => item.id === padId) : undefined;
    const target = pad?.positionMm ?? snapBoardPoint(point);
    const current = draft();
    if (!current) {
      if (!pad?.netId) {
        setMessage(
          text(
            "Start at a numbered pad with an assigned net.",
            "Comece em um pad numerado com uma rede atribuída.",
          ),
        );
        return;
      }
      if (!pad.copperLayerIds.includes(activeLayer())) {
        setMessage(
          text(
            "Choose a copper layer that contains this pad.",
            "Escolha uma camada de cobre que contenha este pad.",
          ),
        );
        return;
      }
      setSelectedNet(pad.netId);
      setDraft({
        id: crypto.randomUUID(),
        netId: pad.netId,
        layerId: activeLayer(),
        points: [target],
        tracks: [],
        vias: [],
        widthMm: Math.max(0.3, board.rules.minTrackWidthMm),
      });
      setCursor(target);
      setMessage(
        text(
          "Click to add a corner. Click a matching pad to finish. Change layer to preview a via.",
          "Clique para adicionar um canto. Clique em um pad da mesma rede para terminar. Troque a camada para prever uma via.",
        ),
      );
      return;
    }
    if (assisted()) return;
    if (pad && pad.netId !== current.netId) {
      setMessage(
        text(
          "That pad belongs to another net. These connections must stay separate.",
          "Esse pad pertence a outra rede. Essas conexões precisam ficar separadas.",
        ),
      );
      return;
    }
    const next = extendBoardRoute(current, target, verticalFirst());
    if (pad && !pad.copperLayerIds.includes(next.layerId)) {
      setMessage(
        text(
          "Change to a copper layer that contains the target pad.",
          "Mude para uma camada de cobre que contenha o pad de destino.",
        ),
      );
      return;
    }
    if (pad && next.points.length + next.tracks.length > 1) saveRoute(next);
    else {
      setDraft(next);
      setCursor(target);
    }
  };
  const changeLayer = (id: string) => {
    if (draft()) {
      if (assisted()) {
        setMessage(
          text(
            "Apply or cancel this assisted route first.",
            "Aplique ou cancele esta rota assistida primeiro.",
          ),
        );
        return;
      }
      const atCursor = previewDraft()!;
      setDraft(changeBoardRouteLayer(atCursor, id));
      setCursor(atCursor.points.at(-1));
    }
    setActiveLayer(id);
  };
  const suggestRoute = () => {
    const board = session.board();
    if (!board || !options.canMutate() || !selected()) return;
    if (report()?.connectivity.find((item) => item.netId === selectedNet())?.connected) {
      setMessage(
        text(
          "This net is already connected. Clear its routing to try another path.",
          "Esta rede já está conectada. Limpe sua rota para testar outro caminho.",
        ),
      );
      return;
    }
    const route = assistBoardRoute(board, selectedNet(), activeLayer());
    if (!route) {
      setMessage(
        text(
          "No clear route found in this local search. Route manually or choose another layer.",
          "Nenhuma rota livre encontrada nesta busca local. Trace manualmente ou escolha outra camada.",
        ),
      );
      return;
    }
    setDraft(route);
    setCursor(undefined);
    setAssisted(true);
    setRouting(true);
    setMessage(
      text(
        "Review the copper and vias, then apply. The board is unchanged until you apply.",
        "Revise o cobre e as vias antes de aplicar. A placa só muda quando você aplica.",
      ),
    );
  };
  const clearRoute = () => {
    const board = session.board();
    if (!board || !options.canMutate() || !selectedNet()) return;
    if (
      [...board.tracks, ...board.vias].some((item) => item.netId === selectedNet() && item.locked)
    ) {
      setMessage(text("This net contains locked copper.", "Esta rede contém cobre bloqueado."));
      return;
    }
    cancelRoute();
    session.commit({
      ...board,
      tracks: board.tracks.filter((track) => track.netId !== selectedNet()),
      vias: board.vias.filter((via) => via.netId !== selectedNet()),
    });
  };
  const selectNet = (id: string) => {
    if (!routing()) setSelectedNet(id);
  };
  const activatePad = (id: string) => {
    const pad = geometry()?.pads.find((item) => item.id === id);
    if (!pad) return;
    if (routing()) placePoint(pad.positionMm, pad.id);
    else if (pad.netId) selectNet(pad.netId);
  };
  const canPlaceCorner = () => !!draft() && !!cursor();
  return {
    text,
    board: session.board,
    error: session.error,
    canUndo: session.canUndo,
    canRedo: session.canRedo,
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
    message,
    preview,
    problems,
    metrics,
    hasDraft: () => !!draft(),
    canPlaceCorner,
    previewViaCount: () => previewDraft()?.vias.length ?? 0,
    openCrossingLab: () => {
      if (options.canMutate())
        session.commit({ ...createBoardCrossingExample(), id: `board-${crypto.randomUUID()}` });
    },
    startManualRoute: () => {
      if (!options.canMutate()) return;
      cancelRoute();
      setRouting(true);
      setMessage(text("Click a pad to start routing.", "Clique em um pad para começar a rota."));
    },
    cancelRoute,
    applyRoute: () => {
      const current = draft();
      if (current) saveRoute(current);
    },
    placePoint,
    activatePad,
    changeLayer,
    suggestRoute,
    clearRoute,
    selectNet,
    inspectIssue: selectNet,
    updateCursor: (point: BoardPoint) => {
      if (draft() && !assisted()) setCursor(snapBoardPoint(point));
    },
    moveCursor: (dx: number, dy: number) => {
      const point = cursor();
      if (draft() && point) setCursor({ x: point.x + dx, y: point.y + dy });
    },
    placeCursorPoint: () => {
      const point = cursor();
      if (point) placePoint(point);
    },
    toggleBend: () => setVerticalFirst((value) => !value),
    undo: () => {
      cancelRoute();
      session.undo();
    },
    redo: () => {
      cancelRoute();
      session.redo();
    },
    fitBoard: () => setFitRevision((value) => value + 1),
    changeView: (next: BoardViewMode) => setMode(next),
    toggleExploded: () => setExploded((value) => !value),
    toggleXray: () => setXray((value) => !value),
    inspectLayers: () => {
      setMode("2.5d");
      setExploded(true);
      setXray(true);
    },
  };
}
