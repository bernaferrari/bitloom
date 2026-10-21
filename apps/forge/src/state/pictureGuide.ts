import type { PicturePrediction } from "../game/pictureActivity";
import { createStore } from "./store";

export interface PictureGuidePreference {
  expanded: boolean;
  /** A draft is a choice in progress, never a committed prediction or learning credit. */
  draft: PicturePrediction | null;
}
const KEY = "forge:picture-guides";
const LIMIT = 24;
export const DEFAULT_PICTURE_GUIDE: PictureGuidePreference = { expanded: false, draft: null };

/** Device-local presentation is bounded and independent of the live circuit document. */
export function parsePictureGuidePreferences(raw: string | null): ReadonlyMap<string, PictureGuidePreference> {
  try {
    if (!raw || raw.length > 32_768) return new Map();
    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) return new Map();
    const entries = new Map<string, PictureGuidePreference>();
    for (const item of saved.slice(-LIMIT)) {
      if (!item || typeof item.id !== "string" || !item.id.length || item.id.length > 128 || typeof item.expanded !== "boolean") continue;
      const draft = ["fewer", "same", "more"].includes(item.draft) ? item.draft as PicturePrediction : null;
      entries.set(item.id, { expanded: item.expanded, draft });
    }
    return entries;
  } catch {
    return new Map();
  }
}
function savedPreferences() {
  try { return parsePictureGuidePreferences(localStorage.getItem(KEY)); } catch { return new Map(); }
}
export const pictureGuidePreferences = createStore<{ entries: ReadonlyMap<string, PictureGuidePreference> }>({ entries: savedPreferences() });

export function setPictureGuidePreference(projectId: string, patch: Partial<PictureGuidePreference>) {
  const current = pictureGuidePreferences.get().entries;
  const preference = { ...(current.get(projectId) ?? DEFAULT_PICTURE_GUIDE), ...patch };
  const entries = new Map([...current].filter(([id]) => id !== projectId).slice(-(LIMIT - 1)));
  entries.set(projectId, preference);
  pictureGuidePreferences.set({ entries });
  try { localStorage.setItem(KEY, JSON.stringify([...entries].map(([id, value]) => ({ id, ...value })))); } catch {
    // A storage limit must not prevent someone from tucking a guide away.
  }
}
