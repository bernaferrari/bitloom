import { uiText as t, type LocaleId } from "../lib/i18n";
import { acceptDraftPlacement, acceptSnapshotPlacement } from "./studioPlaceOps";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import type { AgentProposalDraft } from "./studioAgentBuilder";

export type StudioProposalPorts = Readonly<{
  locale: LocaleId;
  role: () => "owner" | "editor" | "viewer";
  canMutate: () => boolean;
  draft: () => AgentProposalDraft | null;
  selectedGhostIds: () => readonly string[];
  snapshotCircuit: (proposal: NonNullable<AgentProposalDraft["agent"]>["proposal"]) => {
    components: readonly { typeId: string; x: number; y: number; label?: string }[];
    wires: readonly { points: number[] }[];
  };
  dispatchPlacement: (command: ReturnType<typeof generatedPlacementCommand>) => void;
  setProposalDraft: (draft: null) => void;
  setProposalDiff: (diff: null) => void;
  setSelectedGhostIds: (ids: string[]) => void;
  setProposalStatus: (status: "accepted" | "rejected") => void;
  appendAgentLog: (line: string) => void;
  setSeededEmpty: (seeded: boolean) => void;
  refresh: () => void;
  setStatus: (message: string) => void;
}>;

export function acceptStudioProposal(p: StudioProposalPorts, onlySelected = false): void {
  if (p.role() === "viewer") {
    p.setStatus(t("banner.viewerNoAccept", p.locale));
    return;
  }
  const draft = p.draft();
  if (!p.canMutate() || !draft?.components.length) return;
  const ids = onlySelected
    ? [...p.selectedGhostIds()]
    : draft.components.map((component) => component.id);
  if (!ids.length) {
    p.setStatus(t("status.selectGhost", p.locale));
    return;
  }
  const placement =
    draft.agent && !onlySelected
      ? acceptSnapshotPlacement(p.snapshotCircuit(draft.agent.proposal))
      : acceptDraftPlacement(draft, ids, onlySelected);
  p.dispatchPlacement(generatedPlacementCommand(placement, { origin: "agent:builder:accept" }));
  p.setProposalDraft(null);
  p.setProposalDiff(null);
  p.setSelectedGhostIds([]);
  p.setProposalStatus("accepted");
  p.appendAgentLog(
    t("agent.logAccepted", p.locale)
      .replace("{n}", String(placement.components.length))
      .replace("{w}", String(placement.wires.length)),
  );
  p.setSeededEmpty(true);
  p.refresh();
  p.setStatus(t("status.acceptedAi", p.locale).replace("{n}", String(placement.components.length)));
}

export function rejectStudioProposal(p: StudioProposalPorts): void {
  const n = p.draft()?.components.length ?? 0;
  p.setProposalDraft(null);
  p.setProposalDiff(null);
  p.setSelectedGhostIds([]);
  p.setProposalStatus("rejected");
  p.appendAgentLog(
    n
      ? t("agent.logRejectedN", p.locale).replace("{n}", String(n))
      : t("agent.logRejected", p.locale),
  );
  p.refresh();
  p.setStatus(t("status.proposalRejected", p.locale));
}
