import { CollaborationControlClient, LocalAwareness, createRemoteCollaborationProvider, defaultAwarenessState, type CollaborationProvider, type CollaborationRole, type GuestIdentity } from "@signal-foundry/collab";
import type { Project } from "../model/types";
import { ForgeRoomDocument } from "./document";

export class ForgeLiveSession {
  document = new ForgeRoomDocument();
  readonly awareness = new LocalAwareness();
  provider: CollaborationProvider | null = null;
  role: CollaborationRole = "viewer";
  roomId = "";
  private previous: Project | undefined;
  private readonly listeners = new Set<() => void>();
  private control: CollaborationControlClient | null = null;
  private identity: GuestIdentity | null = null;
  private stopProvider: (() => void) | undefined;
  private change = () => this.listeners.forEach(listener => listener());
  constructor(readonly onProject: (project: Project) => void) { this.bindDocument(); this.awareness.on("change", this.change); }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener); };
  get writable() { return this.provider?.getSnapshot().writable ?? true; }
  get status() { return this.provider?.getSnapshot().status ?? "disconnected"; }
  get connected() { return !!this.provider; }
  private bindDocument() {
    this.document.doc.on("afterTransaction", transaction => {
      if (transaction.origin === this.document.origin) { this.change(); return; }
      const project = this.document.read();
      if (project) { this.previous = project; this.onProject(project); }
      this.change();
    });
  }
  sync(project: Project) {
    if (this.provider && this.previous && project.id !== this.previous.id) { this.leave(); return; }
    if (!this.provider || !this.writable || this.previous === project) return;
    this.document.write(project, this.previous); this.previous = project;
  }
  async start(options: { baseUrl: string; websocketUrl: string; name: string; project: Project; invite?: string }) {
    if (this.provider) throw new Error("Leave the current room first.");
    this.identity = await CollaborationControlClient.bootstrapGuest(options.baseUrl, options.name);
    this.control = new CollaborationControlClient({ baseUrl: options.baseUrl, identityCredential: async () => {
      if (this.identity!.expiresAt < Date.now() + 30_000) this.identity = await CollaborationControlClient.refreshGuest(options.baseUrl, this.identity!.refreshCredential);
      return this.identity!.credential;
    } });
    const room = options.invite ? await this.control.acceptInvite(options.invite) : await this.control.createRoom();
    this.roomId = room.roomId; this.role = room.role;
    if (!options.invite) { this.document.write(options.project); this.document.undoManager.clear(); this.previous = options.project; }
    this.awareness.setLocalFields(defaultAwarenessState(options.name));
    let firstToken = true;
    this.provider = createRemoteCollaborationProvider({ roomId: room.roomId, url: options.websocketUrl, token: async () => { if (firstToken) { firstToken = false; return room.token; } return (await this.control!.openSession(room.roomId)).token; }, document: this.document.doc, awareness: this.awareness, writable: room.role !== "viewer", batchMs: 150, awarenessBatchMs: 100,
      hydrationIntent: { kind: options.invite ? "join-room" : "create-room" },
      onDocumentReplaced: doc => {
        this.document.destroy(); this.document = new ForgeRoomDocument(doc); this.bindDocument();
        const project = this.document.read(); if (project) { this.previous = project; this.onProject(project); } this.change();
      },
    });
    this.stopProvider = this.provider.subscribe(() => this.change()); this.provider.connect(); this.change();
  }
  async invite(role: "editor" | "viewer") {
    if (this.role !== "owner" || !this.control) throw new Error("Only the room owner can invite people.");
    return this.control.createInvite(this.roomId, role, 60 * 60 * 24, { reusable: true });
  }
  undo() { if (this.writable) this.document.undoManager.undo(); }
  redo() { if (this.writable) this.document.undoManager.redo(); }
  leave() {
    this.stopProvider?.(); this.provider?.destroy(); this.provider = null;
    this.document.destroy(); this.document = new ForgeRoomDocument(); this.bindDocument(); this.previous = undefined;
    this.awareness.clearRemoteStates(); this.roomId = ""; this.role = "viewer"; this.change();
  }
  destroy() { this.leave(); this.awareness.off("change", this.change); this.document.destroy(); this.document.doc.destroy(); this.listeners.clear(); }
}
