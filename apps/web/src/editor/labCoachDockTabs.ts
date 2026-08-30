import { createMemo } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  filterLabCoachTabsByDomain,
  LAB_COACH_TAB_CAP,
  labCoachDomain,
  orderLabCoachTabs,
  type LabCoachDomain,
} from "../lib/labCoachPolicy";
import { faceLiving } from "./labCoachCopy";
import type { LabCoachDockSnapshots } from "./labCoachDockSnapshots";
import type { LabCoachDockState } from "./labCoachDockState";
import { buildLabCoachTabs, isLivingTabLabel, type LabCoachTab } from "./labCoachTabsModel";

export function createLabCoachDockTabs(
  s: LabCoachDockState,
  n: LabCoachDockSnapshots,
  missionId: () => string | null | undefined,
  locale: () => LocaleId,
) {
  const labCoachTabs = createMemo((): LabCoachTab[] =>
    buildLabCoachTabs(
      {
        seq: n.seqSnap(),
        pipe: n.pipeSnap(),
        fsm: n.fsmSnap(),
        cache: n.cacheSnap(),
        bits: n.bitsSnap(),
        kmap: n.kmapSnap(),
        cmos: n.cmosSnap(),
        rv: n.rvSnap(),
        hs: n.hsSnap(),
        gray: n.graySnap(),
        meta: n.metaSnap(),
        maj: n.majSnap(),
        delay: n.delaySnap(),
        volt: n.voltSnap(),
        cla: n.claSnap(),
        mutex: n.mutexSnap(),
        pri: n.priSnap(),
        sr: n.srSnap(),
        rom: n.romSnap(),
        ring: n.ringSnap(),
        fp: n.fpSnap(),
        cpi: n.cpiSnap(),
        micro: n.microSnap(),
        mux: n.muxSnap(),
        add: n.addSnap(),
        rf: n.rfSnap(),
        alu: n.aluSnap(),
        mem: n.memSnap(),
        shift: n.shiftSnap(),
        npc: n.npcSnap(),
        hdl: n.hdlSnap(),
        rip: n.ripSnap(),
        edge: n.edgeSnap(),
        cnt: n.cntSnap(),
        dp: n.dpSnap(),
        su: n.suSnap(),
        run: n.runSnap(),
        syn: n.synSnap(),
        nand: n.nandSnap(),
      },
      (spec) =>
        isLivingTabLabel(spec.label)
          ? faceLiving(spec.label, locale())
          : t(`coach.tab.${spec.label}` as Parameters<typeof t>[0], locale()),
    ),
  );

  const labCoachDomains = createMemo(() => {
    const set = new Set<LabCoachDomain>();
    for (const tab of labCoachTabs()) set.add(labCoachDomain(tab.id));
    return [...set];
  });

  const labCoachTabsVisible = createMemo(() => {
    const base = labCoachTabs();
    const domain = s.labCoachExpanded() ? s.labCoachDomainFilter() : null;
    const scoped = filterLabCoachTabsByDomain(base, domain);
    return orderLabCoachTabs({
      tabs: scoped,
      activeId: s.labCoachTab(),
      missionId: missionId() ?? null,
      expanded: s.labCoachExpanded(),
      cap: LAB_COACH_TAB_CAP,
    });
  });

  return { labCoachTabs, labCoachDomains, labCoachTabsVisible };
}
