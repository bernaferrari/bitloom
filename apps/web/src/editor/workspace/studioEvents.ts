import {
  EDIT_PROPERTIES_EVENT,
  ENTER_MODULE_EVENT,
  EXIT_MODULE_EVENT,
  MAKE_CHIP_EVENT,
  OPEN_LAYERS_EVENT,
  STEP_CLOCK_EVENT,
  TOGGLE_SELECTED_INPUT_EVENT,
} from "./semanticCommands";
import type { StudioEventHandlers } from "./eventBindings";

export type StudioEventStatusKey =
  | "aiDisabledHardline"
  | "selectPartFirst"
  | "editProperties"
  | "viewerStatus"
  | "selectModuleFirst"
  | "alreadyAtRoot"
  | "achievements";

export type StudioEventComponent = Readonly<{
  id: string;
  typeId: string;
  refCircuitId?: string;
}>;

/**
 * State and document ownership stay in CircuitStudio. This port list keeps the
 * browser event protocol independently testable without making the event layer
 * a second store or teaching it about Solid signals.
 */
export type StudioEventActions = Readonly<{
  resize: () => void;
  setTool: (tool: string) => void;
  runSimulation: () => void;
  openImport: () => void;
  exportVhdl: () => void;
  exportVerilog: () => void;
  setOnline: (online: boolean) => void;
  handleOffline: () => void;
  handleOnline: () => void;
  syncSettingsRole: () => void;
  showAchievements: () => void;
  openAgent: () => void;
  openDebug: () => void;
  openShare: () => void;
  openParts: () => void;
  openInspector: () => void;
  frameSelection: () => void;
  toggleGrid: () => void;
  openLayers: () => void;
  selectedComponent: () => StudioEventComponent | null;
  toggleSelectedInput: (componentId: string) => void;
  stepClock: () => void;
  openEditProperties: () => void;
  role: () => "owner" | "editor" | "viewer";
  makeChip: () => void;
  enterModule: (component: StudioEventComponent) => void;
  moduleDepth: () => number;
  exitModule: () => void;
  openSupport: (topic: string) => void;
  status: (key: StudioEventStatusKey) => void;
}>;

function isSelectedInput(typeId: string): boolean {
  return (
    ["C-INPUT", "C-BUTTON", "C-SWITCH"].includes(typeId) || /^C-BUS(1|4|8)-INPUT$/.test(typeId)
  );
}

function supportTopic(event: Event): string {
  if (
    typeof CustomEvent !== "undefined" &&
    event instanceof CustomEvent &&
    event.detail &&
    typeof event.detail.topic === "string"
  ) {
    return String(event.detail.topic);
  }
  return "softlock";
}

/** Create the Studio's named browser-event handlers from explicit state ports. */
export function createStudioEventHandlers(actions: StudioEventActions): StudioEventHandlers {
  const onEditProperties = () => {
    if (!actions.selectedComponent()) {
      actions.status("selectPartFirst");
      return;
    }
    actions.openEditProperties();
  };
  const onMakeChip = () => {
    if (actions.role() === "viewer") {
      actions.status("viewerStatus");
      return;
    }
    actions.makeChip();
  };
  const onEnterModule = () => {
    const component = actions.selectedComponent();
    if (!component || component.typeId !== "C-SUBCIRCUIT" || !component.refCircuitId) {
      actions.status("selectModuleFirst");
      return;
    }
    actions.enterModule(component);
  };
  const onExitModule = () => {
    if (actions.moduleDepth() === 0) {
      actions.status("alreadyAtRoot");
      return;
    }
    actions.exitModule();
  };
  const onToggleSelectedInput = () => {
    const component = actions.selectedComponent();
    if (!component || !isSelectedInput(component.typeId)) {
      actions.status("selectPartFirst");
      return;
    }
    actions.toggleSelectedInput(component.id);
  };

  return {
    resize: actions.resize,
    "cs:tool": (event) => actions.setTool((event as CustomEvent).detail as string),
    "cs:run-sim": actions.runSimulation,
    "cs:import-logisim": actions.openImport,
    "cs:export-vhdl": actions.exportVhdl,
    "cs:export-verilog": actions.exportVerilog,
    offline: () => {
      actions.setOnline(false);
      actions.handleOffline();
    },
    online: () => {
      actions.setOnline(true);
      actions.handleOnline();
    },
    "cs:settings-changed": actions.syncSettingsRole,
    "cs:show-achievements": actions.showAchievements,
    "cs:agent-panel": actions.openAgent,
    "cs:open-debug": actions.openDebug,
    "cs:open-share": actions.openShare,
    "cs:open-parts": actions.openParts,
    "cs:open-inspector": actions.openInspector,
    "cs:frame-selection": actions.frameSelection,
    "cs:toggle-grid": actions.toggleGrid,
    [EDIT_PROPERTIES_EVENT]: onEditProperties,
    [MAKE_CHIP_EVENT]: onMakeChip,
    [ENTER_MODULE_EVENT]: onEnterModule,
    [EXIT_MODULE_EVENT]: onExitModule,
    [OPEN_LAYERS_EVENT]: actions.openLayers,
    [TOGGLE_SELECTED_INPUT_EVENT]: onToggleSelectedInput,
    [STEP_CLOCK_EVENT]: actions.stepClock,
    "cs:open-support": (event) => actions.openSupport(supportTopic(event)),
  };
}
