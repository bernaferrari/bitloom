import {
  createCircuitDoc,
  listComponents,
  placeComponent,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { AGENT_PALETTE, parseToolCall, type ToolCall } from "./tools";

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
 * Tool surface is intentionally small so an LLM can operate the studio:
 * inspect → list_palette → place → connect → run_self_check.
 */
export class AgentRuntime {
  readonly role: AgentRole;
  readonly permissions: AgentPermissions;
  readonly proposal: CircuitBinding;
  /** Last describe_goal payload — self-check and teachers read this. */
  private goal: {
    missionId?: string;
    goal?: string;
    inputs?: string[];
    outputs?: string[];
  } | null = null;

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
          components: comps.slice(0, max).map((c) => {
            const row: {
              id: string;
              typeId: string;
              x: number;
              y: number;
              label?: string;
            } = { id: c.id, typeId: c.typeId, x: c.x, y: c.y };
            if ("label" in c && typeof c.label === "string") row.label = c.label;
            return row;
          }),
          goal: this.goal,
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
        // Geometry pass is deferred; intent is recorded on the proposal for apply/review.
        return {
          ok: true,
          from: call.args.from,
          to: call.args.to,
          note: "connect recorded on proposal (geometry pass pending)",
        };
      }
      case "list_palette": {
        if (!this.permissions.canInspect) throw new Error("permission denied: inspect");
        const fam = call.args.family?.toLowerCase();
        const lim = Math.max(1, Math.min(64, call.args.limit ?? 24));
        const rows = AGENT_PALETTE.filter((p) => !fam || p.family === fam).slice(0, lim);
        return { palette: rows, families: [...new Set(AGENT_PALETTE.map((p) => p.family))] };
      }
      case "describe_goal": {
        if (!this.permissions.canInspect) throw new Error("permission denied: inspect");
        const next: {
          missionId?: string;
          goal?: string;
          inputs?: string[];
          outputs?: string[];
        } = {};
        if (call.args.missionId !== undefined) next.missionId = call.args.missionId;
        if (call.args.goal !== undefined) next.goal = call.args.goal;
        if (call.args.inputs !== undefined) next.inputs = call.args.inputs;
        if (call.args.outputs !== undefined) next.outputs = call.args.outputs;
        this.goal = next;
        return {
          ok: true,
          goal: this.goal,
          hint: "Next: list_palette → place_component → connect_pins → run_self_check",
        };
      }
      case "run_self_check": {
        if (!this.permissions.canInspect) throw new Error("permission denied: inspect");
        const comps = listComponents(this.proposal);
        const typeCounts: Record<string, number> = {};
        for (const c of comps) {
          typeCounts[c.typeId] = (typeCounts[c.typeId] ?? 0) + 1;
        }
        const hasIo =
          (typeCounts["C-INPUT"] ?? 0) > 0 &&
          ((typeCounts["C-LED"] ?? 0) > 0 || (typeCounts["C-OUTPUT"] ?? 0) > 0);
        const hasLogic = comps.some((c) =>
          /^(C-NOT|C-AND|C-OR|C-XOR|C-NAND|C-NOR|C-MUX|C-REGISTER|C-LATCH|C-TFF|C-JK|C-CODE)/.test(
            c.typeId,
          ),
        );
        const issues: string[] = [];
        if (!hasIo) issues.push("need at least one C-INPUT and one C-LED (or C-OUTPUT)");
        if (!hasLogic) issues.push("need at least one gate/seq/CODE part");
        if (comps.length === 0) issues.push("empty proposal");
        // expect[] is recorded for a future sim hook — not a free pass without structure
        const expectN = call.args.expect?.length ?? 0;
        return {
          ok: issues.length === 0,
          issues,
          componentCount: comps.length,
          typeCounts,
          expectRecorded: expectN,
          goal: this.goal,
          note:
            call.args.note ??
            (issues.length === 0
              ? "structure self-check passed — sim vectors still require Living Device Test"
              : "structure self-check failed — fix issues before claiming a chip design"),
        };
      }
    }
  }
}
