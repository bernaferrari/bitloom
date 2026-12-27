/** Puzzles whose lesson has already been shown, so it opens by itself only the first time. */
const KEY = "forge:lessons-seen";

function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export const lessonSeen = (levelId: string) => read().includes(levelId);

export function markLessonSeen(levelId: string) {
  const seen = read();
  if (seen.includes(levelId)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...seen, levelId]));
  } catch {
    // private mode: the lesson opens again next time
  }
}
