import { Show, type JSX } from "solid-js";
import {
  LucideAlignHorizontalSpaceBetween,
  LucideAlignStartHorizontal,
  LucideAlignStartVertical,
  LucideAlignVerticalSpaceBetween,
  LucideBringToFront,
  LucideCopy,
  LucideCopyPlus,
  LucideGroup,
  LucideGitBranch,
  LucideLogIn,
  LucideRotateCw,
  LucideScan,
  LucideScissors,
  LucideTrash2,
} from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";
import { formatCommandShortcut } from "../lib/commandPalette";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";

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

export function SelectionToolbar(props: SelectionToolbarProps) {
  return <Show when={props.visible && props.position}><div class="cs-sel-toolbar absolute z-20 flex w-max items-center gap-0.5 rounded-md border border-border bg-panel p-1 shadow-lg" style={{ left: props.position!.left, top: props.position!.top, transform: "translate(-50%, calc(-100% - 10px))" }} role="toolbar" aria-label={t("sel.actions", props.locale)}><Command title={`${t("sel.duplicate", props.locale)} (⌘D)`} label={t("sel.duplicate", props.locale)} onClick={props.onDuplicate}><LucideCopyPlus size={15} /></Command><Show when={props.inputSelected}><Command title={t("sel.flipBit", props.locale)} label={t("sel.flipBit", props.locale)} onClick={props.onFlipInput}>01</Command></Show><Command title={`${t("dock.delete", props.locale)} (⌫)`} label={t("dock.delete", props.locale)} danger onClick={props.onDelete}><LucideTrash2 size={15} /></Command><div class="cs-sel-sep mx-0.5 h-5 w-px bg-border" aria-hidden="true" /><Command title={t("chrome.rotate90", props.locale)} label={t("chrome.rotate", props.locale)} onClick={props.onRotate}><LucideRotateCw size={15} /></Command><Show when={props.selectedCount > 1}><Command title={t("sel.group", props.locale)} label={t("sel.group", props.locale)} onClick={props.onGroup}><LucideGroup size={15} /></Command><Command title={t("chrome.alignLeft", props.locale)} label={t("chrome.alignLeft", props.locale)} onClick={props.onAlignLeft}><LucideAlignStartVertical size={15} /></Command></Show><Command title={t("sel.bringFront", props.locale)} label={t("chrome.bringFront", props.locale)} onClick={props.onBringFront}><LucideBringToFront size={15} /></Command></div></Show>;
}

function Command(props: { title: string; label: string; danger?: boolean; onClick: () => void; children: JSX.Element }) { return <button type="button" class={`cs-sel-ico inline-flex size-8 shrink-0 items-center justify-center rounded-[4px] text-[12px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 ${props.danger ? "cs-sel-danger text-destructive hover:bg-destructive/10" : "text-muted-foreground hover:bg-hover hover:text-foreground"}`} title={props.title} aria-label={props.label} onClick={props.onClick}>{props.children}</button>; }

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
  const label = (en: string, pt: string) => props.locale === "pt-BR" ? pt : en;
  const run = (action: () => void) => { action(); props.onClose(); };
  return <Show when={props.open && props.position}>
    <div
      ref={menu}
      class="cs-selection-menu"
      style={{ left: `${props.position!.x}px`, top: `${props.position!.y}px` }}
      role="menu"
      aria-label={label("Selection actions", "Ações da seleção")}
      data-selection-context-menu
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={menuFocusOwner.onKeyDown}
    >
      <MenuItem icon={<LucideCopy size={15} />} label={label("Copy", "Copiar")} shortcut={formatCommandShortcut(["primary", "C"], props.isMac)} onClick={() => run(props.onCopy)} />
      <MenuItem icon={<LucideScissors size={15} />} label={label("Cut", "Recortar")} shortcut={formatCommandShortcut(["primary", "X"], props.isMac)} onClick={() => run(props.onCut)} />
      <MenuItem icon={<LucideCopyPlus size={15} />} label={label("Duplicate", "Duplicar")} shortcut={formatCommandShortcut(["primary", "D"], props.isMac)} onClick={() => run(props.onDuplicate)} />
      <div class="cs-selection-menu-separator" role="separator" />
      <MenuItem icon={<LucideScan size={15} />} label={label("Zoom to selection", "Zoom na seleção")} shortcut="F" onClick={() => run(props.onFrame)} />
      <Show when={props.canEnterModule}><MenuItem icon={<LucideLogIn size={15} />} label={label("Enter module", "Entrar no módulo")} onClick={() => run(props.onEnterModule)} /></Show>
      <Show when={props.selectedCount > 1}>
        <MenuItem icon={<LucideAlignStartVertical size={15} />} label={label("Align left", "Alinhar à esquerda")} onClick={() => run(() => props.onAlign("left"))} />
        <MenuItem icon={<LucideAlignStartHorizontal size={15} />} label={label("Align top", "Alinhar ao topo")} onClick={() => run(() => props.onAlign("top"))} />
      </Show>
      <Show when={props.selectedCount > 2}>
        <MenuItem icon={<LucideAlignHorizontalSpaceBetween size={15} />} label={label("Distribute horizontally", "Distribuir horizontalmente")} onClick={() => run(() => props.onDistribute("h"))} />
        <MenuItem icon={<LucideAlignVerticalSpaceBetween size={15} />} label={label("Distribute vertically", "Distribuir verticalmente")} onClick={() => run(() => props.onDistribute("v"))} />
      </Show>
      <Show when={props.selectedWireCount === 1}>
        <div class="cs-selection-menu-separator" role="separator" />
        <MenuItem icon={<LucideGitBranch size={15} />} label={label("Add junction", "Adicionar junção")} shortcut="J" onClick={() => run(props.onAddJunction)} />
      </Show>
      <div class="cs-selection-menu-separator" role="separator" />
      <MenuItem danger icon={<LucideTrash2 size={15} />} label={label("Delete", "Apagar")} shortcut="⌫" onClick={() => run(props.onDelete)} />
    </div>
  </Show>;
}

