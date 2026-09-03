import type { ProjectDocument } from "@signal-foundry/project-model";
import type { ExperienceId } from "./experience";

export type PortableProjectExperience = Extract<ExperienceId, "play" | "studio">;

/**
 * Change only how an existing artifact is presented.
 * Classroom projects stay assignment-bound and must re-enter through Classroom.
 */
export function projectInExperience(
  project: ProjectDocument,
  experience: PortableProjectExperience,
  now = new Date(),
): ProjectDocument | null {
  if (project.metadata.experience === "classroom" || project.metadata.assignmentId) return null;
  if (project.metadata.experience === experience) return project;
  return {
    ...project,
    updatedAt: now.toISOString(),
    metadata: { ...project.metadata, experience },
  };
}
