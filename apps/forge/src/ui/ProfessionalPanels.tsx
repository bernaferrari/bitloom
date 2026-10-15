import { useEffect, useState } from "react";
import { experimentStore } from "../state/experiments";
import { useStore } from "../state/store";
import { ExperimentPanel } from "./ExperimentPanel";
import { Inspector } from "./Inspector";
import { LeftPanel } from "./LeftPanel";
import "./professionalPanels.css";

const COMPACT = "(max-width: 960px)";

/** A local presentation choice; resizing follows the responsive default until the user chooses. */
export function useProfessionalPanels(preferClosed = false) {
  const [compact, setCompact] = useState(() => typeof matchMedia === "function" && matchMedia(COMPACT).matches);
  const [choice, setChoice] = useState<boolean | null>(null);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia(COMPACT);
    const changed = () => setCompact(query.matches);
    changed();
    query.addEventListener?.("change", changed);
    return () => query.removeEventListener?.("change", changed);
  }, []);
  return { open: choice ?? (!compact && !preferClosed), toggle: () => setChoice((previous) => !(previous ?? !compact)) };
}

/** Hidden side panels retain drafts. The single live experiment panel remains accessible in focus mode. */
export function ProfessionalPanels({ open, id }: { open: boolean; id: string }) {
  const experimenting = useStore(experimentStore, (state) => !!state.session);
  return <>
    <div className="cs-pro-parts-panel" id={`${id}-parts`} hidden={!open}><LeftPanel /></div>
    <div className="cs-inspector-stack" data-pro-experiment={open ? "rail" : "floating"} data-has-experiment={experimenting}>
      <ExperimentPanel />
      <div className="cs-pro-properties-panel" id={`${id}-properties`} hidden={!open}><Inspector /></div>
    </div>
  </>;
}
