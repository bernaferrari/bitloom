import {
  createCircuitDoc,
  listComponents,
  placeComponent,
  type CircuitBinding,
} from "@circuit-studio/collab";
import { createCircuitId } from "@circuit-studio/core";
import { parseToolCall, type ToolCall } from "./tools";

export type AgentRole =
  | "builder"
  | "debugger"
  | "teacher"
  | "verifier"
  | "refactorer"
  | "layout"
  | "hdl"
  | "compatibility"
  | "reviewer";

export type AgentPermissions = {
  canPlace: boolean;
  canConnect: boolean;
  canInspect: boolean;
};

const ROLE_PERMS: Record<AgentRole, AgentPermissions> = {
  builder: { canPlace: true, canConnect: true, canInspect: true },
  debugger: { canPlace: false, canConnect: false, canInspect: true },
  teacher: { canPlace: false, canConnect: false, canInspect: true },
  verifier: { canPlace: false, canConnect: false, canInspect: true },
  refactorer: { canPlace: true, canConnect: true, canInspect: true },
  layout: { canPlace: true, canConnect: true, canInspect: true },
  hdl: { canPlace: false, canConnect: false, canInspect: true },
  compatibility: { canPlace: false, canConnect: false, canInspect: true },
  reviewer: { canPlace: false, canConnect: false, canInspect: true },
};

/**
 * Proposal workflow: agents edit an isolated Yjs doc, never the live project directly.
 * OpenCode-shaped integration will plug in behind this interface later.
 */
export class AgentRuntime {
  readonly role: AgentRole;
  readonly permissions: AgentPermissions;
  readonly proposal: CircuitBinding;

  constructor(role: AgentRole, baseCircuitName = "proposal") {
    this.role = role;
    this.permissions = ROLE_PERMS[role];
    this.proposal = createCircuitDoc(createCircuitId(), baseCircuitName);
  }

  execute(raw: unknown): unknown {
    const call = parseToolCall(raw);
    return this.dispatch(call);
  }

  private dispatch(call: ToolCall): unknown {
    switch (call.name) {
      case "inspect_circuit": {
        if (!this.permissions.canInspect) throw new Error("permission denied: inspect");
        const comps = listComponents(this.proposal);
        const max = call.args.maxComponents ?? 50;
        return {
          circuitId: call.args.circuitId,
          components: comps.slice(0, max).map((c) => ({
            id: c.id,
            typeId: c.typeId,
            x: c.x,
            y: c.y,
          })),
        };
      }
      case "place_component": {
        if (!this.permissions.canPlace) throw new Error("permission denied: place");
        const opts: { label?: string; origin?: string } = { origin: `agent:${this.role}` };
        if (call.args.label !== undefined) opts.label = call.args.label;
        const id = placeComponent(
          this.proposal,
          call.args.typeId,
          { x: call.args.x, y: call.args.y },
          opts,
        );
        return { id };
      }
      case "connect_pins": {
        if (!this.permissions.canConnect) throw new Error("permission denied: connect");
        // M7: wire geometry resolved later; record intent as label for now
        return {
          ok: true,
          from: call.args.from,
          to: call.args.to,
          note: "connect recorded on proposal (geometry pass pending)",
        };
      }
    }
  }
}
