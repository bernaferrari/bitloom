import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { BoardEmptyBlueprint } from "./BoardEmptyBlueprint";
import { BoardEmptyDefault } from "./BoardEmptyDefault";

export type BoardEmptyStateProps = {
  locale: LocaleId;
  visible: boolean;
  blueprint: boolean;
  insideModule: boolean;
  onPlaceStarter: () => void;
  onLeaveModule: () => void;
  onOpenSupport: (topic: "hierarchy" | "softlock" | "testStructure") => void;
  onFocusBlueprint: () => void;
};

export function BoardEmptyState(props: BoardEmptyStateProps) {
  return (
    <Show when={props.visible}>
      <div
        class="pointer-events-none absolute inset-0 z-[3] grid place-items-center p-8 text-center"
        data-board-empty
      >
        <div class="cs-empty-card pointer-events-auto max-w-[280px] text-center">
          <Show when={props.blueprint}>
            <BoardEmptyBlueprint
              locale={props.locale}
              onOpenSupport={props.onOpenSupport}
              onFocusBlueprint={props.onFocusBlueprint}
            />
          </Show>
          <Show when={!props.blueprint}>
            <BoardEmptyDefault
              locale={props.locale}
              insideModule={props.insideModule}
              onPlaceStarter={props.onPlaceStarter}
              onLeaveModule={props.onLeaveModule}
              onOpenSupport={props.onOpenSupport}
            />
          </Show>
        </div>
      </div>
    </Show>
  );
}
