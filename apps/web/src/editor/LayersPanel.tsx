import type { CircuitLayer, YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import { For, Show } from "solid-js";
import { ACHIEVEMENTS, type AchievementState } from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { t, type LocaleId } from "../lib/i18n";
import { POCKET_MODULES, type OwnershipState } from "../lib/ownership";
import { moduleStateCopy, pocketModuleCopy } from "../lib/ownershipCopy";
import { ObjectTreePanel } from "./ObjectTreePanel";

type SupportTopic = "hierarchy" | "achievements";

type LayersPanelProps = {
  objectTreeFocusRequest: number;
  locale: LocaleId;
  layers: readonly CircuitLayer[];
  activeLayerId: string;
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  hierarchy: readonly string[];
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  ghostOtherLayers: boolean;
  ownership: OwnershipState;
  ownershipFrontier: { owned: number; borrowed: number; total: number };
  achievements: AchievementState;
  onOpenSupport: (topic: SupportTopic) => void;
  onGhostOtherLayersChange: (ghost: boolean) => void;
  onAddLayer: () => void;
  onToggleLayerVisibility: (layerId: string) => void;
  onSelectLayer: (layerId: string) => void;
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent: (componentId: ComponentId) => void;
  onSelectWire: (wireId: string) => void;
  onPlacePocketModule: (moduleId: string) => void;
  onPlaceCpuFactory: () => void;
};

export function LayersPanel(props: LayersPanelProps) {
  const layerName = (layer: CircuitLayer) => {
    const raw = String(layer.name || layer.id);
    const match = raw.match(/^(?:Floor|Layer)\s*(\d+)$/i);
    if (match) return t("layers.floorName", props.locale).replace("{n}", match[1]!);
    if (raw === "Layer" || raw === "Floor") return t("layers.floorName", props.locale).replace("{n}", "0");
    if (raw === "Logic" || raw === "Control" || raw === "Power") return raw;
    return raw;
  };

  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2" data-layer-stack>
      <div class="mb-2 px-1 text-[12px] font-700 text-foreground">{props.locale === "pt-BR" ? "Camadas" : "Layers"}</div>
      <div class="mb-2 flex items-center gap-2 px-1">
        <button type="button" class="cs-btn cs-btn--ghost min-h-9 flex-1 px-2 text-[12px]" aria-pressed={props.ghostOtherLayers} data-layers-ghost onClick={() => props.onGhostOtherLayersChange(!props.ghostOtherLayers)}>
          {props.ghostOtherLayers ? (props.locale === "pt-BR" ? "Atenuar outras" : "Ghost others") : (props.locale === "pt-BR" ? "Somente ativa" : "Solo active")}
        </button>
        <button type="button" class="cs-btn min-h-9 shrink-0 px-2 text-[12px]" data-layers-add onClick={props.onAddLayer}>{props.locale === "pt-BR" ? "+ Piso" : "+ Floor"}</button>
      </div>
      <ul class="flex flex-col gap-1">
        <For each={[...props.layers].reverse()}>
          {(layer) => {
            const count = () => props.components.filter((component) => (component.layerId ?? "L0") === layer.id).length;
            return (
              <li>
                <div class="flex items-center gap-1 rounded-xl border border-border/70 bg-black/20 p-1.5" classList={{ "ring-1 ring-sky-400/40": props.activeLayerId === layer.id }} data-layer-id={layer.id} data-layer-z={layer.z ?? 0}>
                  <button
                    type="button"
                    class="h-7 w-7 shrink-0 rounded-lg border border-border/80"
                    data-layer-visibility={layer.id}
                    title={layer.visible === false ? t("layers.showFloor", props.locale) : t("layers.hideFloor", props.locale)}
                    style={{ background: layer.visible === false ? "transparent" : (layer.color ?? "#38bdf8") }}
                    onClick={() => props.onToggleLayerVisibility(layer.id)}
                  />
                  <button type="button" class="min-w-0 flex-1 rounded-lg px-2 py-1 text-left" data-layer-select={layer.id} onClick={() => props.onSelectLayer(layer.id)}>
                    <div class="truncate text-[12px] font-600 text-foreground">{layerName(layer)}</div>
                    <div class="font-mono text-[12px] text-muted-foreground">{layer.id} · z={layer.z ?? 0} · {count()} parts</div>
                  </button>
                  <Show when={props.activeLayerId === layer.id}><span class="pr-1 text-[12px] font-700 uppercase text-sky-300">{props.locale === "pt-BR" ? "Ativa" : "Active"}</span></Show>
                </div>
              </li>
            );
          }}
        </For>
      </ul>
      <ObjectTreePanel
        focusRequest={props.objectTreeFocusRequest}
        locale={props.locale}
        hierarchy={props.hierarchy}
        components={props.components}
        wires={props.wires}
        nodeByCompPin={props.nodeByCompPin}
        values={props.values}
        selectedIds={props.selectedIds}
        selectedWireIds={props.selectedWireIds}
        onSelectComponent={props.onSelectComponent}
        onToggleComponent={props.onToggleComponent}
        onSelectWire={props.onSelectWire}
      />
      <details class="mt-3 border-t border-border/60 px-1 pt-2">
        <summary class="min-h-9 cursor-pointer py-2 text-[12px] font-600 text-muted-foreground">{props.locale === "pt-BR" ? "Módulos e conquistas" : "Modules and achievements"}</summary>
      <div class="pt-2" data-pocket-compose>
        <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground" data-pocket-title>{t("status.pocketModulesTitle", props.locale)}</div>
        <div class="mb-1 text-[12px] leading-snug text-muted-foreground" data-pocket-frontier data-pocket-owned={props.ownershipFrontier.owned} data-pocket-borrowed={props.ownershipFrontier.borrowed}>
          {t("status.pocketFrontier", props.locale).replace("{owned}", String(props.ownershipFrontier.owned)).replace("{total}", String(props.ownershipFrontier.total)).replace("{borrowed}", String(props.ownershipFrontier.borrowed))}
        </div>
        <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-pocket-support-faq onClick={() => props.onOpenSupport("hierarchy")}>{t("status.pocketSupport", props.locale)}</button>
        <div class="flex flex-col gap-1">
          <For each={POCKET_MODULES}>
            {(module) => (
              <button type="button" class="flex w-full items-center justify-between rounded-lg border border-border/50 px-2 py-1.5 text-left text-[12px] hover:bg-muted/30" data-pocket-module={module.id} onClick={() => props.onPlacePocketModule(module.id)} title={pocketModuleCopy(module.id, props.locale, module).blurb}>
                <span class="font-600">{pocketModuleCopy(module.id, props.locale, module).title}</span>
                <span class="font-mono text-[12px] text-muted-foreground">{moduleStateCopy(props.ownership.modules[module.id] ?? "borrowed", props.locale, { title: props.ownership.modules[module.id] ?? "borrowed" }).title}</span>
              </button>
            )}
          </For>
        </div>
        <button type="button" class="cs-btn cs-btn--sm mt-2 w-full" data-place-cpu-factory onClick={props.onPlaceCpuFactory}>{t("cta.nestRv32i", props.locale)}</button>
        <div class="mt-3 border-t border-border/50 pt-2" data-achievement-gallery>
          <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("settings.achievements", props.locale)} {props.achievements.unlocked.length}/{ACHIEVEMENTS.length}</div>
          <p class="mb-1 text-[12px] leading-snug text-muted-foreground" data-achievements-tip>{t("settings.achievementsTip", props.locale)}</p>
          <button type="button" class="cs-btn cs-btn--xs mb-1 w-full" data-achievements-support-faq onClick={() => props.onOpenSupport("achievements")}>{t("settings.achievementsSupport", props.locale)}</button>
          <ul class="flex max-h-36 flex-col gap-0.5 overflow-auto">
            <For each={ACHIEVEMENTS}>
              {(achievement) => (
                <li class="flex items-center gap-1.5 rounded px-1 py-0.5 text-[12px]" classList={{ "text-foreground": props.achievements.unlocked.includes(achievement.id), "text-muted-foreground/50": !props.achievements.unlocked.includes(achievement.id) }}>
                  <span class="w-4 text-center">{achievement.icon}</span>
                  <span class="min-w-0 flex-1 truncate font-600">{achievementCopy(achievement.id, props.locale, achievement).title}</span>
                  <Show when={props.achievements.unlocked.includes(achievement.id)}><span class="text-[12px] text-emerald-400/90">✓</span></Show>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      </details>
    </div>
  );
}
