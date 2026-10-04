import LucideBinary from "lucide-solid/icons/binary";
import LucideBox from "lucide-solid/icons/box";
import LucideBug from "lucide-solid/icons/bug";
import LucideCable from "lucide-solid/icons/cable";
import LucideHand from "lucide-solid/icons/hand";
import LucideMessageSquare from "lucide-solid/icons/message-square";
import LucideMousePointer2 from "lucide-solid/icons/mouse-pointer-2";
import LucidePlay from "lucide-solid/icons/play";
import LucideTimer from "lucide-solid/icons/timer";
import { Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  dockTimedClass,
  dockToolLabel,
  dockToolPressed,
  dockToolTitle,
  type CanvasDockTool,
} from "./canvasToolDockRailModel";

type ToolDefinition = Readonly<{
  id: CanvasDockTool;
  key: string;
  titleKey: Parameters<typeof t>[0];
  icon: typeof LucideMousePointer2;
}>;

const MOVE_TOOL: ToolDefinition = {
  id: "select",
  key: "V",
  titleKey: "dock.move",
  icon: LucideMousePointer2,
};
const PLACE_TOOL: ToolDefinition = {
  id: "place",
  key: "Q",
  titleKey: "dock.place",
  icon: LucideBox,
};
const WIRE_TOOL: ToolDefinition = {
  id: "wire",
  key: "W",
  titleKey: "dock.wire",
  icon: LucideCable,
};
const HAND_TOOL: ToolDefinition = {
  id: "pan",
  key: "H",
  titleKey: "dock.hand",
  icon: LucideHand,
};

function DockToolButton(props: {
  item: ToolDefinition;
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  labeled?: boolean;
  onSelect: (tool: CanvasDockTool) => void;
}) {
  const label = () => dockToolLabel(props.locale, props.item.id, props.item.titleKey);
  const active = () => dockToolPressed(props.tool, props.item.id, props.commentMode);
  return (
    <button
      type="button"
      data-dock-tool={props.item.id}
      title={dockToolTitle(label(), props.item.key)}
      aria-label={label()}
      aria-keyshortcuts={props.item.key}
      aria-pressed={active()}
      data-active={active() ? "true" : "false"}
      class="cs-rail-btn cs-dock-tool-btn"
      classList={{ "cs-dock-primary-action": !!props.labeled }}
      onClick={() => props.onSelect(props.item.id)}
    >
      <Dynamic component={props.item.icon} size={18} stroke-width={1.8} aria-hidden="true" />
      <Show when={props.labeled}>
        <span class="cs-dock-action-label">{label()}</span>
      </Show>
      <Show when={!props.labeled}>
        <span class="sr-only">{label()}</span>
      </Show>
    </button>
  );
}

export function CanvasToolDockTools(props: {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  debugOpen: boolean;
  partsOpen: boolean;
  onToolChange: (tool: CanvasDockTool) => void;
  onCommentModeChange: (enabled: boolean) => void;
  onRun: () => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
  onPartsOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <DockToolButton
        item={MOVE_TOOL}
        locale={props.locale}
        tool={props.tool}
        commentMode={props.commentMode}
        onSelect={props.onToolChange}
      />
      <div class="cs-dock-sep" aria-hidden="true" />
      <button
        type="button"
        class="cs-rail-btn cs-dock-primary-action cs-dock-parts-action"
        aria-label={t("chrome.partsLibrary", props.locale)}
        aria-expanded={props.partsOpen}
        aria-pressed={props.partsOpen}
        title={t("chrome.partsLibrary", props.locale)}
        data-dock-open-parts
        onClick={() => props.onPartsOpenChange(!props.partsOpen)}
      >
        <LucideBox size={18} stroke-width={1.8} aria-hidden="true" />
        <span class="cs-dock-action-label">{t("hud.parts", props.locale)}</span>
      </button>
      <Show when={props.tool === "place" && !props.commentMode}>
        <DockToolButton
          item={PLACE_TOOL}
          locale={props.locale}
          tool={props.tool}
          commentMode={props.commentMode}
          labeled
          onSelect={props.onToolChange}
        />
      </Show>
      <DockToolButton
        item={WIRE_TOOL}
        locale={props.locale}
        tool={props.tool}
        commentMode={props.commentMode}
        labeled
        onSelect={props.onToolChange}
      />
      <DockToolButton
        item={HAND_TOOL}
        locale={props.locale}
        tool={props.tool}
        commentMode={props.commentMode}
        onSelect={props.onToolChange}
      />
      <div class="cs-dock-sep" aria-hidden="true" />
      <button
        type="button"
        data-dock-run
        title={t("dock.runAria", props.locale)}
        aria-label={t("dock.runAria", props.locale)}
        aria-keyshortcuts="R"
        data-dock-run-label={t("dock.run", props.locale)}
        class="cs-rail-btn cs-dock-primary-action cs-dock-run-action"
        onClick={props.onRun}
      >
        <LucidePlay size={18} stroke-width={1.8} aria-hidden="true" />
        <span class="cs-dock-action-label">{t("dock.run", props.locale)}</span>
      </button>
      <div class="cs-dock-sep" aria-hidden="true" />
      <Show when={props.commentMode}>
        <button
          type="button"
          title={`${t("dock.comment", props.locale)} (C)`}
          aria-label={t("dock.comment", props.locale)}
          aria-keyshortcuts="C"
          aria-pressed="true"
          class="cs-rail-btn cs-dock-context-action"
          data-dock-comment
          onClick={() => props.onCommentModeChange(false)}
        >
          <LucideMessageSquare size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
      </Show>
      <Show when={props.timedSimulation}>
        <button
          type="button"
          title={t("chrome.timedPath", props.locale)}
          aria-label={t("chrome.timedPath", props.locale)}
          aria-pressed="true"
          class="cs-rail-btn cs-dock-context-action"
          classList={dockTimedClass(true)}
          data-dock-timed
          onClick={() => props.onTimedSimulationChange(false)}
        >
          <LucideTimer size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
      </Show>
      <Show when={props.showValues}>
        <button
          type="button"
          title={t("chrome.showValues", props.locale)}
          aria-label={t("chrome.showValues", props.locale)}
          aria-pressed="true"
          class="cs-rail-btn cs-dock-context-action"
          classList={dockTimedClass(true)}
          data-show-values-toggle
          onClick={() => props.onShowValuesChange(false)}
        >
          <LucideBinary size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
      </Show>
      <Show when={props.debugOpen}>
        <button
          type="button"
          title={t("chrome.debugger", props.locale)}
          aria-label={t("chrome.debugger", props.locale)}
          aria-pressed="true"
          class="cs-rail-btn cs-dock-context-action"
          data-dock-debug
          onClick={props.onOpenDebugger}
        >
          <LucideBug size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
      </Show>
    </>
  );
}
