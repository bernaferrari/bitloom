export function boardPathPickAttr(): "logic_only" {
  return "logic_only";
}

export function boardDecisionSupportTopic(
  kind: "wall" | "wallTip" | "path",
): "factory" | "hierarchy" | "pathChoice" {
  if (kind === "wall") return "factory";
  if (kind === "wallTip") return "hierarchy";
  return "pathChoice";
}
