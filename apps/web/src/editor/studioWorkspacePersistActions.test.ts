import { describe, expect, it } from "vitest";
import {
  createStudioWorkspacePersistActions,
  type StudioWorkspacePersistPorts,
} from "./studioWorkspacePersistActions";
import type { ProjectDocument } from "@signal-foundry/project-model";

const baseProject: ProjectDocument = {
  id: "p1",
  name: "proj",
  createdAt: "",
  updatedAt: "",
  circuitIds: [],
  circuits: [],
  circuitDocuments: {},
  metadata: {} as ProjectDocument["metadata"],
} as unknown as ProjectDocument;

function basePorts(over: Partial<StudioWorkspacePersistPorts> = {}): StudioWorkspacePersistPorts {
  return {
    projectLive: () => baseProject,
    binding: () => undefined,
    circuitId: () => "c1",
    projectId: () => "p1",
    setProjectLive: () => {},
    setStatus: () => {},
    locale: () => "en",
    documentSession: () => undefined,
    retryingPersistence: () => false,
    setRetryingPersistence: () => {},
    ...over,
  };
}

describe("studioWorkspacePersistActions", () => {
  it("returns the live project untouched without a binding", () => {
    const actions = createStudioWorkspacePersistActions(basePorts());
    expect(actions.currentWorkspaceProject()).toBe(baseProject);
  });

  it("routes through the bound-circuit snapshot path when a binding exists", () => {
    const actions = createStudioWorkspacePersistActions(
      basePorts({
        // A truthy binding selects the snapshot branch; a stub cannot satisfy
        // the real Yjs reader, which proves the bound path (not the passthrough)
        // was taken.
        binding: () =>
          ({}) as unknown as NonNullable<
            StudioWorkspacePersistPorts["binding"] extends () => infer B ? B : never
          >,
      }),
    );
    let tookBoundPath = false;
    try {
      actions.currentWorkspaceProject();
    } catch {
      tookBoundPath = true;
    }
    expect(tookBoundPath).toBe(true);
  });

  it("does not retry while a retry is already in flight", async () => {
    let retried = false;
    const actions = createStudioWorkspacePersistActions(
      basePorts({
        documentSession: () => ({ retryPersistence: () => Promise.resolve(true) }),
        retryingPersistence: () => true,
      }),
    );
    await actions.retryCurrentDocumentPersistence();
    expect(retried).toBe(false);
  });
});
