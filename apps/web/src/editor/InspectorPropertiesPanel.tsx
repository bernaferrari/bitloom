import type { YComponent } from "@signal-foundry/collab";
import { createPackedLogicValue, type ComponentId, type PackedLogicValue } from "@signal-foundry/core";
import { getComponentDef } from "@signal-foundry/components";
import type { Logic } from "@signal-foundry/simulator-js";
import { For, Show } from "solid-js";
import { SymbolIcon } from "../components/SymbolIcon";
import { t, type LocaleId } from "../lib/i18n";
import type { ImplementationLevel } from "../lib/implementationDepth";
import { defaultCodeBlockSource, parseCodeBlock } from "@signal-foundry/simulator-js";
import { CmosForgePanel } from "./CmosForgePanel";
import { componentDisplayName } from "./labels";
import { PackedInputControl } from "./PackedInputControl";

type ProbeRow = { node: string; name: string; val: string };
type AlignDirection = "left" | "right" | "top" | "bottom";
type Axis = "h" | "v";

export type InspectorPropertiesPanelProps = {
  locale: LocaleId;
  selected: YComponent | null;
  selectedCount: number;
  components: readonly YComponent[];
  wireCount: number;
  simRunning: boolean;
  probes: readonly ProbeRow[];
  implementationLevel: ImplementationLevel;
  inputDrives: Readonly<Record<string, Logic>>;
  packedInputDrives: Readonly<Record<string, PackedLogicValue>>;
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenQuest: () => void;
  onAlign: (direction: AlignDirection) => void;
  onDistribute: (axis: Axis) => void;
  onGroup: () => void;
  onUngroup: () => void;
  onRotate: (degrees: 90 | -90) => void;
  onFlip: (axis: Axis) => void;
  onSnapToGrid: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onLabelChange: (id: ComponentId, label: string) => void;
  onVariantChange: (id: ComponentId, variant: string) => void;
  onMove: (id: ComponentId, position: { x: number; y: number }) => void;
  onImplementationLevelChange: (level: ImplementationLevel) => void;
  onElaboratePlace: (kind: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") => void;
  onMinispecPlace: (source: string) => void;
  onCodeToCircuit: (source: string) => void;
  onAluBitPlace: () => void;
  onLockChange: (id: ComponentId, locked: boolean) => void;
  onToggleInput: (id: ComponentId) => void;
  onPackedInputChange: (id: ComponentId, value: PackedLogicValue) => void;
  onCodeChange: (id: ComponentId, code: string) => void;
  onOpenSubcircuit: (component: YComponent) => void;
  onOpenCode: () => void;
};

const FORGE_TYPES = new Set(["C-NOT", "C-AND", "C-OR", "C-XOR", "C-NAND", "C-NOR", "C-CODE"]);
const INPUT_TYPES = new Set(["C-INPUT", "C-BUTTON", "C-SWITCH"]);

export function InspectorPropertiesPanel(props: InspectorPropertiesPanelProps) {
  const selectPreferred = () => {
    const preferred = ["C-NOT", "C-AND", "C-OR", "C-NAND", "C-NOR", "C-XOR", "C-CODE"];
    const component = props.components.find((entry) => preferred.includes(entry.typeId)) ?? props.components[0];
    if (component) props.onSelectComponent(component);
  };

  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto" data-properties-panel>
      <Show
        when={props.selected}
        fallback={props.selectedCount > 1 ? <MultiSelection {...props} /> : <BoardSummary {...props} onSelectPreferred={selectPreferred} />}
      >
        {(selected) => {
          const variants = () => {
            const definition = getComponentDef(selected().typeId) as { variants?: { id: string; name: string }[] } | undefined;
            return definition?.variants && definition.variants.length > 1 ? definition.variants : [];
          };
          const code = () => selected().code || defaultCodeBlockSource();
          return (
            <div class="space-y-0">
              <div class="cs-fig-section">
                <div class="flex items-center gap-2 px-3 pb-2 pt-3">
                  <SymbolIcon typeId={selected().typeId} class="size-10 bg-secondary/60" />
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-[13px] font-semibold tracking-normal">{componentDisplayName(selected())}</div>
                    <div class="truncate font-mono text-[12px] text-muted-foreground" title={selected().typeId}>{selected().typeId.replace(/^C-/, "")}</div>
                  </div>
                </div>
                <div class="cs-fig-row">
                  <span class="cs-fig-label">{t("design.name", props.locale)}</span>
                  <input class="cs-fig-input" value={selected().label ?? ""} placeholder={t("design.namePlaceholder", props.locale)} aria-label={t("props.componentLabel", props.locale)} data-props-label onInput={(event) => props.onLabelChange(selected().id, event.currentTarget.value)} />
                </div>
                <Show when={variants().length > 0}>
                  <div class="cs-fig-row">
                    <span class="cs-fig-label">{t("design.variant", props.locale)}</span>
                    <select class="cs-fig-input" value={selected().variant} aria-label={t("props.variant", props.locale)} data-props-variant onChange={(event) => props.onVariantChange(selected().id, event.currentTarget.value)}>
                      <For each={variants()}>{(variant) => <option value={variant.id}>{variant.name}</option>}</For>
                    </select>
                  </div>
                </Show>
                <Show when={FORGE_TYPES.has(selected().typeId)}>
                  <div class="cs-fig-section px-3 pb-3">
                    <CmosForgePanel typeId={selected().typeId} label={selected().label} {...(selected().code !== undefined ? { code: selected().code } : {})} level={props.implementationLevel} onLevel={props.onImplementationLevelChange} onElaboratePlace={props.onElaboratePlace} onMinispecPlace={props.onMinispecPlace} onCodeToCircuit={props.onCodeToCircuit} onAluBitPlace={props.onAluBitPlace} />
                  </div>
                </Show>
              </div>
              <div class="cs-fig-section">
                <div class="cs-fig-section-title">{t("insp.position", props.locale)}</div>
                <div class="grid grid-cols-2 gap-2 px-3 pb-2">
                  <Coordinate label="X" value={selected().x} onChange={(x) => props.onMove(selected().id, { x, y: selected().y })} />
                  <Coordinate label="Y" value={selected().y} onChange={(y) => props.onMove(selected().id, { x: selected().x, y })} />
                </div>
                <div class="cs-fig-row"><span class="cs-fig-label">{t("props.rotation", props.locale)}</span><span class="cs-fig-value tabular-nums">{selected().rotation ?? 0}°</span></div>
              </div>
              <ArrangeControls locale={props.locale} onRotate={props.onRotate} onFlip={props.onFlip} onSnapToGrid={props.onSnapToGrid} onBringToFront={props.onBringToFront} onSendToBack={props.onSendToBack} />
              <div class="cs-fig-section">
                <div class="cs-fig-section-title">{t("insp.layer", props.locale)}</div>
                <div class="cs-fig-row">
                  <span class="cs-fig-label">{t("sel.lock", props.locale)}</span>
                  <button type="button" class={`cs-fig-toggle ${selected().locked ? "on" : ""}`} aria-pressed={!!selected().locked} data-props-lock onClick={() => props.onLockChange(selected().id, !selected().locked)}>{selected().locked ? t("common.on", props.locale) : t("common.off", props.locale)}</button>
                </div>
                <Show when={INPUT_TYPES.has(selected().typeId)}>
                  <div class="cs-fig-row"><span class="cs-fig-label">{t("design.value", props.locale)}</span><button type="button" class="cs-fig-toggle on" data-props-toggle-input onClick={() => props.onToggleInput(selected().id)}>{(props.inputDrives[selected().id] ?? "0") === "0" ? "0 → 1" : "1 → 0"}</button></div>
                </Show>
                <Show when={/^C-BUS(1|4|8)-INPUT$/.test(selected().typeId)}>
                  <PackedInputControl
                    locale={props.locale}
                    value={props.packedInputDrives[selected().id]
                      ?? createPackedLogicValue(Array(Number(/^C-BUS(1|4|8)-/.exec(selected().typeId)?.[1] ?? 1)).fill("0"))}
                    onChange={(value) => props.onPackedInputChange(selected().id, value)}
                  />
                </Show>
                <Show when={selected().typeId === "C-CODE"}>
                  <div class="cs-fig-section">
                    <div class="cs-fig-section-title">{t("insp.function", props.locale)}</div>
                    <p class="mb-1.5 px-1 text-[12px] leading-snug text-muted-foreground">{t("share.editDefLive", props.locale)}</p>
                    <textarea class="cs-code-editor" spellcheck={false} rows={10} value={code()} data-props-code onInput={(event) => props.onCodeChange(selected().id, event.currentTarget.value)} />
                    <div class="mt-1.5 flex flex-wrap gap-1 px-0.5 text-[12px] text-muted-foreground">
                      <For each={parseCodeBlock(code()).inputs}>{(port) => <span class="rounded bg-muted/50 px-1.5 py-0.5 font-mono">in {port.name}</span>}</For>
                      <For each={parseCodeBlock(code()).outputs}>{(port) => <span class="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-primary">out {port.name}</span>}</For>
                    </div>
                  </div>
                </Show>
                <Show when={selected().typeId === "C-SUBCIRCUIT" && selected().refCircuitId}>
                  <div class="cs-fig-row"><span class="cs-fig-label">{t("design.child", props.locale)}</span><button type="button" class="cs-fig-link" data-open-chip-guts onClick={() => props.onOpenSubcircuit(selected())}>{t("design.open", props.locale)}</button></div>
                </Show>
              </div>
              <div class="cs-fig-section"><div class="cs-fig-section-title">{t("insp.code", props.locale)}</div><button type="button" class="cs-fig-primary mx-3 mb-3 flex h-8 w-[calc(100%-1.5rem)] items-center justify-center rounded-lg bg-secondary text-[12px] font-medium hover:bg-accent" data-props-open-code onClick={props.onOpenCode}>{t("rail.viewStructuralHdl", props.locale)}</button></div>
            </div>
          );
        }}
      </Show>
    </div>
  );
}

