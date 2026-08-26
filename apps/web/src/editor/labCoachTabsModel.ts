import type { LabCoachTabId } from "../lib/labCoachPolicy";

export type LabCoachTab = { id: LabCoachTabId; label: string };

export type LabCoachSnapPresence = Readonly<{
  seq?: unknown;
  pipe?: unknown;
  fsm?: unknown;
  cache?: unknown;
  bits?: unknown;
  kmap?: unknown;
  cmos?: unknown;
  rv?: unknown;
  hs?: unknown;
  gray?: unknown;
  meta?: unknown;
  maj?: unknown;
  delay?: unknown;
  volt?: unknown;
  cla?: unknown;
  mutex?: unknown;
  pri?: unknown;
  sr?: unknown;
  rom?: unknown;
  ring?: unknown;
  fp?: unknown;
  cpi?: unknown;
  micro?: unknown;
  mux?: unknown;
  add?: unknown;
  rf?: unknown;
  alu?: unknown;
  mem?: unknown;
  shift?: unknown;
  npc?: unknown;
  hdl?: unknown;
  rip?: unknown;
  edge?: unknown;
  cnt?: unknown;
  dp?: unknown;
  su?: unknown;
  run?: unknown;
  syn?: unknown;
  nand?: unknown;
}>;

const TAB_SPECS: ReadonlyArray<{
  id: LabCoachTabId;
  snap: keyof LabCoachSnapPresence;
  label: string;
}> = [
  { id: "seq", snap: "seq", label: "Seq" },
  { id: "pipe", snap: "pipe", label: "pipe" },
  { id: "fsm", snap: "fsm", label: "fsm" },
  { id: "cache", snap: "cache", label: "cache" },
  { id: "bits", snap: "bits", label: "bits" },
  { id: "kmap", snap: "kmap", label: "kmap" },
  { id: "cmos", snap: "cmos", label: "cmos" },
  { id: "rv", snap: "rv", label: "rv" },
  { id: "hs", snap: "hs", label: "handshake" },
  { id: "gray", snap: "gray", label: "gray" },
  { id: "meta", snap: "meta", label: "meta" },
  { id: "maj", snap: "maj", label: "Maj" },
  { id: "delay", snap: "delay", label: "delay" },
  { id: "volt", snap: "volt", label: "volt" },
  { id: "cla", snap: "cla", label: "cla" },
  { id: "mutex", snap: "mutex", label: "1-hot" },
  { id: "pri", snap: "pri", label: "priority" },
  { id: "sr", snap: "sr", label: "SR/JK" },
  { id: "rom", snap: "rom", label: "rom" },
  { id: "ring", snap: "ring", label: "ring" },
  { id: "fp", snap: "fp", label: "fp" },
  { id: "cpi", snap: "cpi", label: "cpi" },
  { id: "isa", snap: "micro", label: "isa" },
  { id: "mux", snap: "mux", label: "mux" },
  { id: "add", snap: "add", label: "add" },
  { id: "rf", snap: "rf", label: "rf" },
  { id: "alu", snap: "alu", label: "alu" },
  { id: "mem", snap: "mem", label: "mem" },
  { id: "shl", snap: "shift", label: "Shl" },
  { id: "npc", snap: "npc", label: "npc" },
  { id: "hdl", snap: "hdl", label: "hdl" },
  { id: "rip", snap: "rip", label: "Rip" },
  { id: "edge", snap: "edge", label: "edge" },
  { id: "cnt", snap: "cnt", label: "counter" },
  { id: "dp", snap: "dp", label: "datapath" },
  { id: "su", snap: "su", label: "setupHold" },
  { id: "run", snap: "run", label: "Run" },
  { id: "syn", snap: "syn", label: "Syn" },
  { id: "nand", snap: "nand", label: "nand" },
];

const LIVING_LABELS = new Set(["Seq", "Maj", "1-hot", "SR/JK", "Shl", "Rip", "Run", "Syn"]);

export function isLivingTabLabel(label: string): boolean {
  return LIVING_LABELS.has(label);
}

export function buildLabCoachTabs(
  presence: LabCoachSnapPresence,
  labelFor: (spec: { id: LabCoachTabId; label: string }) => string,
): LabCoachTab[] {
  const tabs: LabCoachTab[] = [];
  for (const spec of TAB_SPECS) {
    if (presence[spec.snap]) tabs.push({ id: spec.id, label: labelFor(spec) });
  }
  return tabs;
}

const SEQ_MISSION = /seq|setup|hold|reg|edge|toggle|jk|sr|ring|shift|gray|counter|fsm/i;

export function labCoachSeqSnap(
  missionId: string | null | undefined,
  q: 0 | 1,
  d: 0 | 1,
): { q: 0 | 1; d: 0 | 1 } | null {
  if (!missionId) return null;
  if (!SEQ_MISSION.test(missionId)) return null;
  return { q, d };
}

export function isTrafficMutexMission(missionId: string | null | undefined): boolean {
  return /traffic/i.test(missionId || "");
}

export function isSrJkMission(missionId: string | null | undefined): boolean {
  return /jk/i.test(missionId || "");
}

export function isRvDecodeLaneMission(missionId: string | null | undefined): boolean {
  return /rv-decode/i.test(missionId || "");
}
