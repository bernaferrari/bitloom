import {
  addMissionWire,
  deleteMissionComponent,
  deleteMissionWire,
  placeMissionComponent,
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
import { uiText as t } from "../../lib/i18n";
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
import type { CoachComponent, PostBossCoachController } from "./PostBossCoachTypes";

const ADVANCED_MISSIONS = new Set([
  "sf.rv32i-sum",
  "sf.alu-or",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.shift2",
  "sf.counter4",
  "sf.ring3",
  "sf.gray2",
  "sf.setup-hold",
  "sf.uart-shift",
  "sf.alu-w4",
  "sf.add-w4",
  "sf.alu-w8",
  "sf.reg-w4",
  "sf.datapath1",
  "sf.handshake",
  "sf.branch-pc",
  "sf.regfile2",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.pipe-hazard",
  "sf.cpi-reflect",
  "sf.path-synth",
]);

export function handlesAdvancedPostBossMission(missionId: string | undefined): boolean {
  return missionId != null && ADVANCED_MISSIONS.has(missionId);
}

export function runAdvancedPostBossCoachAction(
  controller: PostBossCoachController,
  mid: string | undefined,
  comps: CoachComponent[],
): boolean {
  const {
    actions,
    locale,
    getMission,
    getCompletedMissions,
    setPredictionLocked,
    setStatus,
    setTool,
    setInspectorTab,
    setRightOpen,
    setSelectedIds,
    completeMission: completeMissionFoundry,
    grantAchievement,
    runMissionCheck,
  } = controller;
  if (mid === "sf.rv32i-sum") {
    setInspectorTab("arch");
    setRightOpen(true);
    try {
      const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3") ?? DEMO_PROGRAMS[0]!;
      const r = runProgram(demo.source, "single");
      const ck = demo.expect ? checkExpect(r, demo.expect) : { ok: true as const };
      if (!ck.ok) {
        setStatus(t("status.coreLabExpectFailed", locale));
        return false;
      }
      markCoreLabPass("sum3");
      try {
        grantAchievement("core_runner");
      } catch {
        /* */
      }
      setStatus(t("status.coreLabPassX5", locale).replace("{x5}", String(r.regs[5])));
      // Direct complete — do not depend on effect/check race
      const m = getMission();
      if (
        m &&
        m.id === "sf.rv32i-sum" &&
        !loadMissionProgress().completed.map(String).includes(m.id)
      ) {
        completeMissionFoundry(m);
      } else {
        queueMicrotask(() => {
          try {
            runMissionCheck();
          } catch {
            /* */
          }
        });
      }
    } catch (e) {
      setStatus(t("status.coreRunFailed", locale));
      return false;
    }
  } else if (mid === "sf.alu-or") {
    // Commit Y=0 for first stimulus (A=B=OP=0) then assemble — MIT lock-before-sim
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
      setStatus(t("status.predLockedAssemble", locale));
    }
    const plan = aluOrTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B/OP and Y", locale)),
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
    const plan2 = aluOrTextbookPlan(comps2);
    if (!plan2) return false;
    for (const w of plan2.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("ALU XOR/OR mux assembled", locale),
      ),
    );
  } else if (mid === "sf.kmap2") {
    const m = getMission();
    const bp = m?.blueprint;
    if (!m || !bp) {
      setStatus(t("status.kmapDeskMissing", locale));
      return false;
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
      setStatus(blueprintFailStatus(result, locale, "kmap"));
      return false;
    }
    try {
      document.documentElement.dataset.blueprintComplete = m.id;
    } catch {
      /* */
    }
    if (
      !getCompletedMissions().includes(m.id) &&
      !loadMissionProgress().completed.map(String).includes(m.id)
    ) {
      completeMissionFoundry(m);
    }
    setStatus(t("status.kmapTransfer", locale));
  } else if (mid === "sf.pla-sop") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const code = comps.find((c) => c.typeId === "C-CODE");
    if (!code) {
      setStatus(t("status.plaMissingSeed", locale));
      return false;
    }
    updateMissionComponent(actions, code.id as never, { code: PLA_SOP_SOLUTION });
    setSelectedIds([code.id]);
    setInspectorTab("props");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Majority SOP written", locale)),
    );
  } else if (mid === "sf.shift2") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y0: "1", Y1: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = shift2TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("A0/A1/S and Y0/Y1", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("2-bit left shift assembled", locale),
      ),
    );
  } else if (mid === "sf.counter4") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q0: "0", Q1: "0", Q2: "0", Q3: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = counter4TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("CLK and Q0..Q3", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("4-bit up-counter assembled", locale),
      ),
    );
  } else if (mid === "sf.ring3") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q0: "1", Q1: "0", Q2: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = ring3TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("CLK and Q0/Q1/Q2", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    const comps2 = actions.readComponents().map((c) => ({
      id: String(c.id),
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
    }));
    const plan2 = ring3TextbookPlan(comps2);
    if (!plan2) return false;
    for (const w of plan2.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Ring of three wired", locale)),
    );
  } else if (mid === "sf.gray2") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q0: "0", Q1: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = gray2TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("CLK and Q0/Q1", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Gray counter assembled", locale),
      ),
    );
  } else if (mid === "sf.setup-hold") {
    const m = getMission();
    const bp = m?.blueprint;
    if (!m || !bp) {
      setStatus(t("status.setupHoldDeskMissing", locale));
      return false;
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
      setStatus(blueprintFailStatus(result, locale, "timing"));
      return false;
    }
    try {
      document.documentElement.dataset.blueprintComplete = m.id;
    } catch {
      /* */
    }
    if (!loadMissionProgress().completed.map(String).includes(m.id)) {
      completeMissionFoundry(m);
    }
    setStatus(t("status.setupHoldPass", locale));
  } else if (mid === "sf.uart-shift") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q0: "0", Q1: "0", Q2: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = uartShiftTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("SI/CLK and Q0..Q2", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("UART shift chain assembled", locale),
      ),
    );
  } else if (mid === "sf.alu-w4" || mid === "sf.add-w4" || mid === "sf.alu-w8") {
    if (!getPredictionLocked()) {
      const outs = (getMission()?.outputs ?? ["Y0"]).reduce(
        (acc, k) => {
          acc[k] = "0";
          return acc;
        },
        {} as Record<string, "0" | "1">,
      );
      setPredDraft(outs);
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const code = comps.find((c) => c.typeId === "C-CODE");
    const sol = widthCodeSolution(mid);
    if (!code || !sol) {
      setStatus(t("status.codeMissingSeed", locale));
      return false;
    }
    const codeLabel = mid === "sf.add-w4" ? "ADD4" : mid === "sf.alu-w8" ? "ALU8" : "ALU4";
    updateMissionComponent(actions, code.id as never, { code: sol, label: codeLabel });
    setSelectedIds([code.id]);
    setInspectorTab("props");
    setStatus(
      mid === "sf.add-w4"
        ? coachToastCopy("4-bit ripple written — testing…", locale)
        : mid === "sf.alu-w8"
          ? coachToastCopy("8-bit ALU written — testing…", locale)
          : coachToastCopy("4-bit ALU written — testing…", locale),
    );
  } else if (mid === "sf.reg-w4") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = regW4TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("D/SEL/WE/CLK and Q", locale),
        ),
      );
      return false;
    }
    for (const c of actions.readComponents()) {
      if (c.typeId !== "C-INPUT" && c.typeId !== "C-OUTPUT") {
        deleteMissionComponent(actions, c.id as never);
      }
    }
    for (const w of actions.readWires()) deleteMissionWire(actions, w.id as never);
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("4-slot regfile assembled", locale),
      ),
    );
  } else if (mid === "sf.datapath1" || mid === "sf.handshake") {
    const m = getMission();
    const bp = m?.blueprint;
    if (!m || !bp) {
      setStatus(t("status.structureDeskMissing", locale));
      return false;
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
      return false;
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
      mid === "sf.handshake"
        ? coachToastCopy("Handshake transfer pass — structure stage clear", locale)
        : coachToastCopy("Single-cycle map pass — Next-PC next", locale),
    );
  } else if (mid === "sf.branch-pc") {
    if (!getPredictionLocked()) {
      setPredDraft({ NEXT: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = branchPcTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("PC4/TGT/TAKEN and NEXT", locale),
        ),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace("{what}", placeWhatCopy("Next-PC mux assembled", locale)),
    );
  } else if (mid === "sf.regfile2") {
    if (!getPredictionLocked()) {
      setPredDraft({ Q: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = regfile2TextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace(
          "{labels}",
          placeLabelsCopy("D/SEL/WE/CLK and Q", locale),
        ),
      );
      return false;
    }
    for (const c of actions.readComponents()) {
      if (c.typeId !== "C-INPUT" && c.typeId !== "C-OUTPUT") {
        deleteMissionComponent(actions, c.id as never);
      }
    }
    for (const w of actions.readWires()) deleteMissionWire(actions, w.id as never);
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("Two-slot regfile assembled", locale),
      ),
    );
  } else if (mid === "sf.rv-decode") {
    if (!getPredictionLocked()) {
      setPredDraft({ Y: "0" });
      setPredictionLocked(true);
      try {
        patchSession({ predictionLocked: true });
      } catch {
        /* */
      }
    }
    const plan = rvDecodeTextbookPlan(comps);
    if (!plan) {
      setStatus(
        t("status.needLabels", locale).replace("{labels}", placeLabelsCopy("A/B/S and Y", locale)),
      );
      return false;
    }
    for (const s of plan.snaps) {
      if (s.id) updateMissionComponent(actions, s.id as never, { x: s.x, y: s.y });
    }
    for (const p of plan.places) {
      placeMissionComponent(
        actions,
        p.typeId,
        { x: p.x, y: p.y },
        p.label ? { label: p.label } : undefined,
      );
    }
    for (const w of plan.wires) addMissionWire(actions, w);
    setTool("select");
    setStatus(
      t("status.testing", locale).replace(
        "{what}",
        placeWhatCopy("RV decode mux assembled", locale),
      ),
    );
  } else if (mid === "sf.rv32i-build") {
    // Wire labeled spine + run Core lab Sum 1..3
    if (actions.readWires().length < 7) {
      for (const w of rv32iBuildSpineWires()) addMissionWire(actions, w);
      // ensure A→Y probe path exists
      const hasBuf = comps.some((c) => c.typeId === "C-BUF");
      if (!hasBuf) {
        placeMissionComponent(actions, "C-BUF", { x: 200, y: 200 });
      }
    }
    if (!coreLabPassed("sum3")) {
      setInspectorTab("arch");
      setRightOpen(true);
      try {
        const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3") ?? DEMO_PROGRAMS[0]!;
        const r = runProgram(demo.source, "single");
        const ck = demo.expect ? checkExpect(r, demo.expect) : { ok: true as const };
        if (!ck.ok) {
          setStatus(t("status.coreLabExpectFailed", locale));
          return false;
        }
        markCoreLabPass("sum3");
        try {
          grantAchievement("core_runner");
        } catch {
          /* */
        }
        setStatus(t("status.rvSpineTesting", locale).replace("{x5}", String(r.regs[5])));
      } catch (e) {
        setStatus(t("status.coreRunFailed", locale));
        return false;
      }
    } else {
      setStatus(
        t("status.testing", locale).replace(
          "{what}",
          placeWhatCopy("RV spine + Core lab ready", locale),
        ),
      );
    }
    setTool("select");
  } else if (
    mid === "sf.rv-explain" ||
    mid === "sf.pipe-hazard" ||
    mid === "sf.cpi-reflect" ||
    mid === "sf.path-synth"
  ) {
    const m = getMission();
    const bp = m?.blueprint;
    if (!m || !bp) {
      setStatus(t("status.deskMissing", locale));
      return false;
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
      return false;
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
      mid === "sf.cpi-reflect"
        ? coachToastCopy("CPI defense pass — curriculum spine complete", locale)
        : mid === "sf.pipe-hazard"
          ? coachToastCopy("Hazard notes pass — CPI next", locale)
          : mid === "sf.path-synth"
            ? coachToastCopy("Path synthesis pass", locale)
            : coachToastCopy("RV spine explained — Core lab next", locale),
    );
  }
  return true;
}
