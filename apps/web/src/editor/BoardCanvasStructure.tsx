import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AccessibleCircuitStructure } from "./workspace/accessibleStructure";

export function BoardCanvasStructure(props: {
  locale: LocaleId;
  circuitName: string;
  structure?: AccessibleCircuitStructure | undefined;
}) {
  return (
    <>
      <div
        id="circuit-canvas-structure"
        class="sr-only"
        role="tree"
        aria-label={t("status.circuitAria", props.locale).replace("{name}", props.circuitName)}
        data-canvas-structure
      >
        <For each={props.structure?.nodes ?? []}>
          {(node) => (
            <div
              role="treeitem"
              aria-level="1"
              aria-selected={node.selected ? "true" : "false"}
              data-canvas-node={node.id}
            >
              {node.label || node.typeId} · {node.typeId.replace(/^C-/, "")} · {node.pinCount} pins
            </div>
          )}
        </For>
      </div>
      <div role="status" data-canvas-wire-summary>
        {props.structure?.wireCount ?? 0} wires · {props.structure?.totalNodeCount ?? 0} components
        {props.structure?.truncated ? " · open Objects for the full tree" : ""}
      </div>
    </>
  );
}
