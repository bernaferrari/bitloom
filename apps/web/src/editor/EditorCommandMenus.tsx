import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

type SelectionToolbarProps = {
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
  return <Show when={props.visible && props.position}><div class="cs-sel-toolbar absolute z-20 -translate-x-1/2" style={{ left: props.position!.left, top: props.position!.top, transform: "translate(-50%, calc(-100% - 10px))" }} role="toolbar" aria-label={t("sel.actions", props.locale)}><Command title={`${t("sel.duplicate", props.locale)} (⌘D)`} label={t("sel.duplicate", props.locale)} onClick={props.onDuplicate}>⧉</Command><Show when={props.inputSelected}><Command title={t("sel.flipBit", props.locale)} label={t("sel.flipBit", props.locale)} onClick={props.onFlipInput}>01</Command></Show><Command title={`${t("dock.delete", props.locale)} (⌫)`} label={t("dock.delete", props.locale)} danger onClick={props.onDelete}>⌫</Command><div class="cs-sel-sep" aria-hidden="true" /><Command title={t("chrome.rotate90", props.locale)} label={t("chrome.rotate", props.locale)} onClick={props.onRotate}>↻</Command><Show when={props.selectedCount > 1}><Command title={t("sel.group", props.locale)} label={t("sel.group", props.locale)} onClick={props.onGroup}>G</Command><Command title={t("chrome.alignLeft", props.locale)} label={t("chrome.alignLeft", props.locale)} onClick={props.onAlignLeft}>L</Command></Show><Command title={t("sel.bringFront", props.locale)} label={t("chrome.bringFront", props.locale)} onClick={props.onBringFront}>↑</Command></div></Show>;
}

function Command(props: { title: string; label: string; danger?: boolean; onClick: () => void; children: string }) { return <button type="button" class={`cs-sel-ico ${props.danger ? "cs-sel-danger" : ""}`} title={props.title} aria-label={props.label} onClick={props.onClick}>{props.children}</button>; }

type MoreCommandMenuProps = {
  open: boolean;
  locale: LocaleId;
  aiEnabled: boolean;
  onCommand: (command: "run" | "mission" | "debug" | "vhdl" | "verilog" | "blif" | "ai" | "blueprint" | "fold" | "achievements" | "settings" | "support" | "reset" | "checkpoint") => void;
};

export function MoreCommandMenu(props: MoreCommandMenuProps) {
  const items = [ ["run", "menu.runSim"], ["mission", "menu.mission"], ["debug", "menu.debugger"], ["vhdl", "menu.exportVhdl"], ["verilog", "menu.copyVerilog"], ["blif", "menu.copyBlif"], ["blueprint", "menu.saveBlueprint"], ["fold", "menu.foldModule"], ["achievements", "menu.achievements"], ["settings", "menu.settings"], ["support", "menu.supportFaq"], ["reset", "menu.resetProgress"], ["checkpoint", "menu.checkpoint"] ] as const;
  return <Show when={props.open}><div class="cs-float absolute right-0 top-[calc(100%+6px)] z-40 min-w-[12.5rem] p-1" role="menu">{items.map(([command, key]) => <button type="button" role="menuitem" class={`flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent ${command === "reset" ? "text-rose-200/90" : ""}`} data-menu-settings={command === "settings" ? "" : undefined} data-menu-support-faq={command === "support" ? "" : undefined} data-menu-reset-via-support={command === "reset" ? "" : undefined} data-fold-module={command === "fold" ? "" : undefined} data-make-chip={command === "fold" ? "" : undefined} onClick={() => props.onCommand(command)}>{t(key, props.locale)}</button>)}<Show when={props.aiEnabled}><button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" data-menu-ai-assist onClick={() => props.onCommand("ai")}>{t("menu.aiAssist", props.locale)}</button></Show></div></Show>;
}
