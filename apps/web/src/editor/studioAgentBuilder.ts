import { AgentRuntime } from "@signal-foundry/agent-runtime";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { studioCircuitDiffFromParts } from "./studioVersionDiff";
import { toYComponents, toYWires } from "./studioCircuitAdapters";
import type { StudioCircuitDiff } from "./VersionHistoryPanel";

export type AgentProposalDraft = {
  components: { id: string; typeId: string; x: number; y: number; label?: string }[];
  wires: { points: number[] }[];
  agent?: AgentRuntime;
};

export type StudioAgentBuilderPorts = Readonly<{
  locale: LocaleId;
  role: () => "owner" | "editor" | "viewer";
  aiEnabled: () => boolean;
  componentCount: () => number;
  snapshotProposal: (agent: AgentRuntime) => {
    components: { id: string; typeId: string; x: number; y: number; label?: string }[];
    wires: { points: number[] }[];
  };
  liveSnapshot: () => {
    components: { id: string; typeId: string; x: number; y: number; label?: string }[];
    wires: { id: string; points: number[] }[];
  } | null;
  diffProposal: (
    base: { components: ReturnType<typeof toYComponents>; wires: ReturnType<typeof toYWires> },
    draft: { components: ReturnType<typeof toYComponents>; wires: ReturnType<typeof toYWires> },
  ) => {
    added: string[];
    removed: string[];
    moved: string[];
    changed: string[];
    wireAdded: string[];
    wireRemoved: string[];
  };
  setProposalDraft: (draft: AgentProposalDraft | null) => void;
  setSelectedGhostIds: (ids: string[]) => void;
  setProposalDiff: (diff: StudioCircuitDiff | null) => void;
  setProposalStatus: (status: "idle" | "draft" | "accepted" | "rejected") => void;
  setAgentLog: (logs: string[]) => void;
  setStatus: (message: string) => void;
  setAgentOpen: (open: boolean) => void;
  setRail: (rail: "design" | "sim" | "ai" | "compat") => void;
  refresh: () => void;
}>;

export function agentBuilderOrigin(componentCount: number): { x: number; y: number } {
  return {
    x: 80 + (componentCount % 5) * 24,
    y: 200 + Math.floor(componentCount / 5) * 16,
  };
}

function placeAndConnect(agent: AgentRuntime, origin: { x: number; y: number }): void {
  const a = agent.execute({
    name: "place_component",
    args: { typeId: "C-INPUT", x: origin.x, y: origin.y, label: "A" },
  }) as { id: string };
  const b = agent.execute({
    name: "place_component",
    args: { typeId: "C-INPUT", x: origin.x, y: origin.y + 48, label: "B" },
  }) as { id: string };
  const gate = agent.execute({
    name: "place_component",
    args: { typeId: "C-AND", x: origin.x + 120, y: origin.y + 20, label: "G1" },
  }) as { id: string };
  const out = agent.execute({
    name: "place_component",
    args: { typeId: "C-OUTPUT", x: origin.x + 220, y: origin.y + 24, label: "Y" },
  }) as { id: string };
  agent.execute({ name: "connect_pins", args: { from: `${a.id}.y`, to: `${gate.id}.a` } });
  agent.execute({ name: "connect_pins", args: { from: `${b.id}.y`, to: `${gate.id}.b` } });
  agent.execute({ name: "connect_pins", args: { from: `${gate.id}.y`, to: `${out.id}.a` } });
}

export function runStudioAgentBuilder(p: StudioAgentBuilderPorts): void {
  if (p.role() === "viewer") {
    p.setStatus(t("banner.viewerStatus", p.locale));
    return;
  }
  if (!p.aiEnabled()) {
    p.setStatus(t("status.aiDisabledHardline", p.locale));
    return;
  }
  const agent = new AgentRuntime("builder", "ai-proposal");
  const logs: string[] = [];
  try {
    placeAndConnect(agent, agentBuilderOrigin(p.componentCount()));
    const draft = p.snapshotProposal(agent);
    logs.push(
      t("agent.draftReady", p.locale)
        .replace("{parts}", String(draft.components.length))
        .replace("{wires}", String(draft.wires.length)),
    );
    logs.push(
      coachToastCopy(
        "Review ghosts, then Accept or Reject — nothing hits the live board yet.",
        p.locale,
      ),
    );
    p.setProposalDraft({
      components: draft.components.map((component) => ({
        id: String(component.id),
        typeId: component.typeId,
        x: component.x,
        y: component.y,
        ...(component.label ? { label: component.label } : {}),
      })),
      wires: draft.wires.map((wire) => ({ points: wire.points })),
      agent,
    });
    p.setSelectedGhostIds(draft.components.map((component) => String(component.id)));
    const live = p.liveSnapshot();
    const baseSnap = {
      components: toYComponents(
        (live?.components ?? []).map((component) => ({
          id: String(component.id),
          typeId: component.typeId,
          x: component.x,
          y: component.y,
          label: component.label ?? "",
        })),
      ),
      wires: toYWires(
        (live?.wires ?? []).map((wire) => ({
          id: String(wire.id),
          points: [...wire.points],
        })),
      ),
    };
    const draftSnap = {
      components: toYComponents(
        draft.components.map((component) => ({
          id: String(component.id),
          typeId: component.typeId,
          x: component.x,
          y: component.y,
          label: component.label ?? "",
        })),
      ),
      wires: toYWires(
        draft.wires.map((wire, index) => ({
          id: `pw${index}`,
          points: [...wire.points],
        })),
      ),
    };
    const diff = p.diffProposal(baseSnap, draftSnap);
    const byId = new Map(draft.components.map((component) => [String(component.id), component]));
    p.setProposalDiff(
      studioCircuitDiffFromParts({
        locale: p.locale,
        added: diff.added,
        removed: diff.removed,
        moved: diff.moved,
        changed: diff.changed,
        wireAdded: diff.wireAdded,
        wireRemoved: diff.wireRemoved,
        lookup: (id) => {
          const component = byId.get(String(id));
          return component
            ? {
                id: String(id),
                typeId: component.typeId,
                label: component.label ?? "",
                x: component.x,
                y: component.y,
              }
            : { id: String(id), typeId: "C-UNKNOWN", label: "" };
        },
      }),
    );
    p.setProposalStatus("draft");
  } catch (err) {
    logs.push(err instanceof Error ? err.message : String(err));
    p.setProposalDraft(null);
    p.setProposalDiff(null);
    p.setProposalStatus("idle");
  }
  p.setAgentLog(logs);
  if (!p.aiEnabled()) {
    p.setStatus(t("status.aiDisabledHardline", p.locale));
    p.refresh();
    return;
  }
  p.setAgentOpen(true);
  p.setRail("ai");
  p.refresh();
}
