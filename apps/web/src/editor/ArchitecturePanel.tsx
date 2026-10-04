import { Button } from "@signal-foundry/ui";
import { For } from "solid-js";
import { CPU_FACTORIES, type IsaFamily } from "../lib/cpuFactoriesMulti";
import { cpuFactoryCopy } from "../lib/cpuFactoryCopy";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { isaFamilyCopy } from "../lib/isaCopy";
import { ISA_FAMILIES, type IsaFamilyId } from "../lib/isaLab";
import { CoreLabPanel } from "./CoreLabPanel";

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
      <p class="mb-3 text-xs leading-relaxed text-muted-foreground" data-arch-help>
        {t("arch.help", props.locale)}
      </p>
      <details
        class="mb-3 rounded border border-info/20 bg-info/10 px-2 py-1.5 text-xs leading-snug"
        data-arch-tip
      >
        <summary>
          {props.locale === "pt-BR" ? "Como usar os exemplos" : "How these examples work"}
        </summary>
        <div class="font-650 opacity-90" data-arch-tip-goal>
          {t("arch.tipGoal", props.locale)}
        </div>
        <div class="opacity-85" data-arch-tip-blurb>
          {t("arch.tipBlurb", props.locale)}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-arch-support-faq
          onClick={props.onOpenSupport}
        >
          {t("arch.supportFaq", props.locale)}
        </button>
      </details>
      <details class="cs-workbench-section" open>
        <summary>{t("rail.stateMachines", props.locale)}</summary>
        <p class="mb-2 text-xs text-muted-foreground">{t("studio.fsmPhotoBlurb", props.locale)}</p>
        <div class="mb-3 flex flex-col gap-1.5">
          <Button
            size="sm"
            variant="soft"
            data-arch-fsm-traffic
            onClick={() => props.onPlaceFsm("traffic")}
          >
            {t("rail.placeTrafficFsm", props.locale)}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            data-arch-fsm-counter
            onClick={() => props.onPlaceFsm("counter")}
          >
            {t("rail.placeCounterFsm", props.locale)}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            data-arch-fsm-bluespec
            onClick={props.onExportFsmBluespec}
          >
            {t("status.copyBluespecFsm", props.locale)}
          </Button>
        </div>
      </details>
      <details class="cs-workbench-section">
        <summary>
          {props.locale === "pt-BR" ? "Simulador de processador" : "Processor simulator"}
        </summary>
        <div class="mb-3 rounded-xl border border-accent/25 bg-accent/5 p-2.5" data-arch-core-lab>
          <CoreLabPanel mode="single" onCpi={props.onCoreMetrics} onPass={props.onCorePass} />
        </div>
      </details>
      <details class="cs-workbench-section">
        <summary>{t("rail.cpuFactories", props.locale)}</summary>
        <div class="cs-fig-section-title">{t("arch.isaFamily", props.locale)}</div>
        <div class="mb-3 flex flex-wrap gap-1.5" data-arch-isa>
          <For each={["riscv", "arm", "x86", "lc3", "beta"] as const}>
            {(id) => {
              const entry = ISA_FAMILIES.find((candidate) => candidate.id === id);
              return (
                <button
                  type="button"
                  class="cs-lens-btn"
                  data-arch-isa-id={id}
                  aria-pressed={props.isaFamily === id}
                  onClick={() => props.onIsaFamilyChange(id)}
                >
                  {entry
                    ? isaFamilyCopy(entry.id, props.locale, entry).short ||
                      isaFamilyCopy(entry.id, props.locale, entry).title
                    : id}
                </button>
              );
            }}
          </For>
        </div>
        <p class="mb-3 text-xs text-muted-foreground" data-arch-isa-blurb>
          {family() ? isaFamilyCopy(family()!.id, props.locale, family()!).blurb : ""}
        </p>
        <div class="mb-3 flex flex-col gap-1.5">
          <For
            each={CPU_FACTORIES.filter(
              (factory) => factory.isaFamily === (props.isaFamily as IsaFamily),
            )}
          >
            {(factory) => (
              <button
                type="button"
                class="cs-factory-card"
                data-arch-factory={factory.id}
                onClick={() => props.onPlaceCpuFactory(factory.id)}
              >
                <div class="text-xs font-semibold">
                  {cpuFactoryCopy(factory.id, props.locale, factory).title}
                </div>
                <div class="text-xs text-muted-foreground">
                  {cpuFactoryCopy(factory.id, props.locale, factory).blurb}
                </div>
              </button>
            )}
          </For>
        </div>
      </details>
      <details class="cs-workbench-section">
        <summary>{t("rail.hdlExport", props.locale)}</summary>
        <div class="flex flex-col gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            data-arch-export-bluespec
            onClick={props.onExportNetlistBluespec}
          >
            {t("status.copyBluespecNetlist", props.locale)}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            data-arch-export-verilog
            onClick={props.onExportVerilog}
          >
            {t("status.copyVerilogStructural", props.locale)}
          </Button>
        </div>
      </details>
    </div>
  );
}
