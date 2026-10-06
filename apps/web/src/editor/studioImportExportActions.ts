import { prepareCircImport, failedCircPlacement } from "./studioCircImportPreparation";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { AnalyticsEvent } from "../lib/analytics";
import { parseCircXml, type ImportReport } from "@signal-foundry/logisim-compat";
import {
  packedDesignToSystemVerilog,
  packedDesignToVhdl,
  type PackedHdlDesign,
} from "@signal-foundry/hdl";
import { exportProjectFolder, type ProjectDocument } from "@signal-foundry/project-model";
import {
  gitCircuitDoc,
  gitFolderFilename,
  canSafelyPlaceImport,
  importClassificationSummary,
} from "./studioCircImport";
import {
  hdlCircuitName,
  hdlLanguageLabel,
  logisimImportStatus,
  packedHdlStatusKey,
} from "./studioHdlExport";
import { prepareScalarStudioHdlExport } from "./hdl/scalarExport";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import {
  buildPackedStudioNetlist,
  type PackedStudioIssueCode,
} from "./simulation/packedStudioNetlist";
import type { Netlist } from "@signal-foundry/simulator-js";
import { exportStudioCircuitAsLogisim } from "./studioLogisimExport";
import {
  exportStandardLogisimCircuit,
  standardLogisimExportIssue,
} from "./studioStandardLogisimExport";

export type StudioImportExportPorts = Readonly<{
  locale: () => LocaleId;
  binding: () => { circuitId: string; doc?: unknown } | null | undefined;
  canMutate: () => boolean;
  circuitName: string;
  project: ProjectDocument;
  /** Complete live workspace snapshot, including the current unsaved circuit body. */
  currentProject?: () => ProjectDocument;
  listComponents: () => readonly {
    id: unknown;
    typeId: string;
    x: number;
    y: number;
    label?: string;
  }[];
  listWires: () => readonly { id: unknown; points: number[] }[];
  listJunctions: () => readonly unknown[];
  circuitLibrary: () => Parameters<typeof buildPackedStudioNetlist>[2];
  dispatchGenerated: (command: ReturnType<typeof generatedPlacementCommand>) => void;
  setCircImportReport: (report: ImportReport) => void;
  setImportReport: (report: ImportReport) => void;
  setImportOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
  fitSelection: () => void;
  setVhdlText: (text: string) => void;
  setVhdlOpen: (open: boolean) => void;
  setSeededEmpty: (value: boolean) => void;
  refresh: () => void;
  fitCircuitToView: () => void;
  runSim: () => void;
  buildNetlist: () => Netlist | null;
  track: (event: Extract<AnalyticsEvent, { type: "export" }>) => void;
  writeClipboard: (text: string) => Promise<void>;
  downloadUrl: (url: string, filename: string) => void;
}>;

