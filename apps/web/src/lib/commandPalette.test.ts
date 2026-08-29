import { describe, expect, it, vi } from "vitest";
import {
  formatCommandShortcut,
  fuzzyScore,
  searchCommands,
  type CommandItem,
} from "./commandPalette";

const command = (id: string, label: string, keywords: string[] = []): CommandItem => ({
  id,
  label,
  keywords,
  category: "tools",
  run: vi.fn(),
});

describe("command palette kernel", () => {
  it("ranks direct, keyword, and fuzzy subsequence matches deterministically", () => {
    const commands = [
      command("wire", "Wire tool", ["connect", "net"]),
      command("view", "Frame selection"),
      command("run", "Run simulation"),
    ];
    expect(searchCommands(commands, "wire").map(({ id }) => id)).toEqual(["wire"]);
    expect(searchCommands(commands, "connect").map(({ id }) => id)).toEqual(["wire"]);
    expect(searchCommands(commands, "frsel").map(({ id }) => id)).toEqual(["view"]);
    expect(fuzzyScore("zzz", "Wire tool")).toBeNull();
  });

  it("formats platform-correct primary shortcuts", () => {
    expect(formatCommandShortcut(["primary", "K"], true)).toBe("⌘K");
    expect(formatCommandShortcut(["primary", "K"], false)).toBe("Ctrl+K");
  });
});
