import type { NamedVersion } from "@signal-foundry/collab";
import { componentCopy } from "../lib/componentCopy";
import type { LocaleId } from "../lib/i18n";
import { VersionHistoryDiff } from "./VersionHistoryDiff";
import { VersionHistoryHeader } from "./VersionHistoryHeader";
import { VersionHistoryList } from "./VersionHistoryList";
import type { StudioCircuitDiff } from "./versionHistoryTypes";

export type { StudioCircuitDiff } from "./versionHistoryTypes";

type VersionHistoryPanelProps = {
  locale: LocaleId;
  name: string;
  versions: readonly NamedVersion[];
  diff: StudioCircuitDiff | null;
  comparedVersionId: string | null;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onOpenSupport: () => void;
  onClearDiff: () => void;
  onCompare: (version: NamedVersion) => void;
  onRestore: (version: NamedVersion) => void;
};

export function VersionHistoryPanel(props: VersionHistoryPanelProps) {
  const componentName = (typeId: string) =>
    componentCopy(typeId, props.locale, { name: typeId.replace(/^C-/, "") }).name ||
    typeId.replace(/^C-/, "");

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-history-panel>
      <VersionHistoryHeader
        locale={props.locale}
        name={props.name}
        onNameChange={props.onNameChange}
        onSave={props.onSave}
        onOpenSupport={props.onOpenSupport}
      />
      <VersionHistoryDiff
        locale={props.locale}
        diff={props.diff}
        componentName={componentName}
        onClearDiff={props.onClearDiff}
      />
      <VersionHistoryList
        locale={props.locale}
        versions={props.versions}
        comparedVersionId={props.comparedVersionId}
        onCompare={props.onCompare}
        onRestore={props.onRestore}
      />
    </div>
  );
}
