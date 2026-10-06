import { For, Show } from "solid-js";
import { ArrowLeft, Box, Pause, Play, RotateCcw, Scan, StepForward } from "lucide-solid";
import type { CircuitLayer } from "@signal-foundry/collab";
import type { RenderComponent } from "@signal-foundry/renderer";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { spatialWorkspaceCopy } from "./spatialWorkspaceCopy";

export function SpatialWorkspaceChrome(props: {
  locale: LocaleId;
  mode: "2.5d" | "3d";
  simRunning: boolean;
  canMutate: boolean;
  hasParts: boolean;
  error: boolean;
  originName: string;
  selected: RenderComponent | undefined;
  message: string;
  placing: boolean;
  placeLabel: string;
  onReturnTo2d: () => void;
  onRunSimulation: () => void;
  onStepClock?: () => void;
  clockStepPending?: boolean;
  hasClock?: boolean;
  onFit: () => void;
  onReset: () => void;
  onCancelWire: () => void;
  onInspect: () => void;
  onToggle: () => void;
  layers: readonly CircuitLayer[];
  activeLayerId: string;
  onOpenParts?: () => void;
  onActiveLayerChange?: (id: string) => void;
}) {
  const copy = () => spatialWorkspaceCopy(props.locale);
  return (
    <>
      <div
        class="cs-spatial-toolbar"
        role="toolbar"
        aria-label={copy().toolbar}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          class="cs-spatial-button"
          onClick={props.onReturnTo2d}
          aria-label={copy().return2d}
          title={copy().return2d}
        >
          <ArrowLeft size={14} strokeWidth={1.7} aria-hidden="true" />
          2D
        </button>
        <Show when={props.onOpenParts}>
          <button
            type="button"
            class="cs-spatial-button"
            onClick={() => props.onOpenParts?.()}
            data-spatial-open-parts
            aria-label={copy().openParts}
            title={copy().openParts}
          >
            <Box size={14} strokeWidth={1.7} aria-hidden="true" />
            {copy().parts}
          </button>
        </Show>
        <button
          type="button"
          class="cs-spatial-button"
          onClick={props.onRunSimulation}
          aria-label={props.simRunning ? copy().pause : copy().run}
          title={props.simRunning ? copy().pause : copy().run}
          aria-pressed={props.simRunning}
        >
          <Show
            when={props.simRunning}
            fallback={<Play size={14} strokeWidth={1.7} aria-hidden="true" />}
          >
            <Pause size={14} strokeWidth={1.7} aria-hidden="true" />
          </Show>
          {props.simRunning ? copy().pauseShort : copy().runShort}
        </button>
        <Show when={props.hasClock && props.onStepClock}>
          <button
            type="button"
            class="cs-spatial-button"
            data-spatial-step-clock
            disabled={props.clockStepPending}
            aria-busy={props.clockStepPending ? "true" : "false"}
            aria-label={t("status.edgeStepAria", props.locale)}
            title={t("status.edgeStepTip", props.locale)}
            onClick={() => {
              if (!props.clockStepPending) props.onStepClock?.();
            }}
          >
            <StepForward size={14} strokeWidth={1.7} aria-hidden="true" />
            {t("status.edgeStepBtn", props.locale)}
          </button>
        </Show>
        <button
          type="button"
          class="cs-spatial-button"
          onClick={props.onFit}
          aria-label={copy().fit}
          title={`${copy().fit} (F)`}
        >
          <Scan size={14} strokeWidth={1.7} aria-hidden="true" />
          {copy().fitShort}
        </button>
        <button
          type="button"
          class="cs-spatial-button"
          onClick={props.onReset}
          aria-label={copy().reset}
          title={`${copy().reset} (R)`}
        >
          <RotateCcw size={14} strokeWidth={1.7} aria-hidden="true" />
          {copy().resetShort}
        </button>
        <Show when={props.onActiveLayerChange && props.layers.length > 1}>
          <select
            class="cs-spatial-button"
            aria-label={copy().layer}
            title={copy().layer}
            data-spatial-layer-select
            value={props.activeLayerId}
            onChange={(event) => props.onActiveLayerChange?.(event.currentTarget.value)}
          >
            <For each={props.layers.map((layer) => layer.id)}>
              {(id) => {
                const layer = () => props.layers.find((candidate) => candidate.id === id);
                return (
                  <option value={id} disabled={layer()?.visible === false}>
                    {layer()?.name ?? id}
                  </option>
                );
              }}
            </For>
          </select>
        </Show>
      </div>
      <Show when={!props.hasParts || props.error}>
        <div class="cs-spatial-empty">
          <strong>{copy().emptyTitle}</strong>
          <p>
            {props.error
              ? copy().unavailable
              : props.canMutate
                ? copy().emptyBody
                : copy().readonlyEmptyBody}
          </p>
          <Show when={props.error}>
            <button type="button" class="cs-spatial-button" onClick={props.onReturnTo2d}>
              {copy().return2d}
            </button>
          </Show>
        </div>
      </Show>
      <div class="cs-spatial-help" onPointerDown={(event) => event.stopPropagation()}>
        <p>
          {props.placing
            ? `${copy().placing} ${props.placeLabel}`
            : props.canMutate
              ? props.originName
                ? copy().chooseTarget
                : copy().quickHelp
              : copy().readonly}
        </p>
        <details>
          <summary>{copy().help}</summary>
          <p>
            {props.canMutate
              ? props.mode === "3d"
                ? copy().orbit
                : copy().pan
              : props.mode === "3d"
                ? copy().readonlyOrbit
                : copy().readonlyPan}
          </p>
          <p>{props.canMutate ? copy().keyboard : copy().readonlyKeyboard}</p>
          <p>{props.canMutate ? copy().touch : copy().readonlyTouch}</p>
          <p>{props.canMutate ? copy().pick : copy().readonlyPick}</p>
          <Show when={props.canMutate}>
            <p>{copy().connect}</p>
          </Show>
        </details>
      </div>
      <Show when={props.originName || props.selected || props.message}>
        <div class="cs-spatial-selection" onPointerDown={(event) => event.stopPropagation()}>
          <Show when={props.originName}>
            <span>
              {copy().from}: {props.originName}
            </span>
            <button type="button" class="cs-spatial-button" onClick={props.onCancelWire}>
              {copy().cancelWire}
            </button>
          </Show>
          <Show when={props.selected}>
            {(part) => (
              <>
                <span>
                  {copy().selected}: {part().label || part().typeId}
                </span>
                <button type="button" class="cs-spatial-button" onClick={props.onInspect}>
                  {props.canMutate ? copy().inspect : copy().readonlyInspect}
                </button>
                <Show when={part().typeId === "C-INPUT" && props.canMutate}>
                  <button type="button" class="cs-spatial-button" onClick={props.onToggle}>
                    {copy().toggle}
                  </button>
                </Show>
              </>
            )}
          </Show>
          <p role="status" aria-live="polite">
            {props.message}
          </p>
        </div>
      </Show>
    </>
  );
}
