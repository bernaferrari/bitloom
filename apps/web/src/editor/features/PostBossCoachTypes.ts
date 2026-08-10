import type { AchievementId } from "../../lib/achievements";
import type { LocaleId } from "../../lib/i18n";
import type { Mission } from "../../lib/missions";
import type { MissionActionPorts } from "./MissionActionPorts";

export type CoachComponent = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label: string;
};

export type PostBossCoachController = {
  actions: MissionActionPorts;
  locale: LocaleId;
  getMission: () => Mission | null;
  getBossPhase: () => "living" | "static";
  getCompletedMissions: () => readonly string[];
  setPredictionLocked: (locked: boolean) => void;
  setStatus: (status: string) => void;
  setTool: (tool: "select") => void;
  setImplementationLevel: (level: "cmos") => void;
  setInspectorTab: (tab: "mission" | "props" | "arch") => void;
  setRightOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  setSelectedIds: (ids: string[]) => void;
  completeMission: (mission: Mission) => void;
  grantAchievement: (id: AchievementId) => void;
  runMissionCheck: () => unknown;
};
