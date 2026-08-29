import {
  addMissionWire,
  addMissionWires,
  deleteMissionComponent,
  deleteMissionWire,
  placeMissionComponent,
  placeMissionComponents,
  updateMissionComponent,
} from "./MissionActionPorts";
import { blueprintKeyPhrases } from "../../lib/blueprintCopy";
import { coachToastCopy } from "../../lib/coachToastCopy";
import { coreLabPassed, markCoreLabPass } from "../../lib/coreLabGate";
import {
  ADD2_SOLUTION,
  CODE_AND_SOLUTION,
  MUTEX_LIGHT_SOLUTION,
  PLA_SOP_SOLUTION,
  aluBitTextbookPlan,
  aluOrTextbookPlan,
  andTextbookPlan,
  binarySpineSpec,
  binarySpineTextbookPlan,
  branchPcTextbookPlan,
  cmpEqBridgeSegments,
  cmpGtTextbookPlan,
  counter2TextbookPlan,
  counter4TextbookPlan,
  dec24TextbookPlan,
  edgeRiseTextbookPlan,
  firstLightBridgeSegments,
  firstLightTextbookPlan,
  fsmToggleBridgeSegments,
  fullAdderTextbookPlan,
  gate1BossNandBridgeSegments,
  gray2TextbookPlan,
  halfAddTextbookPlan,
  jkFfTextbookPlan,
  memBitTextbookPlan,
  muxSpineSpec,
  muxSpineTextbookPlan,
  muxTextbookPlan,
  orCoverTextbookPlan,
  priEncTextbookPlan,
  regHoldBridgeSegments,
  regW4TextbookPlan,
  regfile2TextbookPlan,
  ring3TextbookPlan,
  romLutTextbookPlan,
  rv32iBuildSpineWires,
  rvDecodeTextbookPlan,
  seq10TextbookPlan,
  setupLiveTextbookPlan,
  shift2TextbookPlan,
  shiftRegBridgeSegments,
  srNorTextbookPlan,
  trafficTextbookPlan,
  twoFfTextbookPlan,
  uartShiftTextbookPlan,
  widthCodeSolution,
} from "../../lib/firstHour";
import { t } from "../../lib/i18n";
import {
  blueprintFailStatus,
  loadMissionProgress,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
} from "../../lib/missions";
import { placeLabelsCopy, placeWhatCopy } from "../../lib/placeTokenCopy";
import { getPredictionLocked, setPredDraft } from "../../lib/predGate";
import { checkExpect, DEMO_PROGRAMS, runProgram } from "../../lib/rv32iMini";
import { markCmosForgeOpened, patchSession } from "../../lib/studioSession";
import type { PostBossCoachController } from "./PostBossCoachTypes";
import {
  handlesAdvancedPostBossMission,
  runAdvancedPostBossCoachAction,
} from "./PostBossCoachAdvanced";