function MenuItem(props: { icon: JSX.Element; label: string; shortcut?: string; danger?: boolean; onClick: () => void }) {
  return <button type="button" tabIndex={-1} class="cs-selection-menu-item" classList={{ "is-danger": props.danger }} role="menuitem" onClick={props.onClick}>
    <span class="cs-selection-menu-icon" aria-hidden="true">{props.icon}</span>
    <span>{props.label}</span>
    <Show when={props.shortcut}><kbd>{props.shortcut}</kbd></Show>
  </button>;
}

export type MoreCommand = "run" | "mission" | "debug" | "vhdl" | "verilog" | "blif" | "ai" | "blueprint" | "fold" | "achievements" | "settings" | "support" | "reset" | "checkpoint";

export type MoreCommandMenuProps = {
  open: boolean;
  locale: LocaleId;
  aiEnabled: boolean;
  onOpenChange: (open: boolean) => void;
  onCommand: (command: MoreCommand) => void;
};

export function MoreCommandMenu(props: MoreCommandMenuProps) {
  let menu: HTMLDivElement | undefined;
  const menuFocusOwner = createMenuFocusOwner({
    open: () => props.open,
    menu: () => menu,
    onClose: () => props.onOpenChange(false),
  });
  const run = (command: MoreCommand) => {
    props.onOpenChange(false);
    props.onCommand(command);
  };
  const items = [ ["run", "menu.runSim"], ["mission", "menu.mission"], ["debug", "menu.debugger"], ["vhdl", "menu.exportVhdl"], ["verilog", "menu.copyVerilog"], ["blif", "menu.copyBlif"], ["blueprint", "menu.saveBlueprint"], ["fold", "menu.foldModule"], ["achievements", "menu.achievements"], ["settings", "menu.settings"], ["support", "menu.supportFaq"], ["reset", "menu.resetProgress"], ["checkpoint", "menu.checkpoint"] ] as const;
  return <Show when={props.open}><div ref={menu} id="studio-more-command-menu" class="cs-float absolute right-0 top-[calc(100%+6px)] z-40 min-w-[12.5rem] p-1" role="menu" aria-label={t("menu.more", props.locale)} onKeyDown={menuFocusOwner.onKeyDown}>{items.map(([command, key]) => <button type="button" role="menuitem" tabIndex={-1} class={`flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent ${command === "reset" ? "text-rose-200/90" : ""}`} data-menu-settings={command === "settings" ? "" : undefined} data-menu-support-faq={command === "support" ? "" : undefined} data-menu-reset-via-support={command === "reset" ? "" : undefined} data-fold-module={command === "fold" ? "" : undefined} data-make-chip={command === "fold" ? "" : undefined} onClick={() => run(command)}>{t(key, props.locale)}</button>)}<Show when={props.aiEnabled}><button type="button" role="menuitem" tabIndex={-1} class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" data-menu-ai-assist onClick={() => run("ai")}>{t("menu.aiAssist", props.locale)}</button></Show></div></Show>;
}
