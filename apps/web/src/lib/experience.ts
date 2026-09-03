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
    labelKey: "home.experience.playLabel",
    promiseKey: "home.experience.playPromise",
    actionKey: "home.experience.playAction",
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
    labelKey: "home.experience.studioLabel",
    promiseKey: "home.experience.studioPromise",
    actionKey: "home.experience.studioAction",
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
    labelKey: "home.experience.classroomLabel",
    promiseKey: "home.experience.classroomPromise",
    actionKey: "home.experience.classroomAction",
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

/** Assignment-owned palette policy carried with the canonical project artifact. */
export const CLASSROOM_ALLOWED_COMPONENTS_META_KEY = "classroom.allowedComponents.v1";

export function encodeClassroomAllowedComponents(typeIds: readonly string[]): string {
  return JSON.stringify([...new Set(typeIds)]);
}

export function classroomAllowedComponentsFromMetadata(
  metadata: Readonly<Record<string, string>> | null | undefined,
): readonly string[] {
  if (metadata?.experience !== "classroom") return [];
  const raw = metadata[CLASSROOM_ALLOWED_COMPONENTS_META_KEY];
  if (!raw) return [];
  try {
    const value = JSON.parse(raw) as unknown;
    if (
      !Array.isArray(value) ||
      value.length === 0 ||
      value.some((typeId) => typeof typeId !== "string" || !typeId.trim()) ||
      new Set(value).size !== value.length
    )
      return [];
    return value;
  } catch {
    return [];
  }
}

/** Presentation policy only; project and simulator semantics stay shared. */
export type ExperienceWorkspacePolicy = Readonly<{
  showCampaign: boolean;
  showAssessment: boolean;
  showCollaborationAdmin: boolean;
  showHdlTools: boolean;
  foreground: "goal-workload" | "engineering" | "tests-evidence";
  allowedComponentTypes: readonly string[] | null;
}>;

export function workspacePolicyFor(
  experience: ExperienceDefinition,
  classroomAllowedComponentTypes: readonly string[] = [],
): ExperienceWorkspacePolicy {
  if (experience.id === "play")
    return {
      showCampaign: true,
      showAssessment: false,
      showCollaborationAdmin: false,
      showHdlTools: false,
      foreground: "goal-workload",
      allowedComponentTypes: null,
    };
  if (experience.id === "classroom")
    return {
      showCampaign: false,
      showAssessment: true,
      showCollaborationAdmin: false,
      showHdlTools: false,
      foreground: "tests-evidence",
      allowedComponentTypes: classroomAllowedComponentTypes,
    };
  return {
    showCampaign: false,
    showAssessment: false,
    showCollaborationAdmin: true,
    showHdlTools: true,
    foreground: "engineering",
    allowedComponentTypes: null,
  };
}

export function workspacePolicyFromMetadata(
  metadata: Readonly<Record<string, string>> | null | undefined,
): ExperienceWorkspacePolicy {
  const experience = experienceFromMetadata(metadata);
  return workspacePolicyFor(
    experience,
    experience.id === "classroom" ? classroomAllowedComponentsFromMetadata(metadata) : [],
  );
}

export function filterPaletteGroupsForWorkspace<
  T extends Readonly<{ items: readonly Readonly<{ typeId: string }>[] }>,
>(groups: readonly T[], metadata: Readonly<Record<string, string>> | null | undefined): T[] {
  const allowed = workspacePolicyFromMetadata(metadata).allowedComponentTypes;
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
  return (
    EXPERIENCES.find((experience) => experience.id === id) ??
    EXPERIENCES.find((experience) => experience.id === "studio")!
  );
}

export function experienceFromMetadata(
  metadata: Readonly<Record<string, string>> | null | undefined,
): ExperienceDefinition {
  return experienceById(metadata?.experience);
}
