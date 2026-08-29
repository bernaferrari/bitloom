export type CommandCategory =
  "navigation" | "components" | "tools" | "simulation" | "view" | "export";

export type CommandItem = Readonly<{
  id: string;
  label: string;
  category: CommandCategory;
  keywords?: readonly string[];
  shortcut?: readonly string[];
  focusPolicy?: "restore" | "managed";
  run: () => void;
}>;

function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function fuzzyScore(query: string, value: string): number | null {
  const needle = normalize(query);
  const haystack = normalize(value);
  if (!needle) return 0;
  const direct = haystack.indexOf(needle);
  if (direct >= 0) return direct + (haystack.length - needle.length) * 0.01;
  let cursor = 0;
  let score = 20;
  let previous = -2;
  for (const character of needle) {
    const index = haystack.indexOf(character, cursor);
    if (index < 0) return null;
    score += index === previous + 1 ? 0.1 : 1 + index * 0.02;
    previous = index;
    cursor = index + 1;
  }
  return score;
}

export function searchCommands(commands: readonly CommandItem[], query: string): CommandItem[] {
  return commands
    .map((command, index) => ({
      command,
      index,
      score: fuzzyScore(
        query,
        [command.label, command.category, ...(command.keywords ?? [])].join(" "),
      ),
    }))
    .filter((entry): entry is typeof entry & { score: number } => entry.score !== null)
    .sort((left, right) => left.score - right.score || left.index - right.index)
    .map((entry) => entry.command);
}

export function formatCommandShortcut(keys: readonly string[], isMac: boolean): string {
  return keys
    .map((key) => {
      if (key === "primary") return isMac ? "⌘" : "Ctrl";
      if (key === "shift") return isMac ? "⇧" : "Shift";
      if (key === "alt") return isMac ? "⌥" : "Alt";
      return key;
    })
    .join(isMac ? "" : "+");
}
