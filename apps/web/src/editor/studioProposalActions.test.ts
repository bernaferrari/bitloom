import { describe, expect, it, vi } from "vitest";
import {
  acceptStudioProposal,
  rejectStudioProposal,
  type StudioProposalPorts,
} from "./studioProposalActions";

function ports(overrides: Partial<StudioProposalPorts> = {}): StudioProposalPorts {
  return {
    locale: "en",
    role: () => "owner",
    canMutate: () => true,
    draft: () => ({
      components: [{ id: "a", typeId: "C-AND", x: 0, y: 0 }],
      wires: [],
    }),
    selectedGhostIds: () => ["a"],
    snapshotCircuit: () => ({ components: [], wires: [] }),
    dispatchPlacement: vi.fn(),
    setProposalDraft: vi.fn(),
    setProposalDiff: vi.fn(),
    setSelectedGhostIds: vi.fn(),
    setProposalStatus: vi.fn(),
    appendAgentLog: vi.fn(),
    setSeededEmpty: vi.fn(),
    refresh: vi.fn(),
    setStatus: vi.fn(),
    ...overrides,
  };
}

describe("studioProposalActions", () => {
  it("refuses viewer accept", () => {
    const p = ports({ role: () => "viewer" });
    acceptStudioProposal(p);
    expect(p.dispatchPlacement).not.toHaveBeenCalled();
    expect(p.setStatus).toHaveBeenCalled();
  });

  it("accepts a draft placement and clears ghosts", () => {
    const p = ports();
    acceptStudioProposal(p);
    expect(p.dispatchPlacement).toHaveBeenCalledOnce();
    expect(p.setProposalStatus).toHaveBeenCalledWith("accepted");
    expect(p.setSelectedGhostIds).toHaveBeenCalledWith([]);
    expect(p.setSeededEmpty).toHaveBeenCalledWith(true);
  });

  it("rejects a draft and logs the count", () => {
    const p = ports();
    rejectStudioProposal(p);
    expect(p.setProposalStatus).toHaveBeenCalledWith("rejected");
    expect(p.appendAgentLog).toHaveBeenCalledOnce();
    expect(p.refresh).toHaveBeenCalledOnce();
  });
});