function BoardSummary(props: InspectorPropertiesPanelProps & { onSelectPreferred: () => void }) {
  return <div class="space-y-0"><div class="cs-fig-section"><div class="cs-fig-section-title">{t("board.title", props.locale)}</div><div class="cs-fig-row"><span class="cs-fig-label">{t("board.parts", props.locale)}</span><span class="cs-fig-value tabular-nums">{props.components.length}</span></div><div class="cs-fig-row"><span class="cs-fig-label">{t("board.wires", props.locale)}</span><span class="cs-fig-value tabular-nums">{props.wireCount}</span></div></div><Show when={props.simRunning && props.probes.length > 0}><div class="cs-fig-section"><div class="cs-fig-section-title">{t("design.liveSignals", props.locale)}</div><For each={props.probes.slice(0, 10)}>{(probe) => <div class="cs-probe-row"><span class="truncate">{probe.name}</span><span class="cs-probe-val" data-v={String(probe.val)}>{probe.val}</span></div>}</For></div></Show><div class="cs-insp-empty" data-design-empty><div class="cs-insp-empty-title">{t("empty.noSelection", props.locale)}</div><p class="cs-insp-empty-body">{t("empty.designBody", props.locale)}</p><div class="mt-3 flex flex-col gap-1.5 px-3 pb-3"><button type="button" class="cs-btn cs-btn--sm w-full" data-design-support-faq onClick={props.onOpenSupport}>{t("empty.designSupport", props.locale)}</button><button type="button" class="cs-btn cs-btn--sm w-full" data-design-select-first disabled={props.components.length === 0} onClick={props.onSelectPreferred}>{props.components.length ? t("empty.selectFirst", props.locale) : t("empty.boardEmpty", props.locale)}</button><button type="button" class="cs-btn cs-btn--ghost cs-btn--sm w-full" data-design-open-quest onClick={props.onOpenQuest}>{t("rail.backToQuest", props.locale)}</button></div></div></div>;
}

