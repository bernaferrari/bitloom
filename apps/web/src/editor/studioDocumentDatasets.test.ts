import { describe, expect, it } from "vitest";
import {
  applyFocusDataset,
  applyJobTitleDataset,
  applySimLiveDataset,
  clearStudioProgressKeys,
  nextCircuitName,
  STUDIO_RESET_KEYS,
  toggleComponentSelection,
} from "./studioDocumentDatasets";

function fakeEl(): HTMLElement {
  const dataset: Record<string, string> = {};
  return {
    dataset: new Proxy(dataset, {
      deleteProperty(target, key) {
        delete target[String(key)];
        return true;
      },
    }),
  } as HTMLElement;
}

describe("studio document datasets", () => {
  it("writes focus and sim-live flags", () => {
    const el = fakeEl();
    applyFocusDataset(el, true, 12);
    applySimLiveDataset(el, true);
    expect(el.dataset.focusMode).toBe("1");
    expect(el.dataset.foundryScore).toBe("12");
    expect(el.dataset.simLive).toBe("1");
  });

  it("promotes pin values and clears job datasets when idle", () => {
    const el = fakeEl();
    const events: string[] = [];
    applyJobTitleDataset({
      el,
      mission: { id: "sf.add", title: "Add" },
      jobTitle: (id, title) => `${id}:${title}`,
      wantsSeqLabels: true,
      wantsPinValues: true,
      setShowValues: (show) => events.push(`values:${show}`),
    });
    expect(el.dataset.jobTitle).toBe("sf.add:Add");
    expect(el.dataset.seqLabels).toBe("1");
    expect(el.dataset.pinValues).toBe("1");
    expect(events).toEqual(["values:true"]);
    applyJobTitleDataset({
      el,
      mission: null,
      jobTitle: () => "",
      wantsSeqLabels: false,
      wantsPinValues: false,
      setShowValues: () => undefined,
    });
    expect(el.dataset.jobTitle).toBeUndefined();
  });

  it("clears reset keys and toggles component selection", () => {
    const store = new Map<string, string>(STUDIO_RESET_KEYS.map((key) => [key, "1"]));
    clearStudioProgressKeys({
      removeItem: (key) => {
        store.delete(key);
      },
    });
    expect(store.size).toBe(0);
    expect(toggleComponentSelection(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleComponentSelection(["a", "b"], "a")).toEqual(["b"]);
    expect(nextCircuitName("Circuit {n}", 2)).toBe("Circuit 3");
  });
});
