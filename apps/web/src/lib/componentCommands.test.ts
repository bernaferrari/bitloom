import { describe, expect, it, vi } from "vitest";
import { componentCommands } from "./componentCommands";

describe("editor component commands", () => {
  it("keeps the first circuit parts easy to find and supports the new arithmetic parts", () => {
    const insert = vi.fn();
    const commands = componentCommands("en", insert);
    expect(commands.slice(0, 3).map((command) => command.label)).toEqual([
      "Insert Input",
      "Insert NOT",
      "Insert Output",
    ]);
    const multiply = commands.find((command) => command.id === "insert-c-bus8-mul")!;
    expect(multiply.label).toBe("Insert Multiply [7:0]");
    expect(multiply.focusPolicy).toBe("managed");
    multiply.run();
    expect(insert).toHaveBeenCalledWith("C-BUS8-MUL");
    expect(new Set(commands.map((command) => command.id)).size).toBe(commands.length);
  });

  it("uses the localized names in component commands", () => {
    const commands = componentCommands("pt-BR", vi.fn());
    expect(commands.find((command) => command.id === "insert-c-bus8-div")?.label).toBe(
      "Inserir Divisor [7:0]",
    );
  });
});
