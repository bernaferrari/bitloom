import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { Button } from "@signal-foundry/ui";
import { canvasToolTipKey } from "./circuitCanvasModel";
import type { CircuitCanvasChromeProps } from "./circuitCanvasChromeTypes";

export function CircuitCanvasToolbar(props: CircuitCanvasChromeProps) {
  const localeId = () => props.localeId;
  return (
    <div class="editor-toolbar" role="toolbar" aria-label={t("canvas.editorToolsAria", localeId())}>
      <Button
        variant={props.tool === "select" ? "primary" : "ghost"}
        aria-pressed={props.tool === "select"}
        onClick={() => props.onTool("select")}
      >
        {t("canvas.toolSelect", localeId())}
      </Button>
      <Button
        variant={props.tool === "place" ? "primary" : "ghost"}
        aria-pressed={props.tool === "place"}
        onClick={() => props.onTool("place")}
      >
        {t("canvas.toolPlace", localeId())}
      </Button>
      <Button
        variant={props.tool === "wire" ? "primary" : "ghost"}
        aria-pressed={props.tool === "wire"}
        onClick={() => props.onTool("wire")}
      >
        {t("canvas.toolWire", localeId())}
      </Button>
      <Button variant="ghost" data-undo disabled={!props.canUndo} onClick={props.onUndo}>
        {t("canvas.undo", localeId())}
      </Button>
      <Button variant="ghost" data-redo disabled={!props.canRedo} onClick={props.onRedo}>
        {t("canvas.redo", localeId())}
      </Button>
      <Button variant="ghost" onClick={props.onRunSim}>
        {t("canvas.runSim", localeId())}
      </Button>
      <Button variant="ghost" onClick={props.onSaveVersion}>
        {t("canvas.saveVersion", localeId())}
      </Button>
      <Button variant="ghost" onClick={props.onExportGit}>
        {t("canvas.exportGit", localeId())}
      </Button>
      <span class="cs-badge" data-canvas-status>
        {props.status}
      </span>
      <span class="cs-badge" data-canvas-sim>
        {props.simNote}
      </span>
      <span class="cs-badge" data-canvas-counts>
        {t("status.partsWires", localeId())
          .replace("{p}", String(props.partCount))
          .replace("{w}", String(props.wireCount))}
      </span>
      <span class="cs-badge" data-canvas-tool-tip>
        {t(canvasToolTipKey(props.tool), localeId())}
      </span>
      <Show when={props.peerCount > 0}>
        <span class="cs-badge">
          {t("canvas.peers", localeId()).replace("{n}", String(props.peerCount))}
        </span>
      </Show>
    </div>
  );
}
