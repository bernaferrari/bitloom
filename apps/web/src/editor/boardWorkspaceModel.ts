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
import {
  createDevicePlacementDraft,
  normalizeDeviceRotation,
  parseDevicePlacementNumber,
  previewDevicePlacement,
  snapDevicePosition,
  type BoardDevicePlacementDraft,
  type BoardDevicePlacementProblem,
} from "./boardDevicePlacement";

type BoardViewMode = "2d" | "2.5d" | "3d";

export interface BoardWorkspaceModelOptions {
  project: () => ProjectDocument;
  locale: () => LocaleId;
  canMutate: () => boolean;
  save: (next: BoardDocument | undefined, expected: BoardDocument | undefined) => boolean;
}

/** Owns physical editing intents; route and device drafts publish only after persistence. */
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
  const [selectedDeviceId, setSelectedDeviceId] = createSignal("");
  const [deviceDraft, setDeviceDraft] = createSignal<BoardDevicePlacementDraft>();
  const [movingDevice, setMovingDevice] = createSignal(false);
  const selectedDevice = () =>
    session.board()?.devices.find((device) => device.id === selectedDeviceId());
  const devicePlacement = createMemo(() => {
    const board = session.board(),
      placement = deviceDraft();
    return board && placement ? previewDevicePlacement(board, placement) : undefined;
  });
  const deviceProblemText = (problem: BoardDevicePlacementProblem) => {
    switch (problem) {
      case "device":
        return text("Choose an existing device.", "Escolha um componente existente.");
      case "number":
        return text(
          "Enter finite numbers for X, Y, and rotation.",
          "Digite números finitos para X, Y e rotação.",
        );
      case "grid":
        return text(
          "Use 0.25 mm steps for X and Y, such as 4.25.",
          "Use passos de 0,25 mm em X e Y, como 4.25.",
        );
      case "rotation":
        return text(
          "Use a rotation in 90° steps, such as 0, 90, 180, or 270.",
          "Use uma rotação em passos de 90°, como 0, 90, 180 ou 270.",
        );
      case "outline":
        return text(
          "Keep every pad and the package body inside the board outline.",
          "Mantenha todos os pads e o corpo do componente dentro do contorno da placa.",
        );
    }
  };
  const deviceProblems = () => devicePlacement()?.problems.map(deviceProblemText) ?? [];
  const devicePreview = () => devicePlacement()?.candidate;
  const deviceReport = createMemo(() => {
    const board = devicePreview();
    return board ? inspectBoard(board) : undefined;
  });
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
    return board && route ? boardRouteProblems(board, route) : deviceProblems();
  });
  const preview = createMemo(() => {
    const board = session.board(),
      route = previewDraft();
    return board && route ? boardRouteCandidate(board, route) : devicePreview();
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
  const cancelDevicePlacement = () => {
    setDeviceDraft(undefined);
    setMovingDevice(false);
    setMessage("");
  };
  const selectDevice = (id: string) => {
    if (!session.board()?.devices.some((device) => device.id === id)) return;
    if (routing() || (deviceDraft() && id !== selectedDeviceId())) {
      setMessage(
        text(
          "Apply or cancel the current edit before selecting another device.",
          "Aplique ou cancele a edição atual antes de selecionar outro componente.",
        ),
      );
      return;
    }
    setSelectedDeviceId(id);
  };
  const beginDevicePlacement = () => {
    const device = selectedDevice();
    if (!options.canMutate() || !device || routing()) return false;
    if (!deviceDraft()) setDeviceDraft(createDevicePlacementDraft(device));
    setMessage(
      text(
        "Preview the placement, then apply. Existing copper stays fixed.",
        "Confira a posição antes de aplicar. O cobre existente permanece fixo.",
      ),
    );
    return true;
  };
  const updateDeviceField = (field: "xMm" | "yMm" | "rotationDeg", raw: string) => {
    if (beginDevicePlacement())
      setDeviceDraft((current) => (current ? { ...current, [field]: raw } : current));
  };
  const updateDevicePosition = (point: BoardPoint) => {
    if (!options.canMutate() || !deviceDraft() || ![point.x, point.y].every(Number.isFinite))
      return;
    const snapped = snapDevicePosition(point);
    setDeviceDraft((current) =>
      current ? { ...current, xMm: String(snapped.x), yMm: String(snapped.y) } : current,
    );
  };
  const canApplyDevicePlacement = () =>
    options.canMutate() && !!devicePlacement()?.changed && !deviceProblems().length;
  const applyDevicePlacement = () => {
    const placement = devicePlacement();
    if (!canApplyDevicePlacement() || !placement?.candidate) return false;
    if (!session.commit(placement.candidate)) return false;
    cancelDevicePlacement();
    setMessage(
      placement.needsRouteReview
        ? text(
            "Device placed. Existing copper stayed fixed; review its connections and board checks. Undo restores the whole edit.",
            "Componente posicionado. O cobre existente ficou fixo; revise as conexões e as verificações da placa. Desfazer restaura toda a edição.",
          )
        : text(
            "Device placed. Undo restores the whole edit.",
            "Componente posicionado. Desfazer restaura toda a edição.",
          ),
    );
    return true;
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
    cancelDevicePlacement();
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
    cancelDevicePlacement();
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
    selectedDeviceId,
    selectedDevice,
    deviceDraft,
    movingDevice,
    devicePreview,
    deviceProblems,
    deviceReport,
    deviceNeedsRouteReview: () => devicePlacement()?.needsRouteReview ?? false,
    hasDeviceDraft: () => !!deviceDraft(),
    canApplyDevicePlacement,
    selectDevice,
    beginDevicePlacement,
    updateDeviceField,
    updateDevicePosition,
    cancelDevicePlacement,
    applyDevicePlacement,
    startDeviceMove: () => {
      if (beginDevicePlacement()) {
        setMovingDevice(true);
        setMessage(
          text(
            "Drag the selected device to preview its position. Arrows move by 0.25 mm; Shift moves by 1 mm. Apply to save.",
            "Arraste o componente selecionado para conferir sua posição. Setas movem 0,25 mm; Shift move 1 mm. Aplique para salvar.",
          ),
        );
      }
    },
    moveDevice: (dx: number, dy: number) => {
      const current = deviceDraft();
      if (!current || ![dx, dy].every(Number.isFinite)) return;
      const point = {
        x: parseDevicePlacementNumber(current.xMm),
        y: parseDevicePlacementNumber(current.yMm),
      };
      if (current.xMm.trim() && current.yMm.trim() && [point.x, point.y].every(Number.isFinite))
        updateDevicePosition({ x: point.x + dx, y: point.y + dy });
    },
    rotateDevice: (delta = 90) => {
      if (!beginDevicePlacement() || !Number.isFinite(delta) || !Number.isInteger(delta / 90))
        return;
      const current = deviceDraft()!,
        value = parseDevicePlacementNumber(current.rotationDeg);
      if (current.rotationDeg.trim() && Number.isFinite(value) && Number.isInteger(value / 90))
        setDeviceDraft({ ...current, rotationDeg: String(normalizeDeviceRotation(value + delta)) });
    },
    previewViaCount: () => previewDraft()?.vias.length ?? 0,
    openCrossingLab: () => {
      if (options.canMutate())
        session.commit({ ...createBoardCrossingExample(), id: `board-${crypto.randomUUID()}` });
    },
    startManualRoute: () => {
      if (!options.canMutate()) return;
      cancelDevicePlacement();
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
      cancelDevicePlacement();
      session.undo();
    },
    redo: () => {
      cancelRoute();
      cancelDevicePlacement();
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
