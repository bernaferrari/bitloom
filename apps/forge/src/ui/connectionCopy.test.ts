import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n";
import type { Project } from "../model/types";
import { assessConnection, resolveConnectionPort } from "../model/connection";
import {
  connectionMessage,
  connectionPinLabel,
  connectionPortLabel,
  connectionSummary,
  connectionText,
} from "./connectionCopy";

const project: Project = {
  id: "preview",
  name: "Connections",
  updatedAt: 1,
  main: "main",
  circuits: {
    main: {
      id: "main",
      name: "Main",
      notes: [],
      parts: [
        { id: "a", kind: "number", label: "A", x: 0, y: 0, rot: 0, props: { bits: 1 } },
        { id: "b", kind: "number", label: "B", x: 0, y: 10, rot: 0, props: { bits: 1 } },
        {
          id: "gate",
          kind: "and",
          label: "Logic",
          x: 10,
          y: 0,
          rot: 0,
          props: { bits: 1, inputs: 2 },
        },
        { id: "wide", kind: "buf", label: "Wide", x: 20, y: 0, rot: 0, props: { bits: 8 } },
      ],
      wires: [{ id: "old", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } }],
    },
  },
};
const circuit = project.circuits.main!;
describe("connection guidance describes real ports without raw IDs", () => {
  it.each(LOCALES)(
    "keeps gate inputs distinct and width recovery factual in $name",
    ({ id: locale }) => {
      const first = connectionPortLabel(
        locale,
        resolveConnectionPort(project, circuit, { part: "gate", pin: "i0" })!,
      );
      const second = connectionPortLabel(
        locale,
        resolveConnectionPort(project, circuit, { part: "gate", pin: "i1" })!,
      );
      expect(first).toBe("Logic · A");
      expect(second).toBe("Logic · B");
      expect(
        connectionPinLabel(
          locale,
          resolveConnectionPort(project, circuit, { part: "gate", pin: "i0" })!,
        ),
      ).toBe("A");
      expect(
        connectionPinLabel(
          locale,
          resolveConnectionPort(project, circuit, { part: "gate", pin: "i1" })!,
        ),
      ).toBe("B");
      const custom = resolveConnectionPort(project, circuit, { part: "gate", pin: "i0" })!;
      expect(
        connectionPinLabel(locale, {
          ...custom,
          pin: { ...custom.pin, clock: true, label: "CLK" },
          pinName: "CLK",
        }),
      ).toBe("CLK");
      const mismatch = assessConnection(
        project,
        circuit,
        { part: "a", pin: "o" },
        { part: "wide", pin: "i0" },
      );
      expect(connectionSummary(locale, mismatch)).toContain("A · ");
      expect(connectionSummary(locale, mismatch)).toContain("Wide · A");
      const message = connectionMessage(locale, mismatch);
      expect(message).toContain("1");
      expect(message).toContain("8");
      expect(message).not.toContain("{from}");
      expect(message).not.toContain("{to}");
      expect(connectionText(locale, "release")).toBeTruthy();
    },
  );
  it("names the previous driver, explains Undo, and never describes a replacement as free input", () => {
    const assessment = assessConnection(
      project,
      circuit,
      { part: "b", pin: "o" },
      { part: "gate", pin: "i0" },
    );
    const drivers = assessment.replaces.map((wire) =>
      resolveConnectionPort(project, circuit, wire.from)!,
    );
    expect(connectionMessage("en", assessment, drivers)).toBe(
      "Replaces A · Output. Undo restores the previous connection.",
    );
    expect(connectionSummary("en", assessment)).toBe("B · Output (1 bit) → Logic · A (1 bit)");
  });
  it("explains direction and exact-pin mistakes while retaining the actual endpoint names", () => {
    const outputs = assessConnection(
      project,
      circuit,
      { part: "a", pin: "o" },
      { part: "b", pin: "o" },
    );
    expect(connectionMessage("en", outputs)).toBe("Both ports are outputs. Choose an input port.");
    expect(connectionSummary("en", outputs)).toContain("B · Output");
    const same = assessConnection(
      project,
      circuit,
      { part: "a", pin: "o" },
      { part: "a", pin: "o" },
    );
    expect(connectionMessage("en", same)).toContain("cannot connect to itself");
  });
});
