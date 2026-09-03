import type { MessageKey } from "./i18n";

/** Product-facing experiences share one project and simulator truth. */
export type ExperienceId = "play" | "studio" | "classroom";

export type ExperienceCapabilities = Readonly<{
  workload: boolean;
  /** Enables the bounded transaction-backed Display workload adapter. */
  transactionWorkload: boolean;
  circuitEditing: boolean;
  assessment: boolean;
  collaboration: boolean;
}>;

export type ExperienceDefinition = Readonly<{
  id: ExperienceId;
  labelKey: MessageKey;
  promiseKey: MessageKey;
  actionKey: MessageKey;
  capabilities: ExperienceCapabilities;
}>;

export const EXPERIENCES: readonly ExperienceDefinition[] = [
  {
    id: "play",
    labelKey: "home.experience.playLabel", promiseKey: "home.experience.playPromise", actionKey: "home.experience.playAction",
    capabilities: {
      workload: true,
      transactionWorkload: true,
      circuitEditing: true,
      assessment: false,
      collaboration: false,
    },
  },
  {
    id: "studio",
    labelKey: "home.experience.studioLabel", promiseKey: "home.experience.studioPromise", actionKey: "home.experience.studioAction",
    capabilities: {
      workload: true,
      transactionWorkload: false,
      circuitEditing: true,
      assessment: false,
      collaboration: true,
    },
  },
  {
    id: "classroom",
    labelKey: "home.experience.classroomLabel", promiseKey: "home.experience.classroomPromise", actionKey: "home.experience.classroomAction",
    capabilities: {
      workload: true,
      transactionWorkload: false,
      circuitEditing: true,
      assessment: true,
      collaboration: true,
    },
  },
];

export type ExperienceMarker = ExperienceId;

/** Presentation policy only; project and simulator semantics stay shared. */
export type ExperienceWorkspacePolicy = Readonly<{
  showCampaign: boolean;
  showAssessment: boolean;
  showCollaborationAdmin: boolean;
  showHdlTools: boolean;
  foreground: "goal-workload" | "engineering" | "tests-evidence";
  allowedComponentTypes: readonly string[] | null;
}>;

export function workspacePolicyFor(experience: ExperienceDefinition): ExperienceWorkspacePolicy {
  if (experience.id === "play") return { showCampaign: true, showAssessment: false, showCollaborationAdmin: false, showHdlTools: false, foreground: "goal-workload", allowedComponentTypes: null };
  if (experience.id === "classroom") return { showCampaign: false, showAssessment: true, showCollaborationAdmin: false, showHdlTools: false, foreground: "tests-evidence", allowedComponentTypes: ["C-INPUT", "C-NOT", "C-OUTPUT"] };
  return { showCampaign: false, showAssessment: false, showCollaborationAdmin: true, showHdlTools: true, foreground: "engineering", allowedComponentTypes: null };
}

export function filterPaletteGroupsForExperience<
  T extends Readonly<{ items: readonly Readonly<{ typeId: string }>[] }>,
>(groups: readonly T[], experience: ExperienceDefinition): T[] {
  const allowed = workspacePolicyFor(experience).allowedComponentTypes;
  if (!allowed) return [...groups];
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => allowed.includes(item.typeId)),
    }))
    .filter((group) => group.items.length > 0) as T[];
}

/** Workload adapters are opt-in; absent/legacy projects stay on the old path. */
export type WorkloadSlice = "legacy" | "display-foundry";

function isExperienceId(value: string | undefined): value is ExperienceId {
  return EXPERIENCES.some((experience) => experience.id === value);
}

export function workloadSliceFromMetadata(
  metadata: Readonly<Record<string, string>> | null | undefined,
): WorkloadSlice {
  // Old project documents have no experience marker and must remain legacy.
  if (!isExperienceId(metadata?.experience)) return "legacy";
  return experienceFromMetadata(metadata).capabilities.transactionWorkload
    ? "display-foundry"
    : "legacy";
}

export function experienceById(id: string | null | undefined): ExperienceDefinition {
  return EXPERIENCES.find((experience) => experience.id === id)
    ?? EXPERIENCES.find((experience) => experience.id === "studio")!;
}

export function experienceFromMetadata(metadata: Readonly<Record<string, string>> | null | undefined): ExperienceDefinition {
  return experienceById(metadata?.experience);
}
