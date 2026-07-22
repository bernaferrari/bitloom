/** Soft skill-prerequisite gaps for MIT mastery ladder (non-blocking). */
import { configuredLocale, type LocaleId } from "./i18n";
import { skillCopy } from "./skillCopy";
import { GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { missionById } from "./missions";
import { missionCopy } from "./missionCopy";
import { capsuleTitle } from "./curriculumStages";

export function missingSkillPrereqs(
  skillIds: string[] | undefined,
  completedMissionIds: string[],
  locale: LocaleId = configuredLocale(),
): string[] {
  if (!skillIds?.length) return [];
  const doneSkills = new Set<string>();
  for (const mid of completedMissionIds) {
    const m = missionById(mid) || SIGNAL_FOUNDRY.find((c) => c.id === mid);
    for (const s of m?.skillIds || []) doneSkills.add(s);
  }
  const missing: string[] = [];
  for (const sid of skillIds) {
    const sk = GATE1_SKILLS.find((s) => s.id === sid);
    if (!sk) continue;
    for (const req of sk.requires) {
      if (!doneSkills.has(req) && !skillIds.includes(req)) {
        const reqSk = GATE1_SKILLS.find((s) => s.id === req);
        const title = reqSk ? skillCopy(reqSk.id, locale, reqSk).title : req;
        if (!missing.includes(title)) missing.push(title);
      }
    }
  }
  return missing.slice(0, 4);
}

export function relatedMissionLinks(
  relatedIds: string[] | undefined,
  locale: LocaleId = configuredLocale(),
): { id: string; title: string }[] {
  if (!relatedIds?.length) return [];
  return relatedIds
    .map((id) => {
      const m = missionById(id) || SIGNAL_FOUNDRY.find((c) => c.id === id);
      if (!m) return null;
      const title =
        capsuleTitle(m.id, locale) ||
        missionCopy(m.id, locale, m).title ||
        m.title;
      return { id: m.id, title };
    })
    .filter(Boolean) as { id: string; title: string }[];
}
