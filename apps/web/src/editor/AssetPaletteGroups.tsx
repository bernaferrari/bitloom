import type { ComponentDef } from "@signal-foundry/components";
import { For, Show, createSignal, onCleanup } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { SymbolIcon } from "../components/SymbolIcon";
import { componentCopy } from "../lib/componentCopy";
import { recommendedPlaceType } from "../lib/firstHour";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";

export type PaletteGroup = {
  id: string;
  label: string;
  items: ComponentDef[];
};

export function AssetPaletteGroups(props: {
  locale: LocaleId;
  groups: readonly PaletteGroup[];
  flatItems: readonly ComponentDef[];
  collapsedGroups: Readonly<Record<string, boolean>>;
  focusIndex: number;
  showFocus?: boolean;
  placeType: string;
  tool: string;
  activeMission: Mission | null;
  components: readonly { typeId: string }[];
  query: string;
  onGroupCollapsedChange: (groupId: string, collapsed: boolean) => void;
  onChoose: (item: ComponentDef) => void;
  onClearSearch: () => void;
  onDrop?: (
    item: ComponentDef,
    point: { clientX: number; clientY: number; pointerType: string },
  ) => boolean;
}) {
  type DragGesture = {
    item: ComponentDef;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    dragging: boolean;
  };
  const [dragPreview, setDragPreview] = createSignal<{
    item: ComponentDef;
    clientX: number;
    clientY: number;
  } | null>(null);
  let dragGesture: DragGesture | null = null;
  let suppressClickType: string | null = null;
  let suppressTimer: ReturnType<typeof setTimeout> | undefined;

  function stopListeningForDrag() {
    window.removeEventListener("pointermove", onItemPointerMove);
    window.removeEventListener("pointerup", onItemPointerUp);
    window.removeEventListener("pointercancel", clearDrag);
    window.removeEventListener("keydown", onDragKeyDown);
  }

  function clearDrag() {
    stopListeningForDrag();
    dragGesture = null;
    setDragPreview(null);
  }

  function onDragKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !dragGesture || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickType = dragGesture.item.typeId;
    clearDrag();
  }

  function onItemPointerDown(item: ComponentDef, event: PointerEvent) {
    if (event.button !== 0 || !props.onDrop) return;
    suppressClickType = null;
    dragGesture = {
      item,
      pointerId: event.pointerId,
      pointerType: event.pointerType || "mouse",
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
    };
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    window.addEventListener("pointermove", onItemPointerMove);
    window.addEventListener("pointerup", onItemPointerUp);
    window.addEventListener("pointercancel", clearDrag);
    window.addEventListener("keydown", onDragKeyDown);
  }

  function onItemPointerMove(event: PointerEvent) {
    const gesture = dragGesture;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (!gesture.dragging) {
      const deltaX = event.clientX - gesture.startX;
      const deltaY = event.clientY - gesture.startY;
      if (Math.hypot(deltaX, deltaY) < 8) return;
      if (gesture.pointerType === "touch" && Math.abs(deltaY) > Math.abs(deltaX)) {
        clearDrag();
        return;
      }
    }
    gesture.dragging = true;
    event.preventDefault();
    setDragPreview({ item: gesture.item, clientX: event.clientX, clientY: event.clientY });
  }

  function onItemPointerUp(event: PointerEvent) {
    const gesture = dragGesture;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (gesture.dragging) {
      event.preventDefault();
      suppressClickType = gesture.item.typeId;
      if (suppressTimer) clearTimeout(suppressTimer);
      suppressTimer = setTimeout(() => (suppressClickType = null), 0);
      props.onDrop?.(gesture.item, {
        clientX: event.clientX,
        clientY: event.clientY,
        pointerType: gesture.pointerType,
      });
    }
    clearDrag();
  }

  function onItemClick(item: ComponentDef, event: MouseEvent) {
    if (suppressClickType === item.typeId) {
      event.preventDefault();
      suppressClickType = null;
      return;
    }
    props.onChoose(item);
  }

  onCleanup(() => {
    stopListeningForDrag();
    if (suppressTimer) clearTimeout(suppressTimer);
  });
  const recommended = (typeId: string) =>
    recommendedPlaceType(props.activeMission, props.components) === typeId;
  const copyFor = (item: ComponentDef) => componentCopy(item.typeId, props.locale, item);
  return (
    <Show
      when={props.groups.length > 0}
      fallback={
        <Show
          when={props.query.trim().length === 0}
          fallback={
            <div class="cs-insp-empty py-10">
              <div class="cs-insp-empty-title">
                {t("palette.noMatches", props.locale).replace("{query}", props.query.trim())}
              </div>
              <p class="cs-insp-empty-body">{t("palette.noMatchesBody", props.locale)}</p>
              <div class="mt-3">
                <Button variant="outline" onClick={props.onClearSearch}>
                  {t("palette.clearSearch", props.locale)}
                </Button>
              </div>
            </div>
          }
        >
          <div class="cs-insp-empty py-10">
            <div class="cs-insp-empty-title">{t("empty.noShapes", props.locale)}</div>
            <p class="cs-insp-empty-body">{t("empty.noShapesBody", props.locale)}</p>
          </div>
        </Show>
      }
    >
      <div class="flex flex-col px-0.5 pb-2">
        <For each={props.groups}>
          {(group, groupIndex) => {
            const open = () => {
              if (props.query.trim()) return true;
              const explicit = props.collapsedGroups[group.id];
              if (explicit !== undefined) return !explicit;
              return groupIndex() === 0 || group.id === "io" || group.id === "gates";
            };
            const regionId = `palette-group-${group.id.replace(/[^a-z0-9_-]/gi, "-")}`;
            return (
              <div
                class="cs-lib-section"
                data-palette-group={group.id}
                data-palette-group-open={open() ? "true" : "false"}
              >
                <button
                  type="button"
                  class="cs-lib-head"
                  aria-expanded={open()}
                  aria-controls={open() ? regionId : undefined}
                  onClick={() => props.onGroupCollapsedChange(group.id, open())}
                >
                  <span>{group.label}</span>
                  <span
                    class="ml-auto text-xs tabular-nums text-muted-foreground"
                    aria-hidden="true"
                  >
                    {group.items.length}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    class={`size-3.5 transition-transform ${open() ? "rotate-0" : "-rotate-90"}`}
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
                <Show when={open()}>
                  <ul id={regionId} class="cs-lib-grid">
                    <For each={group.items}>
                      {(item) => {
                        const flatIndex = () =>
                          props.flatItems.findIndex((entry) => entry.typeId === item.typeId);
                        return (
                          <li>
                            <button
                              type="button"
                              title={`${copyFor(item).name} — ${copyFor(item).description}`}
                              aria-label={copyFor(item).name}
                              aria-pressed={
                                props.placeType === item.typeId && props.tool === "place"
                              }
                              data-active={
                                props.placeType === item.typeId && props.tool === "place"
                                  ? "true"
                                  : undefined
                              }
                              data-focused={
                                props.showFocus && props.focusIndex === flatIndex()
                                  ? "true"
                                  : undefined
                              }
                              data-place-id={item.typeId}
                              data-recommended={recommended(item.typeId) ? "true" : undefined}
                              data-palette-dragging={
                                dragPreview()?.item.typeId === item.typeId ? "true" : undefined
                              }
                              aria-describedby="palette-action"
                              class="cs-asset min-h-11 data-[active=true]:bg-primary/15 data-[active=true]:ring-2 data-[active=true]:ring-primary data-[focused=true]:ring-2 data-[focused=true]:ring-ring"
                              onClick={(event) => onItemClick(item, event)}
                              onPointerDown={(event) => onItemPointerDown(item, event)}
                              onPointerMove={onItemPointerMove}
                              onPointerUp={onItemPointerUp}
                              onPointerCancel={clearDrag}
                              onLostPointerCapture={clearDrag}
                            >
                              <SymbolIcon
                                typeId={item.typeId}
                                title={`${copyFor(item).name}${recommended(item.typeId) ? ` — ${t("palette.recommended", props.locale)}` : ""}`}
                              />
                              <span class="cs-asset-label w-full truncate text-xs font-medium tracking-normal text-muted-foreground">
                                {copyFor(item).name}
                              </span>
                              <Show when={recommended(item.typeId)}>
                                <span class="cs-asset-suggestion">
                                  {t("canvas.suggested", props.locale)}
                                </span>
                              </Show>
                            </button>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                </Show>
              </div>
            );
          }}
        </For>
        <Show when={dragPreview()}>
          {(preview) => (
            <div
              class="cs-asset-preview pointer-events-none fixed flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-xl border border-primary/45 bg-card/95 px-3 py-2 text-xs font-650 shadow-2xl"
              style={{
                "--preview-left": `${preview().clientX}px`,
                "--preview-top": `${preview().clientY}px`,
              }}
              data-palette-drag-preview
              aria-hidden="true"
            >
              <SymbolIcon typeId={preview().item.typeId} />
              <span>{copyFor(preview().item).name}</span>
            </div>
          )}
        </Show>
      </div>
    </Show>
  );
}
