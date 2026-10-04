type Draft = Readonly<{ saved: string; text: string }>;
const drafts = new Map<string, Draft>();
const MAX_DRAFTS = 32;

/** Session-only drafts survive selection changes; document updates invalidate stale drafts. */
export function memoryDraftFor(id: string, saved: string): string | undefined {
  const draft = drafts.get(id);
  if (draft?.saved === saved) return draft.text;
  drafts.delete(id);
  return undefined;
}

export function retainMemoryDraft(id: string, saved: string, text: string): void {
  drafts.delete(id);
  drafts.set(id, { saved, text });
  if (drafts.size > MAX_DRAFTS) drafts.delete(drafts.keys().next().value!);
}

export function clearMemoryDraft(id: string): void {
  drafts.delete(id);
}
