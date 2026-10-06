import type { LocaleId } from "../lib/i18n";

export function spatialWorkspaceCopy(locale: LocaleId) {
  if (locale === "pt-BR")
    return {
      workspace: "Circuito em perspectiva",
      toolbar: "Controles da vista espacial",
      return2d: "Voltar para 2D",
      fit: "Enquadrar circuito",
      reset: "Restaurar câmera",
      parts: "Peças",
      openParts: "Abrir biblioteca de peças",
      layer: "Camada para colocar peças",
      runShort: "Simular",
      pauseShort: "Pausar",
      fitShort: "Enquadrar",
      resetShort: "Restaurar",
      run: "Executar simulação",
      pause: "Pausar simulação",
      help: "Como navegar",
      quickHelp: "Arraste peças · clique em pinos para conectar",
      inspect: "Editar propriedades",
      readonlyInspect: "Inspecionar propriedades",
      toggle: "Alternar entrada",
      cancelWire: "Cancelar fio",
      orbit: "Arraste uma peça para mover · fundo para orbitar · Shift para mover a câmera",
      pan: "Arraste uma peça para mover · fundo para mover a câmera · rolagem para ampliar",
      keyboard:
        "Setas ou WASD movem a câmera. Shift move sem orbitar. + e − ampliam; F enquadra; R restaura. Enter edita a peça selecionada; espaço alterna uma entrada. Escape cancela um movimento ou fio, ou volta para 2D.",
      touch:
        "Arraste uma peça para mover. Arraste o fundo para navegar. Dois dedos movem a câmera e fazem zoom.",
      pick: "Clique para selecionar · duplo clique para editar ou alternar uma entrada",
      connect: "Clique em dois pinos para conectar. Escape cancela.",
      chooseTarget: "Escolha o segundo pino. Escape cancela o fio.",
      invalidTarget: "Conexão recusada. Escolha outro pino ou cancele o fio.",
      moveRejected: "A peça mudou ou está bloqueada. Selecione-a e tente novamente.",
      cancelled: "Fio cancelado",
      selected: "Peça selecionada",
      from: "Conectar a partir de",
      emptyTitle: "Seu circuito, em outra perspectiva",
      emptyBody:
        "Escolha uma peça na biblioteca e clique no plano para começar. Você pode voltar para 2D a qualquer momento.",
      readonlyEmptyBody:
        "Este circuito está vazio. Você pode explorar esta vista ou voltar para 2D.",
      unavailable:
        "Não foi possível abrir esta vista no navegador. Volte para 2D para continuar editando.",
      placing: "Clique no plano para colocar",
      readonly: "Vista de leitura: você pode explorar e simular.",
      readonlyOrbit:
        "Arraste o fundo para orbitar · Shift para mover a câmera · rolagem para ampliar",
      readonlyPan: "Arraste o fundo para mover a câmera · rolagem para ampliar",
      readonlyKeyboard:
        "Setas ou WASD movem a câmera. + e − ampliam; F enquadra; R restaura. Enter inspeciona a peça selecionada; Escape volta para 2D.",
      readonlyTouch: "Arraste o fundo para navegar. Dois dedos movem a câmera e fazem zoom.",
      readonlyPick: "Clique para selecionar · duplo clique para inspecionar",
    };
  return {
    workspace: "Spatial circuit workspace",
    toolbar: "Spatial view controls",
    return2d: "Return to 2D",
    fit: "Fit circuit",
    reset: "Reset camera",
    parts: "Parts",
    openParts: "Open parts library",
    layer: "Placement layer",
    runShort: "Run",
    pauseShort: "Pause",
    fitShort: "Fit",
    resetShort: "Reset",
    run: "Run simulation",
    pause: "Pause simulation",
    help: "Navigation help",
    quickHelp: "Drag parts · click pins to connect",
    inspect: "Edit properties",
    readonlyInspect: "Inspect properties",
    toggle: "Toggle input",
    cancelWire: "Cancel wire",
    orbit: "Drag a part to move · background to orbit · Shift-drag to pan",
    pan: "Drag a part to move · background to pan · scroll to zoom",
    keyboard:
      "Arrows or WASD move the camera. Shift pans. + and − zoom; F fits; R resets. Enter inspects the selected part; Space toggles an input. Escape cancels a move or wire, or returns to 2D.",
    touch:
      "Drag a part to move. Drag the background to navigate. Two fingers pan and pinch to zoom.",
    pick: "Click to select · double-click to inspect or toggle an input",
    connect: "Click two pins to connect. Escape cancels.",
    chooseTarget: "Choose the second pin. Escape cancels the wire.",
    invalidTarget: "Connection refused. Choose another pin or cancel the wire.",
    moveRejected: "The part changed or is locked. Select it and try again.",
    cancelled: "Wire cancelled",
    selected: "Selected part",
    from: "Connect from",
    emptyTitle: "Your circuit, another perspective",
    emptyBody:
      "Choose a part from the library and click the plane to begin. You can return to 2D at any time.",
    readonlyEmptyBody: "This circuit is empty. You can explore this view or return to 2D.",
    unavailable:
      "This browser could not open the spatial canvas. Return to 2D to continue editing.",
    placing: "Click the plane to place",
    readonly: "Read-only view: explore the camera and run simulation.",
    readonlyOrbit: "Drag the background to orbit · Shift-drag to pan · scroll to zoom",
    readonlyPan: "Drag the background to pan · scroll to zoom",
    readonlyKeyboard:
      "Arrows or WASD move the camera. + and − zoom; F fits; R resets. Enter inspects the selected part; Escape returns to 2D.",
    readonlyTouch: "Drag the background to navigate. Two fingers pan and pinch to zoom.",
    readonlyPick: "Click to select · double-click to inspect",
  };
}
