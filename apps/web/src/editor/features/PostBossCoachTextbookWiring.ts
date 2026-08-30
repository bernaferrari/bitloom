import {
  addMissionWire,
  placeMissionComponent,
  updateMissionComponent,
} from "./MissionActionPorts";
import {
  ADD2_SOLUTION,
  MUTEX_LIGHT_SOLUTION,
  aluBitTextbookPlan,
  cmpGtTextbookPlan,
  counter2TextbookPlan,
  dec24TextbookPlan,
  edgeRiseTextbookPlan,
  fullAdderTextbookPlan,
  halfAddTextbookPlan,
  jkFfTextbookPlan,
  memBitTextbookPlan,
  muxTextbookPlan,
  priEncTextbookPlan,
  romLutTextbookPlan,
  seq10TextbookPlan,
  setupLiveTextbookPlan,
  srNorTextbookPlan,
  trafficTextbookPlan,
  twoFfTextbookPlan,
} from "../../lib/firstHour";
import { uiText as t } from "../../lib/i18n";
import { placeLabelsCopy, placeWhatCopy } from "../../lib/placeTokenCopy";
import { getPredictionLocked, setPredDraft } from "../../lib/predGate";
import { patchSession } from "../../lib/studioSession";
import type { CoachComponent, PostBossCoachController } from "./PostBossCoachTypes";

const TEXTBOOK_WIRING_MISSIONS = new Set([
  "sf.two-ff",
  "sf.edge-rise",
  "sf.sr-nor",
  "sf.counter2",
  "sf.cmp-gt",
  "sf.setup-live",
  "sf.reg-hold",
  "sf.seq-10",
  "sf.rom-lut",
  "sf.pri-enc",
  "sf.dec24",
  "sf.mem-bit",
  "sf.alu-bit",
  "sf.jk-ff",
  "sf.traffic",
  "sf.add2",
  "sf.mutex-light",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
]);

export function handlesTextbookWiringMission(missionId: string | undefined): boolean {
  return missionId != null && TEXTBOOK_WIRING_MISSIONS.has(missionId);
}

export function runTextbookWiringPostBossCoachAction(
  controller: PostBossCoachController,
  mid: string | undefined,
  comps: CoachComponent[],
): boolean {
  const {
    actions,
    locale,
    setPredictionLocked,
    setSelectedIds,
    setInspectorTab,
    setStatus,
    setTool,
  } = controller;

  if (mid === "sf.two-ff") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = twoFfTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("ASYNC/CLK and S1/SYNC", locale),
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
    while (comps2.filter((c) => c.typeId === "C-REGISTER").length < 2) {
      placeMissionComponent(actions, "C-REGISTER", {
        x: 320 + comps2.filter((c) => c.typeId === "C-REGISTER").length * 140,
        y: 160,
      });
      comps2 = actions.readComponents().map((c) => ({
        id: String(c.id),
        typeId: c.typeId,
        x: c.x,
        y: c.y,
        label: c.label,
      }));
    }
    plan = twoFfTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Two-flop sync assembled", locale),
      ),
    );
  } else if (mid === "sf.edge-rise") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = edgeRiseTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/CLK and Y", locale)),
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
    plan = edgeRiseTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Rising edge detector assembled", locale),
      ),
    );
  } else if (mid === "sf.sr-nor") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = srNorTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("S/R and Q", locale)),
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
    plan = srNorTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("NOR SR latch assembled", locale),
      ),
    );
  } else if (mid === "sf.counter2") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = counter2TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("CLK and Q0/Q1", locale),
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
    plan = counter2TextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("2-bit counter assembled", locale),
      ),
    );
  } else if (mid === "sf.cmp-gt") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = cmpGtTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B and Y", locale)),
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
    plan = cmpGtTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("GT comparator assembled", locale),
      ),
    );
  } else if (mid === "sf.setup-live" || mid === "sf.reg-hold") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = setupLiveTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("D/CLK and Q", locale)),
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
    plan = setupLiveTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Register hold assembled", locale),
      ),
    );
  } else if (mid === "sf.seq-10") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = seq10TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/CLK and Y", locale)),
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
    plan = seq10TextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Seq-10 detector assembled", locale),
      ),
    );
  } else if (mid === "sf.rom-lut") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = romLutTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B and Y", locale)),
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
    plan = romLutTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("XOR LUT assembled", locale)),
    );
  } else if (mid === "sf.pri-enc") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = priEncTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A/B and Y1/Y0/V", locale),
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
    plan = priEncTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Priority encoder assembled", locale),
      ),
    );
  } else if (mid === "sf.dec24") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = dec24TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A/B and Y0..Y3", locale),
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
    plan = dec24TextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("2-to-4 decoder assembled", locale),
      ),
    );
  } else if (mid === "sf.mem-bit") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = memBitTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("D/WE/CLK and Q", locale),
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
    plan = memBitTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Write-enable bit cell assembled", locale),
      ),
    );
  } else if (mid === "sf.alu-bit") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = aluBitTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B/OP and Y", locale)),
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
    plan = aluBitTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("ALU bit slice assembled", locale),
      ),
    );
  } else if (mid === "sf.jk-ff") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = jkFfTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("J/K/CLK and Q", locale),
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
    plan = jkFfTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("JK flip-flop assembled", locale),
      ),
    );
  } else if (mid === "sf.traffic") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = trafficTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("Q0/Q1 and G/Y/R", locale),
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
    plan = trafficTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Traffic lamps assembled", locale),
      ),
    );
  } else if (mid === "sf.add2" || mid === "sf.mutex-light") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const code = actions.readComponents().find((c) => c.typeId === "C-CODE");
    const sol = mid === "sf.add2" ? ADD2_SOLUTION : MUTEX_LIGHT_SOLUTION;
    if (!code) {
      setStatus(t("status.codeMissingSeed", locale));
      return false;
    }
    updateMissionComponent(actions, code.id as never, {
      code: sol,
      label: mid === "sf.add2" ? "ADD2" : "MUTEX",
    });
    setSelectedIds([code.id as string]);
    setInspectorTab("props");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy(mid === "sf.add2" ? "2-bit ripple written" : "One-hot SAFE written", locale),
      ),
    );
  } else if (mid === "sf.mux21") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = muxTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B/S and Y", locale)),
      );
      return false;
    }
    for (const p of plan.places) placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    const comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    plan = muxTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(t("status.testing", locale).replace("{what}", placeWhatCopy("MUX wired", locale)));
  } else if (mid === "sf.half-add") {
    if (!getPredictionLocked()) {
      setPredDraft({ Sum: "0", Carry: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = halfAddTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A/B and Sum/Carry", locale),
        ),
      );
      return false;
    }
    for (const p of plan.places) placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    const comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    plan = halfAddTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Half-adder wired", locale)),
    );
  } else if (mid === "sf.full-add") {
    if (!getPredictionLocked()) {
      setPredDraft({ Sum: "0", Cout: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let plan = fullAdderTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A/B/Cin and Sum/Cout", locale),
        ),
      );
      return false;
    }
    for (const p of plan.places) {
      placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
    }
    const comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    plan = fullAdderTextbookPlan(comps2);
    if (!plan) return false;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Textbook full-adder assembled", locale),
      ),
    );
  }
  return true;
}