function MultiSelection(props: InspectorPropertiesPanelProps) {
  return <div class="space-y-0"><div class="cs-fig-section"><div class="cs-fig-section-title">{t("rail.selection", props.locale)}</div><div class="cs-fig-row"><span class="cs-fig-label">{t("design.count", props.locale)}</span><span class="cs-fig-value tabular-nums">{props.selectedCount}</span></div></div><div class="cs-fig-section"><div class="cs-fig-section-title">{t("insp.align", props.locale)}</div><div class="cs-fig-icons">{(["left", "right", "top", "bottom"] as const).map((direction) => <button type="button" class="cs-fig-icon" data-align={direction} onClick={() => props.onAlign(direction)}>{direction[0]!.toUpperCase()}</button>)}<button type="button" class="cs-fig-icon" data-distribute="h" onClick={() => props.onDistribute("h")}>H</button><button type="button" class="cs-fig-icon" data-distribute="v" onClick={() => props.onDistribute("v")}>V</button></div></div><div class="cs-fig-section"><div class="cs-fig-section-title">{t("rail.arrange", props.locale)}</div><div class="cs-fig-icons"><button type="button" class="cs-fig-icon" data-group onClick={props.onGroup}>G</button><button type="button" class="cs-fig-icon" data-ungroup onClick={props.onUngroup}>U</button><button type="button" class="cs-fig-icon" data-rotate="90" onClick={() => props.onRotate(90)}>↻</button><button type="button" class="cs-fig-icon" data-snap onClick={props.onSnapToGrid}>#</button></div></div></div>;
}

function ArrangeControls(props: Pick<InspectorPropertiesPanelProps, "locale" | "onRotate" | "onFlip" | "onSnapToGrid" | "onBringToFront" | "onSendToBack">) {
  return <div class="cs-fig-section"><div class="cs-fig-section-title">{t("rail.arrange", props.locale)}</div><div class="cs-fig-icons"><button type="button" class="cs-fig-icon" onClick={() => props.onRotate(90)}>↻</button><button type="button" class="cs-fig-icon" onClick={() => props.onRotate(-90)}>↺</button><button type="button" class="cs-fig-icon" onClick={() => props.onFlip("h")}>↔</button><button type="button" class="cs-fig-icon" onClick={() => props.onFlip("v")}>↕</button><button type="button" class="cs-fig-icon" onClick={props.onSnapToGrid}>#</button><button type="button" class="cs-fig-icon" onClick={props.onBringToFront}>⬆</button><button type="button" class="cs-fig-icon" onClick={props.onSendToBack}>⬇</button></div></div>;
}

function Coordinate(props: { label: "X" | "Y"; value: number; onChange: (value: number) => void }) {
  return <label class="cs-fig-xy"><span>{props.label}</span><input class="cs-fig-input" type="number" value={Math.round(props.value)} aria-label={props.label} onChange={(event) => { const value = Number(event.currentTarget.value); if (Number.isFinite(value)) props.onChange(value); }} /></label>;
}