export function runPostBossCoachAction(controller: PostBossCoachController): void {
  const {
    actions,
    locale,
    getMission,
    getBossPhase,
    getCompletedMissions,
    setPredictionLocked,
    setStatus,
    setTool,
    setImplementationLevel: setImplLevel,
    setInspectorTab,
    setRightOpen,
    setRightPanelOpen,
    setSelectedIds,
    completeMission: completeMissionFoundry,
    grantAchievement,
    runMissionCheck,
  } = controller;
  const mid = getMission()?.id;
  const missionNow = getMission();
  // MIT commit-then-verify: lock first-row expected bits for every requirePrediction coach.
  if (
    missionNow?.requirePrediction &&
    !getPredictionLocked() &&
    (missionNow.outputs?.length ?? 0) > 0
  ) {
    const row = missionNow.rows?.[0];
    const draft: Record<string, "0" | "1"> = {};
    if (row?.out) {
      for (const k of missionNow.outputs) {
        const v = row.out[k];
        if (v === "0" || v === "1") draft[k] = v;
      }
    }
    if (Object.keys(draft).length === missionNow.outputs.length) {
      setPredDraft(draft);
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
  }
  const comps = actions.readComponents().map((c) => ({
    id: String(c.id),
    typeId: c.typeId,
    x: c.x,
    y: c.y,
    label: c.label,
  }));
  if (handlesAdvancedPostBossMission(mid)) {
    if (runAdvancedPostBossCoachAction(controller, mid, comps))
      scheduleMissionCheck(runMissionCheck);
    return;
  }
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
      return;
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
    if (!plan) return;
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
      return;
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
      return;
    }
    plan = andTextbookPlan(comps2);
    if (!plan) return;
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
      return;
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
      return;
    }
    plan = orCoverTextbookPlan(comps2);
    if (!plan) return;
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
      return;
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
      return;
    }
    plan = binarySpineTextbookPlan(mid, comps2);
    if (!plan) return;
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
      return;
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
    if (!plan) return;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(t("status.testing", locale).replace("{what}", placeWhatCopy("MUX wired", locale)));
  } else if (mid === "sf.two-ff") {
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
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
      return;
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
    if (!plan) return;
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Textbook full-adder assembled", locale),
      ),
    );
  } else if (mid === "sf.cmp-eq") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "1" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    // place XOR+NOT if missing then bridge
    if (!comps.some((c) => c.typeId === "C-XOR")) {
      const a =
        comps.find((c) => (c.label || "").toUpperCase() === "A") ||
        comps.find((c) => c.typeId === "C-INPUT");
      const y = comps.find((c) => c.typeId === "C-OUTPUT");
      if (a && y) {
        placeMissionComponent(actions, "C-XOR", {
          x: Math.round((a.x + y.x) / 2),
          y: a.y - 20,
        });
      }
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-NOT")) {
      const xor = comps2.find((c) => c.typeId === "C-XOR");
      const y = comps2.find((c) => c.typeId === "C-OUTPUT");
      if (xor && y) {
        placeMissionComponent(actions, "C-NOT", {
          x: Math.round((xor.x + y.x) / 2),
          y: y.y,
        });
      }
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = cmpEqBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A/B, XNOR (or XOR+NOT), Y", locale),
        ),
      );
      return;
    }
    addMissionWire(actions, segs.aToXor);
    addMissionWire(actions, segs.bToXor);
    if (segs.xorToNot.length) addMissionWire(actions, segs.xorToNot);
    addMissionWire(actions, segs.notToY);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy(
          segs.xorToNot.length ? "Equality comparator wired" : "XNOR gate wired A·B→Y",
          locale,
        ),
      ),
    );
  } else if (mid === "sf.code-and") {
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
    if (!code) {
      setStatus(t("status.placeCodeFirst", locale));
      return;
    }
    updateMissionComponent(actions, code.id as never, { code: CODE_AND_SOLUTION, label: "CODE" });
    setSelectedIds([code.id as string]);
    setInspectorTab("props");
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Code body set to y = a and b", locale),
      ),
    );
  } else if (mid === "sf.cmos-inv") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "1" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-NOT")) {
      const plan = firstLightTextbookPlan(comps2);
      if (plan) {
        for (const p of plan.places) placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
      }
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = firstLightBridgeSegments(comps2);
    if (segs && actions.readWires().length < 2) {
      addMissionWire(actions, segs.aToNot);
      addMissionWire(actions, segs.notToY);
    }
    try {
      markCmosForgeOpened();
    } catch {
      /* */
    }
    try {
      setImplLevel("cmos");
    } catch {
      /* */
    }
    const not = actions.readComponents().find((c) => c.typeId === "C-NOT");
    if (not) {
      setSelectedIds([not.id as string]);
      setInspectorTab("props");
      setRightPanelOpen(true);
      setImplLevel("cmos");
    }
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("CMOS inverter path ready — open Design for pMOS/nMOS", locale),
      ),
    );
  } else if (mid === "sf.or-static" || mid === "sf.voltage" || mid === "sf.fsm-door") {
    const m = getMission();
    const bp = m?.blueprint;
    if (!m || !bp) {
      setStatus(t("status.staticDeskMissing", locale));
      return;
    }
    setInspectorTab("mission");
    setRightOpen(true);
    const phrases = blueprintKeyPhrases(m.id, locale, bp.keyPhrases);
    const answer = modelBlueprintAnswer(bp, { locale: locale, phrases });
    const result = scoreBlueprintAnswer(answer, bp, phrases);
    try {
      document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
      document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
    } catch {
      /* */
    }
    if (!result.ok) {
      setStatus(blueprintFailStatus(result, locale, "notes"));
      return;
    }
    try {
      document.documentElement.dataset.blueprintComplete = m.id;
    } catch {
      /* */
    }
    if (!loadMissionProgress().completed.map(String).includes(m.id)) {
      completeMissionFoundry(m);
    }
    setStatus(
      mid === "sf.voltage"
        ? coachToastCopy("Voltage levels transfer pass", locale)
        : mid === "sf.fsm-door"
          ? coachToastCopy("Door needs state — transfer pass", locale)
          : coachToastCopy("Static OR hazard transfer pass", locale),
    );
  } else if (mid === "sf.fsm-toggle") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    // Place XOR + REGISTER if missing
    const tIn =
      comps2.find((c) => (c.label || "").toUpperCase() === "T") ||
      comps2.find((c) => c.typeId === "C-INPUT");
    const clk = comps2.find((c) => (c.label || "").toUpperCase() === "CLK");
    const qOut = comps2.find((c) => c.typeId === "C-OUTPUT");
    if (tIn && qOut && !comps2.some((c) => c.typeId === "C-XOR")) {
      placeMissionComponent(actions, "C-XOR", {
        x: Math.round((tIn.x + qOut.x) / 2) - 40,
        y: tIn.y,
      });
    }
    if (tIn && qOut && !comps2.some((c) => c.typeId === "C-REGISTER")) {
      placeMissionComponent(
        actions,
        "C-REGISTER",
        {
          x: Math.round((tIn.x + qOut.x) / 2) + 40,
          y: clk?.y ?? tIn.y + 40,
        },
        { label: "Q" },
      );
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = fsmToggleBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("T/CLK, XOR, REGISTER, Q", locale),
        ),
      );
      return;
    }
    addMissionWire(actions, segs.tToXor);
    addMissionWire(actions, segs.qToXor);
    addMissionWire(actions, segs.xorToD);
    addMissionWire(actions, segs.clkToReg);
    addMissionWire(actions, segs.qToOut);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("T-FF toggle wired", locale)),
    );
  } else if (mid === "sf.shift-reg") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q0: "0", Q1: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const dIn =
      comps2.find((c) => (c.label || "").toUpperCase() === "D") ||
      comps2.find((c) => c.typeId === "C-INPUT");
    const outs = comps2.filter((c) => c.typeId === "C-OUTPUT").sort((a, b) => a.y - b.y);
    const regs = comps2.filter((c) => c.typeId === "C-REGISTER");
    if (dIn && outs.length >= 2) {
      if (regs.length < 1) {
        placeMissionComponent(
          actions,
          "C-REGISTER",
          {
            x: Math.round((dIn.x + outs[0]!.x) / 2),
            y: outs[0]!.y,
          },
          { label: "r0" },
        );
      }
      if (regs.length < 2) {
        placeMissionComponent(
          actions,
          "C-REGISTER",
          {
            x: Math.round((dIn.x + outs[1]!.x) / 2),
            y: outs[1]!.y,
          },
          { label: "r1" },
        );
      }
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = shiftRegBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("D/CLK, 2×REGISTER, Q0/Q1", locale),
        ),
      );
      return;
    }
    try {
      updateMissionComponent(actions, segs.r0Id as never, { label: "r0" });
      updateMissionComponent(actions, segs.r1Id as never, { label: "r1" });
    } catch {
      /* */
    }
    addMissionWire(actions, segs.dToR0);
    addMissionWire(actions, segs.clkToR0);
    addMissionWire(actions, segs.clkToR1);
    addMissionWire(actions, segs.r0ToR1);
    addMissionWire(actions, segs.r0ToQ0);
    addMissionWire(actions, segs.r1ToQ1);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Shift register wired", locale)),
    );
  } else if (mid === "sf.gate1-boss") {
    const phase = getBossPhase();
    // After living clears, phase is static — finish De Morgan desk
    if (phase === "static") {
      const m = getMission();
      const bp = m?.blueprint;
      if (!m || !bp) {
        setStatus(t("status.bossStaticDeskMissing", locale));
        return;
      }
      setInspectorTab("mission");
      setRightOpen(true);
      const phrases = blueprintKeyPhrases(m.id, locale, bp.keyPhrases);
      const answer = modelBlueprintAnswer(bp, { locale: locale, phrases });
      const result = scoreBlueprintAnswer(answer, bp, phrases);
      try {
        document.documentElement.dataset.bpSubmit = `${m.id}:${result.ok ? "1" : "0"}`;
        document.documentElement.dataset.bpParent = `${m.id}:${result.ok ? "1" : "0"}`;
      } catch {
        /* */
      }
      if (!result.ok) {
        setStatus(blueprintFailStatus(result, locale, "boss"));
        return;
      }
      try {
        document.documentElement.dataset.blueprintComplete = m.id;
      } catch {
        /* */
      }
      if (!loadMissionProgress().completed.map(String).includes(m.id)) {
        completeMissionFoundry(m);
      }
      setStatus(t("status.gate1BossCleared", locale));
      return;
    }
    // Living half: predict + NAND netlist
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "1" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-NAND")) {
      const a =
        comps2.find((c) => (c.label || "").toUpperCase() === "A") ||
        comps2.find((c) => c.typeId === "C-INPUT");
      const y = comps2.find((c) => c.typeId === "C-OUTPUT");
      if (a && y) {
        placeMissionComponent(actions, "C-NAND", {
          x: Math.round((a.x + y.x) / 2),
          y: a.y,
        });
      }
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = gate1BossNandBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B, NAND, Y", locale)),
      );
      return;
    }
    addMissionWire(actions, segs.aToN);
    addMissionWire(actions, segs.bToN);
    addMissionWire(actions, segs.nToY);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Boss living NAND wired", locale),
      ),
    );
  } else if (mid === "sf.reg-hold") {
    // One-click stranger path: place REGISTER if missing, then wire D/CLK/Q
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-REGISTER")) {
      const dIn =
        comps2.find((c) => (c.label || "").toUpperCase() === "D") ||
        comps2.find((c) => c.typeId === "C-INPUT");
      const qOut =
        comps2.find((c) => (c.label || "").toUpperCase() === "Q") ||
        comps2.find((c) => c.typeId === "C-OUTPUT");
      if (!dIn || !qOut) {
        setStatus(
          t("status.needLabelsSeed", locale).replace(
            "{labels}",
            placeLabelsCopy("D/CLK inputs and Q output", locale),
          ),
        );
        return;
      }
      placeMissionComponent(
        actions,
        "C-REGISTER",
        {
          x: Math.round((dIn.x + qOut.x) / 2),
          y: Math.round((dIn.y + qOut.y) / 2),
        },
        { label: "REG" },
      );
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = regHoldBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("D, CLK, REGISTER, Q", locale),
        ),
      );
      return;
    }
    addMissionWire(actions, segs.dToReg);
    addMissionWire(actions, segs.clkToReg);
    addMissionWire(actions, segs.qToOut);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Register hold wired", locale)),
    );
  } else if (mid === "sf.timing-delay") {
    // One-click: place NOT if missing, then wire A→NOT→Y
    let comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    if (!comps2.some((c) => c.typeId === "C-NOT")) {
      const plan = firstLightTextbookPlan(comps2);
      if (plan) {
        for (const p of plan.places) {
          placeMissionComponent(actions, p.typeId, { x: p.x, y: p.y });
        }
      } else {
        const a = comps2.find((c) => c.typeId === "C-INPUT");
        const y = comps2.find((c) => c.typeId === "C-OUTPUT");
        if (!a || !y) {
          setStatus(
            t("status.needLabelsSeed", locale).replace(
              "{labels}",
              placeLabelsCopy("A and Y", locale),
            ),
          );
          return;
        }
        placeMissionComponent(actions, "C-NOT", { x: Math.round((a.x + y.x) / 2), y: a.y });
      }
    }
    comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const segs = firstLightBridgeSegments(comps2);
    if (!segs) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A, NOT, Y", locale)),
      );
      return;
    }
    addMissionWire(actions, segs.aToNot);
    addMissionWire(actions, segs.notToY);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Timed inverter wired", locale)),
    );
  }
  scheduleMissionCheck(runMissionCheck);
}

function scheduleMissionCheck(runMissionCheck: () => unknown): void {
  const kick = () => {
    try {
      runMissionCheck();
    } catch {
      /* */
    }
  };
  queueMicrotask(() => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => queueMicrotask(kick));
    } else {
      window.setTimeout(kick, 0);
    }
  });
}
