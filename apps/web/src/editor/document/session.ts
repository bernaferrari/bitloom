import type * as Y from "yjs";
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

export type DocumentSessionState = "loading" | "ready" | "error";
export type CircuitSnapshot = Parameters<typeof restoreSnapshot>[1];

export type DocumentSessionOptions = Readonly<{
  roomId: string;
  binding: CircuitBinding;
  getFallbackSnapshot: () => CircuitSnapshot | undefined;
  persistProject: (binding: CircuitBinding) => void;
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
    const result = await loadDocFromIdbResult(this.options.roomId, this.binding.doc);
    rebindCircuitDoc(this.binding);
    this.options.onBindingReplaced(this.binding);
    const fallback = this.options.getFallbackSnapshot();
    const durableDocumentIsEmpty =
      listComponents(this.binding).length === 0 && listWires(this.binding).length === 0;
    if (
      fallback &&
      ((fallback.components?.length ?? 0) > 0 || (fallback.wires?.length ?? 0) > 0) &&
      (result.status !== "loaded" || durableDocumentIsEmpty)
    ) {
      restoreSnapshot(this.binding, fallback, "project-fallback");
    }
    if (result.status === "error") {
      this.options.onPersistenceError(result.error);
      this.options.onState("error");
    } else {
      this.options.onPersistenceError(null);
      this.options.onState("ready");
    }
    this.options.refresh();
    return result.status === "loaded";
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
    this.detachDocumentListener();
    this.unbindPersistence?.();
    this.unbindPersistence = undefined;
  }

  private readonly handleDocumentUpdate = (): void => {
    this.revision += 1;
    this.options.onRevision(this.revision, this.binding);
  };

  private detachDocumentListener(): void {
    if (!this.attached) return;
    this.binding.doc.off("update", this.handleDocumentUpdate);
    this.attached = false;
  }
}
