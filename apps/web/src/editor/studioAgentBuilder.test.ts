import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  agentBuilderOrigin,
  runStudioAgentBuilder,
  type StudioAgentBuilderPorts,
} from "./studioAgentBuilder";

function stubPorts(overrides: Partial<StudioAgentBuilderPorts> = {}): StudioAgentBuilderPorts {
  return {
    locale: "en",
    role: () => "owner",
    aiEnabled: () => true,
    componentCount: () => 0,
    snapshotProposal: () => ({
      components: [{ id: "a", typeId: "C-INPUT", x: 80, y: 200, label: "A" }],
      wires: [{ points: [0, 0, 8, 0] }],
    }),
    liveSnapshot: () => ({ components: [], wires: [] }),
    diffProposal: () => ({
      added: ["a"],
      removed: [],
      moved: [],
      changed: [],
      wireAdded: [],
      wireRemoved: [],
    }),
    setProposalDraft: () => undefined,
    setSelectedGhostIds: () => undefined,
    setProposalDiff: () => undefined,
    setProposalStatus: () => undefined,
    setAgentLog: () => undefined,
    setStatus: () => undefined,
    setAgentOpen: () => undefined,
    setRail: () => undefined,
    refresh: () => undefined,
    ...overrides,
  };
}

describe("studio agent builder", () => {
  it("offsets the AND draft origin by component count", () => {
    expect(agentBuilderOrigin(0)).toEqual({ x: 80, y: 200 });
    expect(agentBuilderOrigin(6)).toEqual({ x: 104, y: 216 });
  });

  it("blocks viewers before creating a proposal", () => {
    const events: string[] = [];
    runStudioAgentBuilder(
      stubPorts({
        role: () => "viewer",
        setStatus: (message) => events.push(message),
        setAgentOpen: () => events.push("open"),
      }),
    );
    expect(events).toEqual([t("banner.viewerStatus", "en")]);
  });

  it("blocks hardline AI before creating a proposal", () => {
    const events: string[] = [];
    runStudioAgentBuilder(
      stubPorts({
        aiEnabled: () => false,
        setStatus: (message) => events.push(message),
        setAgentOpen: () => events.push("open"),
      }),
    );
    expect(events).toEqual([t("status.aiDisabledHardline", "en")]);
  });
});