export function createStudioImportExportActions(p: StudioImportExportPorts) {
  function buildPackedHdlDesign(name: string): PackedHdlDesign | null | false {
    const binding = p.binding();
    if (!binding) return false;
    const packed = buildPackedStudioNetlist(
      p.listComponents() as never,
      p.listWires() as never,
      p.circuitLibrary(),
      p.listJunctions() as never,
    );
    if (!packed) return null;
    if (!packed.ok) {
      p.setStatus(
        t(packedHdlStatusKey(packed.code as PackedStudioIssueCode), p.locale()).replace(
          "{detail}",
          packed.detail,
        ),
      );
      return false;
    }
    return { name, netlist: packed.build.flat, ports: packed.build.ports };
  }

  function scalarHdlCodeOrReport(
    language: "verilog" | "vhdl",
    name: string,
    netlist: Netlist,
  ): string | null {
    const currentIds = new Set(p.listComponents().map((component) => String(component.id)));
    const result = prepareScalarStudioHdlExport(language, name, netlist, currentIds);
    if (result.ok) return result.code;
    if (result.visibleComponentIds.length > 0) {
      p.setSelectedIds([...result.visibleComponentIds]);
      p.setSelectedWireIds([]);
      p.setSelectedGroupId(null);
      p.setInspectorTab("props");
      p.setRightPanelOpen(true);
      p.fitSelection();
    }
    p.setStatus(
      t("status.hdlExportBlocked", p.locale())
        .replace("{language}", hdlLanguageLabel(language))
        .replace("{kinds}", result.gateKinds.join(", "))
        .replace("{count}", String(result.diagnosticCount)),
    );
    return null;
  }

  async function importCircFile(file: File): Promise<ImportReport | null> {
    const text = await file.text();
    let report = parseCircXml(text);
    p.setCircImportReport(report);
    if (
      report.ok &&
      canSafelyPlaceImport(report.items) &&
      p.binding() &&
      p.canMutate() &&
      report.placeables?.length
    ) {
      try {
        const generated = prepareCircImport(report);
        if (report.project?.xmlAttributes["signal-foundry-geometry"] !== "native-v1") {
          report = {
            ...report,
            warnings: [...report.warnings, t("status.logisimRerouted", p.locale())],
          };
          p.setCircImportReport(report);
        }
        p.dispatchGenerated(generatedPlacementCommand(generated, { origin: "logisim-import" }));
      } catch (error) {
        report = failedCircPlacement(report, error);
        p.setCircImportReport(report);
      }
    }
    importClassificationSummary(report.items);
    p.setStatus(
      logisimImportStatus(
        report.ok,
        String(report.profile),
        report.warnings.length,
        report.errors[0],
        t("status.seeShareReport", p.locale()),
        (err) => t("status.logisimImportFailed", p.locale()).replace("{err}", err),
        (profile) => t("status.logisimCirc", p.locale()).replace("{profile}", profile),
        (n) => t("status.logisimWarnSuffix", p.locale()).replace("{n}", n),
      ),
    );
    p.setInspectorTab("share");
    p.setRightPanelOpen(true);
    return report;
  }

  function exportGit() {
    const binding = p.binding();
    if (!binding) return;
    const project = p.currentProject?.() ?? p.project;
    const circuitDoc =
      (p.currentProject && project.circuitDocuments[String(binding.circuitId)]) ||
      gitCircuitDoc(
        String(binding.circuitId),
        p.circuitName,
        p.listComponents() as never,
        p.listWires() as never,
      );
    const files = exportProjectFolder(project, {
      [String(binding.circuitId)]: circuitDoc as never,
    });
    const blob = new Blob([files.map((f) => `--- ${f.path}\n${f.content}`).join("\n")], {
      type: "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = gitFolderFilename(project.name);
    a.click();
    URL.revokeObjectURL(url);
    p.setStatus(t("status.exportedFiles", p.locale()).replace("{n}", String(files.length)));
    p.track({ type: "export", kind: "git" });
  }

  function exportCirc(format: "native" | "standard" = "native") {
    const components = p.listComponents();
    const issue = format === "standard" ? standardLogisimExportIssue(components) : null;
    if (issue) {
      const message = t("status.logisimExportBlocked", p.locale()).replace("{detail}", issue);
      p.setStatus(message);
      return message;
    }
    const netlist = format === "standard" ? p.buildNetlist() : null;
    if (format === "standard" && !netlist) return;
    const result =
      format === "standard"
        ? exportStandardLogisimCircuit(p.circuitName || "main", components, netlist!)
        : exportStudioCircuitAsLogisim(
            p.project.name,
            p.circuitName || "main",
            p.listComponents(),
            p.listWires(),
          );
    if (!result.ok) {
      const detail = result.issues[0]?.message ?? "unsupported component or wire";
      const message = t("status.logisimExportBlocked", p.locale()).replace("{detail}", detail);
      p.setStatus(message);
      return message;
    }
    const stem =
      (p.circuitName.replace(/\W+/g, "_") || "circuit") + (format === "standard" ? "_logisim" : "");
    const url = URL.createObjectURL(new Blob([result.xml], { type: "application/xml" }));
    p.downloadUrl(url, `${stem}.circ`);
    const message = t(
      format === "standard" ? "status.logisimStandardExported" : "status.logisimExported",
      p.locale(),
    ).replace("{name}", `${stem}.circ`);
    p.setStatus(message);
    p.track({ type: "export", kind: "circ" });
    return message;
  }

  function exportVhdl() {
    const name = hdlCircuitName(p.circuitName);
    const packed = buildPackedHdlDesign(name);
    if (packed === false) return;
    const nl = packed ? null : p.buildNetlist();
    if (!packed && !nl) return;
    const text = packed ? packedDesignToVhdl(packed) : scalarHdlCodeOrReport("vhdl", name, nl!);
    if (text === null) return;
    p.setVhdlText(text);
    p.setVhdlOpen(true);
    p.setStatus(t("status.vhdlReady", p.locale()));
    p.track({ type: "export", kind: "vhdl" });
  }

  function exportVerilog() {
    const name = hdlCircuitName(p.circuitName);
    const packed = buildPackedHdlDesign(name);
    if (packed === false) return;
    const nl = packed ? null : p.buildNetlist();
    if (!packed && !nl) return;
    const text = packed
      ? packedDesignToSystemVerilog(packed)
      : scalarHdlCodeOrReport("verilog", name, nl!);
    if (text === null) return;
    void p.writeClipboard(text).then(() => {
      p.setStatus(t("status.verilogCopied", p.locale()));
      p.track({ type: "export", kind: "verilog" });
    });
  }

  function onImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const report = parseCircXml(String(reader.result ?? ""));
      p.setImportReport(report);
      p.setImportOpen(true);
      if (
        report.ok &&
        canSafelyPlaceImport(report.items) &&
        p.binding() &&
        p.canMutate() &&
        report.placeables.length
      ) {
        let generated;
        try {
          generated = prepareCircImport(report);
        } catch (error) {
          const failed = failedCircPlacement(report, error);
          p.setImportReport(failed);
          p.setStatus(
            t("status.logisimImportFailed", p.locale()).replace("{err}", failed.errors.at(-1)!),
          );
          return;
        }
        if (report.project?.xmlAttributes["signal-foundry-geometry"] !== "native-v1") {
          p.setImportReport({
            ...report,
            warnings: [...report.warnings, t("status.logisimRerouted", p.locale())],
          });
        }
        p.dispatchGenerated(generatedPlacementCommand(generated));
        p.setSeededEmpty(true);
        p.refresh();
        queueMicrotask(() => {
          p.fitCircuitToView();
          p.runSim();
        });
        p.setStatus(
          t("status.importedParts", p.locale())
            .replace("{parts}", String(generated.components.length))
            .replace("{wires}", String(generated.wires.length)),
        );
      } else {
        p.setStatus(
          report.ok
            ? t("status.importClassified", p.locale())
            : t("status.importBlocked", p.locale()),
        );
      }
      p.track({ type: "export", kind: "logisim-import" });
    };
    reader.readAsText(file);
  }

  return {
    importCircFile,
    exportGit,
    exportCirc,
    exportVhdl,
    exportVerilog,
    scalarHdlCodeOrReport,
    buildPackedHdlDesign,
    onImportFile,
  };
}
