import type { ImportReport } from "@signal-foundry/logisim-compat";
import { type LocaleId } from "../lib/i18n";
import { TransferImportDialog } from "./TransferImportDialog";
import { TransferVhdlDialog } from "./TransferVhdlDialog";

export function TransferDialogs(props: {
  locale: LocaleId;
  vhdlOpen: boolean;
  vhdlText: string;
  importOpen: boolean;
  importReport: ImportReport | null;
  onCloseVhdl: () => void;
  onCloseImport: () => void;
  onCopiedVhdl: () => void;
  onImportFile: (file: File) => void;
  onOpenImportSupport: () => void;
}) {
  return (
    <>
      <TransferVhdlDialog
        locale={props.locale}
        open={props.vhdlOpen}
        text={props.vhdlText}
        onClose={props.onCloseVhdl}
        onCopied={props.onCopiedVhdl}
      />
      <TransferImportDialog
        locale={props.locale}
        open={props.importOpen}
        report={props.importReport}
        onClose={props.onCloseImport}
        onImportFile={props.onImportFile}
        onOpenSupport={props.onOpenImportSupport}
      />
    </>
  );
}
