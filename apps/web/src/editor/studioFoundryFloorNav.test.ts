import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  goStudioFoundryFloorNav,
  loadFoundryNavProject,
  type StudioFoundryFloorNavPorts,
} from "./studioFoundryFloorNav";

function stubPorts(
  overrides: Partial<StudioFoundryFloorNavPorts> = {},
): StudioFoundryFloorNavPorts {
  return {
    locale: "en",
    projectId: "p1",
    liveProject: () => ({
      id: "p1",
      circuits: [{ id: "floor", name: "Foundry Floor" }],
      metadata: { foundryFloorId: "floor" },
    }),
    fallbackProject: { id: "p1", circuits: [] },
    loadProject: () => null,
    saveProject: () => undefined,
    setProjectLive: () => undefined,
    addCircuitToProject: () => null,
    onSelectCircuit: () => undefined,
    setStatus: () => undefined,
    ...overrides,
  };
}

describe("studio foundry floor nav", () => {
  it("prefers the live project when the open id matches", () => {
    const live = { id: "p1" };
    expect(loadFoundryNavProject("p1", live, () => ({ id: "stored" }), { id: "fallback" })).toBe(
      live,
    );
  });

  it("falls back to load, then the host project", () => {
    expect(
      loadFoundryNavProject("p1", { id: "other" }, () => ({ id: "stored" }), { id: "fallback" }),
    ).toEqual({ id: "stored" });
    expect(
      loadFoundryNavProject(
        "p1",
        null,
        () => {
          throw new Error("missing");
        },
        { id: "fallback" },
      ),
    ).toEqual({ id: "fallback" });
  });

  it("selects the ensured floor circuit", () => {
    const events: string[] = [];
    goStudioFoundryFloorNav(
      stubPorts({
        onSelectCircuit: (id) => events.push(`select:${id}`),
        setStatus: (status) => events.push(status),
      }),
    );
    expect(events).toEqual(["select:floor", t("status.foundryFloorOpen", "en")]);
  });

  it("reports failure when the floor cannot be ensured", () => {
    const events: string[] = [];
    goStudioFoundryFloorNav(
      stubPorts({
        liveProject: () => ({ id: "p1", circuits: [] }),
        loadProject: () => null,
        fallbackProject: { id: "p1", circuits: [] },
        setStatus: (status) => events.push(status),
      }),
    );
    expect(events).toEqual([t("status.foundryFloorFail", "en")]);
  });
});
