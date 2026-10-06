import { Show } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";
import { menuLocaleLabel } from "./editorCommandMenusModel";
import { SelectionContextMenuItems } from "./SelectionContextMenuItems";
import type { WireCrossingAnalysis } from "./wiring/wireCrossing";

export type SelectionContextMenuProps = {
  open: boolean;
  locale: LocaleId;
  position: { x: number; y: number } | null;
  selectedCount: number;
  selectedWireCount: number;
  isMac: boolean;
  canEnterModule: boolean;
  onClose: () => void;
  onCopy: () => void;
  onCut: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onFrame: () => void;
  onEnterModule: () => void;
  onAlign: (edge: "left" | "top") => void;
  onDistribute: (axis: "h" | "v") => void;
  onAddJunction: () => void;
  crossing?: WireCrossingAnalysis | undefined;
  onChangeCrossing?: (() => void) | undefined;
};

export function SelectionContextMenu(props: SelectionContextMenuProps) {
  let menu: HTMLDivElement | undefined;
  const menuFocusOwner = createMenuFocusOwner({
    open: () => props.open,
    menu: () => menu,
    trigger: () => undefined,
    restoreFocus: false,
    onClose: props.onClose,
  });
  const label = (en: string, pt: string) => menuLocaleLabel(props.locale, en, pt);
  const run = (action: () => void) => {
    action();
    props.onClose();
  };
  return (
    <Show when={props.open ? props.position : null} keyed>
      {(position) => (
        <div
          ref={menu}
          class="cs-selection-menu"
          style={{ "--menu-left": `${position.x}px`, "--menu-top": `${position.y}px` }}
          role="menu"
          aria-label={label("Selection actions", "Ações da seleção")}
          data-selection-context-menu
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={menuFocusOwner.onKeyDown}
        >
          <SelectionContextMenuItems
            label={label}
            isMac={props.isMac}
            selectedCount={props.selectedCount}
            selectedWireCount={props.selectedWireCount}
            canEnterModule={props.canEnterModule}
            run={run}
            onCopy={props.onCopy}
            onCut={props.onCut}
            onDuplicate={props.onDuplicate}
            onDelete={props.onDelete}
            onFrame={props.onFrame}
            onEnterModule={props.onEnterModule}
            onAlign={props.onAlign}
            onDistribute={props.onDistribute}
            onAddJunction={props.onAddJunction}
            crossing={props.crossing}
            onChangeCrossing={props.onChangeCrossing}
            locale={props.locale}
          />
        </div>
      )}
    </Show>
  );
}
