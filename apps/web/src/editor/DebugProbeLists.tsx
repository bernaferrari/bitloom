import type { LocaleId } from "../lib/i18n";
import type { ProbeRow } from "./debugPanelModel";
import { DebugSignalList } from "./DebugSignalList";
import { DebugWatchList } from "./DebugWatchList";

export function DebugProbeLists(props: {
  locale: LocaleId;
  probes: ProbeRow[];
  watched: ProbeRow[];
  watches: string[];
  breakpoints?: string[];
  onInspect: (node: string) => void;
  onToggleWatch: (node: string) => void;
  onToggleBreakpoint: (node: string) => void;
}) {
  return (
    <>
      <DebugWatchList locale={props.locale} watched={props.watched} onInspect={props.onInspect} />
      <DebugSignalList
        locale={props.locale}
        probes={props.probes}
        watches={props.watches}
        breakpoints={props.breakpoints}
        onInspect={props.onInspect}
        onToggleWatch={props.onToggleWatch}
        onToggleBreakpoint={props.onToggleBreakpoint}
      />
    </>
  );
}
