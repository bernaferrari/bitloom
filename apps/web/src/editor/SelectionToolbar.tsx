import { Show, type JSX } from "solid-js";
import {
  LucideAlignStartVertical,
  LucideBringToFront,
  LucideCopyPlus,
  LucideGroup,
  LucideRotateCw,
  LucideTrash2,
} from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";
import { commandButtonClass, showGroupAlign, toolbarVisible } from "./editorCommandMenusModel";

export type SelectionToolbarProps = {
  visible: boolean;
  locale: LocaleId;
  position: { left: string; top: string } | null;
  selectedCount: number;
  inputSelected: boolean;
  onDuplicate: () => void;
  onFlipInput: () => void;
  onDelete: () => void;
  onRotate: () => void;
  onGroup: () => void;
  onAlignLeft: () => void;
  onBringFront: () => void;
};

function Command(props: {
  title: string;
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: JSX.Element;
}) {
  return (
    <button
      type="button"
      class={commandButtonClass(props.danger)}
      title={props.title}
      aria-label={props.label}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

export function SelectionToolbar(props: SelectionToolbarProps) {
  return (
    <Show when={toolbarVisible(props.visible, props.position)}>
      <div
        class="cs-sel-toolbar absolute z-20 flex w-max items-center gap-0.5 rounded-md border border-border bg-panel p-1 shadow-lg"
        style={{
          left: props.position!.left,
          top: props.position!.top,
          transform: "translate(-50%, calc(-100% - 10px))",
        }}
        role="toolbar"
        aria-label={t("sel.actions", props.locale)}
      >
        <Command
          title={`${t("sel.duplicate", props.locale)} (⌘D)`}
          label={t("sel.duplicate", props.locale)}
          onClick={props.onDuplicate}
        >
          <LucideCopyPlus size={15} />
        </Command>
        <Show when={props.inputSelected}>
          <Command
            title={t("sel.flipBit", props.locale)}
            label={t("sel.flipBit", props.locale)}
            onClick={props.onFlipInput}
          >
            01
          </Command>
        </Show>
        <Command
          title={`${t("dock.delete", props.locale)} (⌫)`}
          label={t("dock.delete", props.locale)}
          danger
          onClick={props.onDelete}
        >
          <LucideTrash2 size={15} />
        </Command>
        <div class="cs-sel-sep mx-0.5 h-5 w-px bg-border" aria-hidden="true" />
        <Command
          title={t("chrome.rotate90", props.locale)}
          label={t("chrome.rotate", props.locale)}
          onClick={props.onRotate}
        >
          <LucideRotateCw size={15} />
        </Command>
        <Show when={showGroupAlign(props.selectedCount)}>
          <Command
            title={t("sel.group", props.locale)}
            label={t("sel.group", props.locale)}
            onClick={props.onGroup}
          >
            <LucideGroup size={15} />
          </Command>
          <Command
            title={t("chrome.alignLeft", props.locale)}
            label={t("chrome.alignLeft", props.locale)}
            onClick={props.onAlignLeft}
          >
            <LucideAlignStartVertical size={15} />
          </Command>
        </Show>
        <Command
          title={t("sel.bringFront", props.locale)}
          label={t("chrome.bringFront", props.locale)}
          onClick={props.onBringFront}
        >
          <LucideBringToFront size={15} />
        </Command>
      </div>
    </Show>
  );
}
