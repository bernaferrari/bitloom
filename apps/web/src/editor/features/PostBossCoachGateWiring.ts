import {
  addMissionWire,
  addMissionWires,
  placeMissionComponent,
  placeMissionComponents,
} from "./MissionActionPorts";
import {
  andTextbookPlan,
  binarySpineSpec,
  binarySpineTextbookPlan,
  firstLightTextbookPlan,
  muxSpineSpec,
  muxSpineTextbookPlan,
  orCoverTextbookPlan,
} from "../../lib/firstHour";
import { uiText as t } from "../../lib/i18n";
import { placeLabelsCopy, placeWhatCopy } from "../../lib/placeTokenCopy";
import { getPredictionLocked, setPredDraft } from "../../lib/predGate";
import { patchSession } from "../../lib/studioSession";
import type { CoachComponent, PostBossCoachController } from "./PostBossCoachTypes";

const GATE_WIRING_MISSIONS = new Set([
  "sf.blink",
  "sf.first-light",
  "sf.inverter",
  "sf.and",
  "sf.or-cover",
]);

export function handlesGateWiringMission(missionId: string | undefined): boolean {
  return (
    (missionId != null && GATE_WIRING_MISSIONS.has(missionId)) ||
    binarySpineSpec(missionId) != null ||
    muxSpineSpec(missionId) != null
  );
}

export function runGateWiringPostBossCoachAction(
  controller: PostBossCoachController,
  mid: string | undefined,
  comps: CoachComponent[],
): boolean {
  const { actions, locale, setPredictionLocked, setStatus, setTool } = controller;

  if (mid === "sf.blink" || mid === "sf.first-light" || mid === "sf.inverter") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "1" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = firstLightTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A and Y", locale)),
      );
      return false;
    }
    placeMissionComponents(actions, plan.places);
    const comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    plan = firstLightTextbookPlan(comps2);
    if (!plan) return false;
    addMissionWires(actions, plan.wires);
    setTool("select");
    setStatus(t("status.firstLightWired", locale));
  } else if (mid === "sf.and") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = andTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B and Y", locale)),
      );
      return false;
    }
    for (const p of plan.places) {
      placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    }
    // Yjs/place can lag one tick — re-list and force AND if missing
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-AND") && plan.places[0]) {
      const p0 = plan.places[0]!;
      placeMissionComponent(actions, "C-AND", { x: p0.x, y: p0.y });
      comps2 = actions.readComponents().map((c) => ({
        id: String(c.id),
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
      }));
    }
    if (!comps2.some((c) => c.typeId === "C-AND")) {
      setStatus(t("status.couldNotPlaceAnd", locale));
      return false;
    }
    plan = andTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("AND gate wired", locale)),
    );
  } else if (mid === "sf.or-cover") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = orCoverTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B and Y", locale)),
      );
      return false;
    }
    for (const p of plan.places) {
      placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    }
    // Yjs/place can lag one tick — re-list and force OR if missing
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-OR") && plan.places[0]) {
      const p0 = plan.places[0]!;
      placeMissionComponent(actions, "C-OR", { x: p0.x, y: p0.y });
      comps2 = actions.readComponents().map((c) => ({
        id: String(c.id),
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
      }));
    }
    if (!comps2.some((c) => c.typeId === "C-OR")) {
      setStatus(t("status.couldNotPlaceAnd", locale));
      return false;
    }
    plan = orCoverTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("OR gate wired", locale)),
    );
  } else if (binarySpineSpec(mid)) {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const spec0 = binarySpineSpec(mid)!;
    let plan = binarySpineTextbookPlan(mid, comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy(`${spec0.aLabel}/${spec0.bLabel} and ${spec0.yLabel}`, locale),
        ),
      );
      return false;
    }
    for (const p of plan.places) {
      placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === spec0.gateType) && plan.places[0]) {
      const p0 = plan.places[0]!;
      placeMissionComponent(actions, spec0.gateType, { x: p0.x, y: p0.y });
      comps2 = actions.readComponents().map((c) => ({
        id: String(c.id),
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
      }));
    }
    if (!comps2.some((c) => c.typeId === spec0.gateType)) {
      setStatus(t("status.couldNotPlaceAnd", locale));
      return false;
    }
    plan = binarySpineTextbookPlan(mid, comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy(spec0.gateType === "C-OR" ? "OR gate wired" : "AND gate wired", locale),
      ),
    );
  } else if (muxSpineSpec(mid)) {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const ms = muxSpineSpec(mid)!;
    let plan = muxSpineTextbookPlan(mid, comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy(`${ms.d0}/${ms.d1}/${ms.sel} and ${ms.y}`, locale),
        ),
      );
      return false;
    }
    for (const p of plan.places) placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-MUX2") && plan.places[0]) {
      const p0 = plan.places[0]!;
      placeMissionComponent(actions, "C-MUX2", { x: p0.x, y: p0.y });
      comps2 = actions.readComponents().map((c) => ({
        id: String(c.id),
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
      }));
    }
    plan = muxSpineTextbookPlan(mid, comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(t("status.testing", locale).replace("{what}", placeWhatCopy("MUX wired", locale)));
  }
  return true;
}
