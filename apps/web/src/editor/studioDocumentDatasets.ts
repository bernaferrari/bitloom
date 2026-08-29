export function applyFocusDataset(el: HTMLElement, focus: boolean, score: number): void {
  try {
    el.dataset.focusMode = focus ? "1" : "0";
    el.dataset.foundryScore = String(score);
  } catch {
    /* */
  }
}

export function applySimLiveDataset(el: HTMLElement, hot: boolean): void {
  try {
    el.dataset.simLive = hot ? "1" : "0";
  } catch {
    /* */
  }
}

export function applyJobTitleDataset(input: {
  el: HTMLElement;
  mission: { id: string; title: string } | null;
  jobTitle: (id: string, title: string) => string;
  wantsSeqLabels: boolean;
  wantsPinValues: boolean;
  setShowValues: (show: boolean) => void;
}): void {
  try {
    if (!input.mission) {
      delete input.el.dataset.jobTitle;
      delete input.el.dataset.seqLabels;
      delete input.el.dataset.pinValues;
      return;
    }
    input.el.dataset.jobTitle = input.jobTitle(input.mission.id, input.mission.title);
    if (input.wantsSeqLabels) input.el.dataset.seqLabels = "1";
    else delete input.el.dataset.seqLabels;
    if (input.wantsPinValues) {
      input.el.dataset.pinValues = "1";
      // MIT arithmetic + capture: S/Cout/D/Q nets readable without hunting Values.
      input.setShowValues(true);
    } else {
      delete input.el.dataset.pinValues;
    }
  } catch {
    /* */
  }
}

export const STUDIO_RESET_KEYS = [
  "circuit-studio.campaign.v1",
  "circuit-studio.exam.v1",
  "circuit-studio.achievements.v1",
  "circuit-studio.firstRun.v1",
] as const;

export function clearStudioProgressKeys(storage: Pick<Storage, "removeItem">): void {
  try {
    for (const key of STUDIO_RESET_KEYS) storage.removeItem(key);
  } catch {
    /* */
  }
}

export function toggleComponentSelection(
  current: readonly string[],
  componentId: string,
): string[] {
  return current.includes(componentId)
    ? current.filter((id) => id !== componentId)
    : [...current, componentId];
}

export function nextCircuitName(localeLabel: string, count: number): string {
  return localeLabel.replace("{n}", String(count + 1));
}
