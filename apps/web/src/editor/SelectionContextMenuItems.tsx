import { Show } from "solid-js";
import LucideAlignHorizontalSpaceBetween from "lucide-solid/icons/align-horizontal-space-between";
import LucideAlignStartHorizontal from "lucide-solid/icons/align-start-horizontal";
import LucideAlignStartVertical from "lucide-solid/icons/align-start-vertical";
import LucideAlignVerticalSpaceBetween from "lucide-solid/icons/align-vertical-space-between";
import LucideCopy from "lucide-solid/icons/copy";
import LucideCopyPlus from "lucide-solid/icons/copy-plus";
import LucideGitBranch from "lucide-solid/icons/git-branch";
import LucideGitMerge from "lucide-solid/icons/git-merge";
import LucideUnplug from "lucide-solid/icons/unplug";
import LucideLogIn from "lucide-solid/icons/log-in";
import LucideScan from "lucide-solid/icons/scan";
import LucideScissors from "lucide-solid/icons/scissors";
import LucideTrash2 from "lucide-solid/icons/trash-2";
import { formatCommandShortcut } from "../lib/commandPalette";
import { showAddJunction, showDistribute, showGroupAlign } from "./editorCommandMenusModel";
import { SelectionContextMenuItem } from "./SelectionContextMenuItem";
import type { LocaleId } from "../lib/i18n";
import type { WireCrossingAnalysis } from "./wiring/wireCrossing";
import { wireCrossingCopy } from "./wiring/wireCrossingCopy";

export function SelectionContextMenuItems(props: {
  label: (en: string, pt: string) => string;
  isMac: boolean;
  selectedCount: number;
  selectedWireCount: number;
  canEnterModule: boolean;
  run: (action: () => void) => void;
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
  locale: LocaleId;
}) {
  return (
    <>
      <SelectionContextMenuItem
        icon={<LucideCopy size={15} />}
        label={props.label("Copy", "Copiar")}
        shortcut={formatCommandShortcut(["primary", "C"], props.isMac)}
        onClick={() => props.run(props.onCopy)}
      />
      <SelectionContextMenuItem
        icon={<LucideScissors size={15} />}
        label={props.label("Cut", "Recortar")}
        shortcut={formatCommandShortcut(["primary", "X"], props.isMac)}
        onClick={() => props.run(props.onCut)}
      />
      <SelectionContextMenuItem
        icon={<LucideCopyPlus size={15} />}
        label={props.label("Duplicate", "Duplicar")}
        shortcut={formatCommandShortcut(["primary", "D"], props.isMac)}
        onClick={() => props.run(props.onDuplicate)}
      />
      <div class="cs-selection-menu-separator" role="separator" />
      <SelectionContextMenuItem
        icon={<LucideScan size={15} />}
        label={props.label("Zoom to selection", "Zoom na seleção")}
        shortcut="F"
        onClick={() => props.run(props.onFrame)}
      />
      <Show when={props.canEnterModule}>
        <SelectionContextMenuItem
          icon={<LucideLogIn size={15} />}
          label={props.label("Enter module", "Entrar no módulo")}
          onClick={() => props.run(props.onEnterModule)}
        />
      </Show>
      <Show when={showGroupAlign(props.selectedCount)}>
        <SelectionContextMenuItem
          icon={<LucideAlignStartVertical size={15} />}
          label={props.label("Align left", "Alinhar à esquerda")}
          onClick={() => props.run(() => props.onAlign("left"))}
        />
        <SelectionContextMenuItem
          icon={<LucideAlignStartHorizontal size={15} />}
          label={props.label("Align top", "Alinhar ao topo")}
          onClick={() => props.run(() => props.onAlign("top"))}
        />
      </Show>
      <Show when={showDistribute(props.selectedCount)}>
        <SelectionContextMenuItem
          icon={<LucideAlignHorizontalSpaceBetween size={15} />}
          label={props.label("Distribute horizontally", "Distribuir horizontalmente")}
          onClick={() => props.run(() => props.onDistribute("h"))}
        />
        <SelectionContextMenuItem
          icon={<LucideAlignVerticalSpaceBetween size={15} />}
          label={props.label("Distribute vertically", "Distribuir verticalmente")}
          onClick={() => props.run(() => props.onDistribute("v"))}
        />
      </Show>
      <Show when={showAddJunction(props.selectedWireCount)}>
        <div class="cs-selection-menu-separator" role="separator" />
        <SelectionContextMenuItem
          icon={<LucideGitBranch size={15} />}
          label={props.label("Add junction", "Adicionar junção")}
          shortcut="J"
          onClick={() => props.run(props.onAddJunction)}
        />
      </Show>
      <Show when={props.crossing && props.selectedWireCount === 2 && props.selectedCount === 0}>
        <div class="cs-selection-menu-separator" role="separator" />
        <Show
          when={props.crossing?.kind !== "blocked"}
          fallback={
            <p
              class="px-3 py-2 text-xs text-muted-foreground"
              role="status"
              data-crossing-unavailable
            >
              {wireCrossingCopy(props.crossing!, props.locale).description}
            </p>
          }
        >
          <SelectionContextMenuItem
            icon={
              <Show when={props.crossing?.kind === "join"} fallback={<LucideUnplug size={15} />}>
                <LucideGitMerge size={15} />
              </Show>
            }
            label={wireCrossingCopy(props.crossing!, props.locale).label}
            shortcut="J"
            onClick={() => props.run(() => props.onChangeCrossing?.())}
          />
        </Show>
      </Show>
      <div class="cs-selection-menu-separator" role="separator" />
      <SelectionContextMenuItem
        danger
        icon={<LucideTrash2 size={15} />}
        label={props.label("Delete", "Apagar")}
        shortcut="⌫"
        onClick={() => props.run(props.onDelete)}
      />
    </>
  );
}
