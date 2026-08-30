import { Show, type JSX } from "solid-js";
import LucideCopyPlus from "lucide-solid/icons/copy-plus";
import LucideMicrochip from "lucide-solid/icons/microchip";
import LucidePencil from "lucide-solid/icons/pencil";
import LucideRotateCw from "lucide-solid/icons/rotate-cw";
import LucideTrash2 from "lucide-solid/icons/trash-2";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  commandButtonClass,
  toolbarVisible,
  type SelectionCommandVariant,
  type SelectionToolbarAnchor,
} from "./editorCommandMenusModel";

export type SelectionToolbarProps = {
  visible: boolean;
  locale: LocaleId;
  position: SelectionToolbarAnchor | null;
  selectedCount: number;
  inputSelected: boolean;
  canMutate: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onFlipInput: () => void;
  onDelete: () => void;
  onRotate: () => void;
  onMakeChip: () => void;
};

function Command(props: {
  action: "edit" | "duplicate" | "flip-input" | "rotate" | "make-chip" | "delete";
  title: string;
  label: string;
  variant?: SelectionCommandVariant;
  visibleLabel?: string;
  onClick: () => void;
  children: JSX.Element;
}) {
  return (
    <button
      type="button"
      class={commandButtonClass(props.variant)}
      title={props.title}
      aria-label={props.label}
      data-selection-action={props.action}
      onClick={props.onClick}
    >
      <span class="cs-sel-action__icon" aria-hidden="true">
        {props.children}
      </span>
      <Show when={props.visibleLabel}>
        <span class="cs-sel-action__label">{props.visibleLabel}</span>
      </Show>
    </button>
  );
}

export function SelectionToolbar(props: SelectionToolbarProps) {
  return (
    <Show when={toolbarVisible(props.visible, props.position)}>
      <div
        class="cs-sel-toolbar"
        style={{
          left: props.position!.left,
          top: props.position!.top,
        }}
        data-placement={props.position!.placement}
        data-selection-count={String(props.selectedCount)}
        role="toolbar"
        aria-orientation="horizontal"
        aria-label={t("sel.actions", props.locale)}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <Command
          action="edit"
          title={`${t("cmd.editProperties", props.locale)} (Enter)`}
          label={t("cmd.editProperties", props.locale)}
          visibleLabel={props.locale === "pt-BR" ? "Editar" : "Edit"}
          variant="primary"
          onClick={props.onEdit}
        >
          <LucidePencil size={16} />
        </Command>
        <Show when={props.canMutate}>
          <Command
            action="duplicate"
            title={`${t("sel.duplicate", props.locale)} (⌘/Ctrl D)`}
            label={t("sel.duplicate", props.locale)}
            onClick={props.onDuplicate}
          >
            <LucideCopyPlus size={16} />
          </Command>
        </Show>
        <Show when={props.canMutate && props.inputSelected}>
          <Command
            action="flip-input"
            title={t("sel.flipBit", props.locale)}
            label={t("sel.flipBit", props.locale)}
            onClick={props.onFlipInput}
          >
            01
          </Command>
        </Show>
        <Show when={props.canMutate}>
          <Command
            action="rotate"
            title={`${t("chrome.rotate90", props.locale)} (R)`}
            label={t("chrome.rotate", props.locale)}
            onClick={props.onRotate}
          >
            <LucideRotateCw size={16} />
          </Command>
          <Command
            action="make-chip"
            title={t("cmd.makeChip", props.locale)}
            label={t("cmd.makeChip", props.locale)}
            visibleLabel={t("menu.foldModule", props.locale)}
            variant="chip"
            onClick={props.onMakeChip}
          >
            <LucideMicrochip size={16} />
          </Command>
          <div class="cs-sel-sep" aria-hidden="true" />
          <Command
            action="delete"
            title={`${t("dock.delete", props.locale)} (Delete)`}
            label={t("dock.delete", props.locale)}
            variant="danger"
            onClick={props.onDelete}
          >
            <LucideTrash2 size={16} />
          </Command>
        </Show>
      </div>
    </Show>
  );
}
