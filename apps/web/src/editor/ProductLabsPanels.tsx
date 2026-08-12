import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { CoreLabPanel } from "./CoreLabPanel";
import { CPU_FACTORIES, type IsaFamily } from "../lib/cpuFactoriesMulti";
import { cpuFactoryCopy } from "../lib/cpuFactoryCopy";
import { t, type LocaleId } from "../lib/i18n";
import { ISA_FAMILIES, type IsaFamilyId } from "../lib/isaLab";
import { isaFamilyCopy } from "../lib/isaCopy";
import { RESEARCH_NODES, isNodeResearched, type ResearchProgress } from "../lib/researchTreeMulti";
import { researchNodeCopy, researchTrackCopy, unlockCopy } from "../lib/researchCopy";
import { UNLOCKS, isUnlocked, type UnlockProgress } from "../lib/unlocks";

export type ResearchPanelProps = {
  locale: LocaleId;
  unlocks: UnlockProgress;
  research: ResearchProgress;
  onOpenSupport: () => void;
  onCrystallize: (unlockId: string) => void;
  onResearch: (nodeId: string) => void;
};

export function ResearchPanel(props: ResearchPanelProps) {
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3" data-research-panel>
      <div class="cs-insp-empty-title mb-1">{t("research.title", props.locale)}</div>
      <p class="mb-3 text-[12px] leading-relaxed text-muted-foreground" data-research-help>{t("research.help", props.locale)}</p>
      <p class="mb-2 text-[12px] leading-snug text-muted-foreground" data-research-tip>{t("research.tip", props.locale)}</p>
      <button type="button" class="cs-btn cs-btn--xs mb-2 w-full" data-research-support-faq onClick={props.onOpenSupport}>{t("research.supportFaq", props.locale)}</button>
      <div class="flex flex-col gap-2">
        <div class="cs-fig-section-title">{t("research.crystallized", props.locale)}</div>
        <p class="mb-2 text-[12px] text-muted-foreground">{t("research.foldHint", props.locale)}</p>
        <div class="mb-3 flex flex-col gap-1.5">
          <For each={UNLOCKS}>
            {(unlock) => (
              <div class="cs-unlock-row" data-unlock={unlock.id} data-on={isUnlocked(unlock.id, props.unlocks) ? "1" : "0"}>
                <div><div class="text-[12px] font-semibold">{unlockCopy(unlock.id, props.locale, unlock).title}</div><div class="text-[12px] text-muted-foreground">{unlockCopy(unlock.id, props.locale, unlock).blurb}</div></div>
                <Show when={!isUnlocked(unlock.id, props.unlocks)} fallback={<span class="text-[12px] font-bold text-emerald-600">{t("research.earned", props.locale)}</span>}>
                  <Button size="xs" variant="soft" data-crystallize={unlock.id} onClick={() => props.onCrystallize(unlock.id)}>{t("rail.crystallize", props.locale)}</Button>
                </Show>
              </div>
            )}
          </For>
        </div>
        <div class="cs-fig-section-title">{t("rail.curriculumSpinePlain", props.locale)}</div>
        <For each={RESEARCH_NODES}>
          {(node) => {
            const done = () => isNodeResearched(node, props.research);
            const locked = () => !done() && node.requires.some((id) => !isNodeResearched(RESEARCH_NODES.find((entry) => entry.id === id) ?? node, props.research));
            return (
              <div class="cs-research-node" data-research-node={node.id} data-done={done() ? "1" : "0"} data-locked={locked() ? "1" : "0"}>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="text-[12px] font-semibold tracking-normal">{researchNodeCopy(node.id, props.locale, node).title}</div>
                    <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">{researchNodeCopy(node.id, props.locale, node).blurb}</div>
                    <div class="mt-1 text-[12px] uppercase tracking-wide text-muted-foreground">{researchTrackCopy(node.track, props.locale)} · ⭐{node.cost}</div>
                    <Show when={locked() && !done()}>
                      <div class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[12px] leading-snug" data-research-lock-tip data-research-lock-tip-node={node.id}>
                        <div class="font-650 opacity-90" data-research-lock-tip-goal>{t("research.lockTipGoal", props.locale)}</div>
                        <div class="opacity-85" data-research-lock-tip-blurb>{node.requires.length ? node.requires.join(" · ") + " · " : ""}{t("research.lockTipBlurb", props.locale)}</div>
                        <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-research-lock-support-faq onClick={props.onOpenSupport}>{t("research.lockSupport", props.locale)}</button>
                      </div>
                    </Show>
                  </div>
                  <Show when={!done()} fallback={<span class="text-[12px] font-bold text-emerald-600">{t("research.on", props.locale)}</span>}>
                    <Button size="xs" variant="soft" data-research-do={node.id} disabled={locked()} title={locked() ? t("research.requiresTitle", props.locale).replace("{list}", node.requires.join(", ") || t("research.earlier", props.locale)) : undefined} onClick={() => props.onResearch(node.id)}>{t("research.do", props.locale)}</Button>
                  </Show>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}

export type ArchitecturePanelProps = {
  locale: LocaleId;
  isaFamily: IsaFamilyId;
  onOpenSupport: () => void;
  onIsaFamilyChange: (family: IsaFamilyId) => void;
  onPlaceFsm: (example: "traffic" | "counter") => void;
  onExportFsmBluespec: () => void;
  onCoreMetrics: (cpi: number, ipc: number, stalls: number) => void;
  onCorePass: (programId: string) => void;
  onPlaceCpuFactory: (factoryId: string) => void;
  onExportNetlistBluespec: () => void;
  onExportVerilog: () => void;
};

export function ArchitecturePanel(props: ArchitecturePanelProps) {
  const family = () => ISA_FAMILIES.find((entry) => entry.id === props.isaFamily);
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3" data-arch-panel>
      <div class="cs-insp-empty-title mb-1">{t("arch.title", props.locale)}</div>
      <p class="mb-3 text-[12px] leading-relaxed text-muted-foreground" data-arch-help>{t("arch.help", props.locale)}</p>
      <div class="mb-3 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug" data-arch-tip>
        <div class="font-650 opacity-90" data-arch-tip-goal>{t("arch.tipGoal", props.locale)}</div><div class="opacity-85" data-arch-tip-blurb>{t("arch.tipBlurb", props.locale)}</div>
        <button type="button" class="cs-btn cs-btn--xs mt-1.5 w-full" data-arch-support-faq onClick={props.onOpenSupport}>{t("arch.supportFaq", props.locale)}</button>
      </div>
      <div class="cs-fig-section-title">{t("arch.isaFamily", props.locale)}</div>
      <div class="mb-3 flex flex-wrap gap-1.5" data-arch-isa>
        <For each={["riscv", "arm", "x86", "lc3", "beta"] as const}>{(id) => { const entry = ISA_FAMILIES.find((candidate) => candidate.id === id); return <button type="button" class="cs-lens-btn" data-arch-isa-id={id} aria-pressed={props.isaFamily === id} onClick={() => props.onIsaFamilyChange(id)}>{entry ? isaFamilyCopy(entry.id, props.locale, entry).short || isaFamilyCopy(entry.id, props.locale, entry).title : id}</button>; }}</For>
      </div>
      <p class="mb-3 text-[12px] text-muted-foreground" data-arch-isa-blurb>{family() ? isaFamilyCopy(family()!.id, props.locale, family()!).blurb : ""}</p>
      <div class="cs-fig-section-title">{t("rail.stateMachines", props.locale)}</div><p class="mb-2 text-[12px] text-muted-foreground">{t("studio.fsmPhotoBlurb", props.locale)}</p>
      <div class="mb-3 flex flex-col gap-1.5"><Button size="sm" variant="soft" data-arch-fsm-traffic onClick={() => props.onPlaceFsm("traffic")}>{t("rail.placeTrafficFsm", props.locale)}</Button><Button size="sm" variant="ghost" data-arch-fsm-counter onClick={() => props.onPlaceFsm("counter")}>{t("rail.placeCounterFsm", props.locale)}</Button><Button size="sm" variant="ghost" data-arch-fsm-bluespec onClick={props.onExportFsmBluespec}>{t("status.copyBluespecFsm", props.locale)}</Button></div>
      <div class="mb-3 rounded-xl border border-violet-500/25 bg-violet-500/5 p-2.5" data-arch-core-lab><CoreLabPanel mode="single" onCpi={props.onCoreMetrics} onPass={props.onCorePass} /></div>
      <div class="cs-fig-section-title">{t("rail.cpuFactories", props.locale)}</div><div class="mb-3 flex flex-col gap-1.5"><For each={CPU_FACTORIES.filter((factory) => factory.isaFamily === (props.isaFamily as IsaFamily))}>{(factory) => <button type="button" class="cs-factory-card" data-arch-factory={factory.id} onClick={() => props.onPlaceCpuFactory(factory.id)}><div class="text-[12px] font-semibold">{cpuFactoryCopy(factory.id, props.locale, factory).title}</div><div class="text-[12px] text-muted-foreground">{cpuFactoryCopy(factory.id, props.locale, factory).blurb}</div></button>}</For></div>
      <div class="cs-fig-section-title">{t("rail.hdlExport", props.locale)}</div><div class="flex flex-col gap-1.5"><Button size="sm" variant="ghost" data-arch-export-bluespec onClick={props.onExportNetlistBluespec}>{t("status.copyBluespecNetlist", props.locale)}</Button><Button size="sm" variant="ghost" data-arch-export-verilog onClick={props.onExportVerilog}>{t("status.copyVerilogStructural", props.locale)}</Button></div>
    </div>
  );
}
