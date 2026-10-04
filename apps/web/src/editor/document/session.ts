import * as Y from "yjs";
import {
  bindIdbPersistence,
  listComponents,
  listWires,
  loadDocFromIdbResult,
  rebindCircuitDoc,
  restoreSnapshot,
  saveDocToIdbResult,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { saveDocumentCheckpoint, waitForDocumentCheckpoint } from "./teardownPersistence";

export type DocumentSessionState = "loading" | "ready" | "error";
export type CircuitSnapshot = Parameters<typeof restoreSnapshot>[1];

export type DocumentSessionOptions = Readonly<{
  roomId: string;
  binding: CircuitBinding;
  getFallbackSnapshot: () => CircuitSnapshot | undefined;
  preferFallbackSnapshot?: () => boolean;
  persistProject: (binding: CircuitBinding, pendingDurableWrite?: boolean) => void;
  onRevision: (revision: number, binding: CircuitBinding) => void;
  onPersisted: (revision: number, binding: CircuitBinding) => void;
  onState: (state: DocumentSessionState) => void;
  onPersistenceError: (error: Error | null) => void;
  onBindingReplaced: (binding: CircuitBinding) => void;
  onSelectionPrune: (componentIds: ReadonlySet<string>, wireIds: ReadonlySet<string>) => void;
  refresh: () => void;
}>;

/** Owns the durable Yjs document lifecycle without owning any view framework state. */
export class EditorDocumentSession {
  private readonly options: DocumentSessionOptions;
  private binding: CircuitBinding;
  private revision = 0;
  private unbindPersistence: (() => void) | undefined;
  private attached = false;
  private hydrated = false;
  private disposed = false;
  private dirty = false;

  public constructor(options: DocumentSessionOptions) {
    this.options = options;
    this.binding = options.binding;
  }

  public get currentBinding(): CircuitBinding {
    return this.binding;
  }

  public get currentRevision(): number {
    return this.revision;
  }

  public attach(): void {
    if (this.attached) return;
    this.attached = true;
    this.binding.doc.on("update", this.handleDocumentUpdate);
  }

  public replaceDocument(nextDocument: Y.Doc): void {
    if (this.binding.doc === nextDocument) return;
    const persistenceWasInstalled = this.unbindPersistence !== undefined;
    this.detachDocumentListener();
    this.unbindPersistence?.();
    this.unbindPersistence = undefined;
    this.binding.doc = nextDocument;
    rebindCircuitDoc(this.binding);
    this.options.onBindingReplaced(this.binding);
    this.attach();
    const componentIds = new Set(
      listComponents(this.binding).map((component) => String(component.id)),
    );
    const wireIds = new Set(listWires(this.binding).map((wire) => String(wire.id)));
    this.options.onSelectionPrune(componentIds, wireIds);
    this.options.refresh();
    if (persistenceWasInstalled) this.installPersistence();
  }

  public installPersistence(): void {
    if (this.unbindPersistence) return;
    this.unbindPersistence = bindIdbPersistence(
      this.options.roomId,
      this.binding.doc,
      () => {
        this.options.persistProject(this.binding);
        this.options.onPersisted(this.revision, this.binding);
        this.options.onPersistenceError(null);
        this.options.onState("ready");
      },
      (error) => this.options.onPersistenceError(error),
    );
  }

  public async hydrate(): Promise<boolean> {
    this.options.onState("loading");
    const checkpoint = await waitForDocumentCheckpoint(this.options.roomId);
    if (this.disposed) return false;
    // Loading into fresh root maps would make them compete with the persisted maps.
    const loadedDocument = new Y.Doc();
    const result = await loadDocFromIdbResult(this.options.roomId, loadedDocument);
    if (this.disposed) {
      loadedDocument.destroy();
      return result.status === "loaded";
    }
    if (checkpoint) Y.applyUpdate(loadedDocument, checkpoint, "session-checkpoint");
    let replacedDocument: Y.Doc | undefined;
    if (result.status === "loaded" || checkpoint) {
      this.detachDocumentListener();
      replacedDocument = this.binding.doc;
      this.binding.doc = loadedDocument;
      this.attach();
    } else {
      loadedDocument.destroy();
    }
    rebindCircuitDoc(this.binding);
    this.options.onBindingReplaced(this.binding);
    replacedDocument?.destroy();
    const fallback = this.options.getFallbackSnapshot();
    const durableDocumentIsEmpty =
      listComponents(this.binding).length === 0 && listWires(this.binding).length === 0;
    let restoredFallback = false;
    if (
      !checkpoint &&
      fallback &&
      (this.options.preferFallbackSnapshot?.() ||
        (((fallback.components?.length ?? 0) > 0 || (fallback.wires?.length ?? 0) > 0) &&
          (result.status !== "loaded" || durableDocumentIsEmpty)))
    ) {
      restoreSnapshot(this.binding, fallback, "project-fallback");
      restoredFallback = true;
    }
    this.hydrated = true;
    if (result.status === "error") {
      this.options.onPersistenceError(result.error);
      this.options.onState("error");
    } else {
      this.options.onPersistenceError(null);
      this.options.onState("ready");
    }
    this.options.refresh();
    return result.status === "loaded" && !restoredFallback;
  }

  public async retryPersistence(): Promise<boolean> {
    const revision = this.revision;
    const result = await saveDocToIdbResult(this.options.roomId, this.binding.doc);
    if (result.status === "error") {
      this.options.onPersistenceError(result.error);
      return false;
    }
    if (revision !== this.revision) return false;
    this.options.persistProject(this.binding);
    this.options.onPersisted(revision, this.binding);
    this.options.onPersistenceError(null);
    this.options.onState("ready");
    return true;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.checkpoint();
    this.disposed = true;
    this.detachDocumentListener();
    this.unbindPersistence?.();
    this.unbindPersistence = undefined;
  }

  /** Called synchronously for sheet switches and page lifecycle exits before debounce can run. */
  public checkpoint(): void {
    if (!this.hydrated || !this.dirty) return;
    try {
      this.options.persistProject(this.binding, true);
    } catch (error) {
      this.options.onPersistenceError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      // A failed project snapshot must not prevent the independent durable write.
      saveDocumentCheckpoint(this.options.roomId, this.binding.doc);
      this.dirty = false;
    }
  }

  private readonly handleDocumentUpdate = (): void => {
    this.revision += 1;
    if (this.hydrated) this.dirty = true;
    this.options.onRevision(this.revision, this.binding);
  };

  private detachDocumentListener(): void {
    if (!this.attached) return;
    this.binding.doc.off("update", this.handleDocumentUpdate);
    this.attached = false;
  }
}
