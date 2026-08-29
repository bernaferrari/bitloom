export type BoardCoachModeKind = "stamp" | "wire" | "place";

export function boardModeClassList(kind: BoardCoachModeKind): {
  "is-place": boolean;
  "is-stamp": boolean;
  "is-wire": boolean;
} {
  return {
    "is-place": kind === "place",
    "is-stamp": kind === "stamp",
    "is-wire": kind === "wire",
  };
}

export function boardModeFlag(
  kind: BoardCoachModeKind,
  expected: BoardCoachModeKind,
): "" | undefined {
  return kind === expected ? "" : undefined;
}

export function boardModeSupportTopic(kind: BoardCoachModeKind): "factory" | "softlock" {
  return kind === "stamp" ? "factory" : "softlock";
}

export function boardModuleChipClass(armed: boolean): string {
  return armed ? "cs-chip cs-chip--xs is-armed" : "cs-chip cs-chip--xs";
}

export function boardStampArmedAttr(armed: boolean): "1" | "0" {
  return armed ? "1" : "0";
}
