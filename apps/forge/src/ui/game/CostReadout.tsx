import { useMemo } from "react";
import { formatArea } from "../../sim/area";
import { formatPs } from "../../sim/timing";
import { chipMetrics } from "../../state/chipLoop";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { useT } from "../useT";
import { specText } from "./specCopy";
import "./specPanel.css";

/**
 * What the board in front of you costs, always in view and never in the way (Shapez 2 / Factorio):
 * "2 gates · 48 ps · 1.2 µm²", in mono at the bottom right of a puzzle.
 */
export function CostReadout() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const circuit = project.circuits[active];
  const cost = useMemo(() => (circuit ? chipMetrics(circuit, project) : null), [circuit, project]);
  // An empty board costs nothing; there is nothing to say yet.
  if (!project.levelId || !cost?.gates) return null;
  const gates = cost.gates === 1 ? t("game.gatesOne") : t("game.gatesMany", { n: cost.gates });
  return (
    <output className="cs-cost-readout" aria-label={specText(locale, "cost")} title={specText(locale, "cost")}>
      {gates} · {cost.ps > 0 ? formatPs(cost.ps) : "0 ps"} · {formatArea(cost.um2)}
    </output>
  );
}
