// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assessConnection, resolveConnectionPort } from "../model/connection";
import type { Project } from "../model/types";
import { editor } from "../state/editor";
import { WirePreview, type WirePreviewState } from "./WirePreview";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const project: Project = { id: "reverse-preview", name: "Reverse wiring", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [
    { id: "source", kind: "switch", label: "Power", x: 0, y: 0, rot: 0, props: {} },
    { id: "sink", kind: "led", label: "Light", x: 12, y: 0, rot: 0, props: {} },
  ] } } };
const circuit = project.circuits.main!;
let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  editor.set({ locale: "en" });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); });
function render(state: WirePreviewState) { act(() => root.render(<WirePreview state={state} />)); }

describe("wire preview keeps drag origin distinct from electrical direction", () => {
  it("names the starting input before asking for its output source", () => {
    const from = resolveConnectionPort(project, circuit, { part: "sink", pin: "i" });
    render({ from, assessment: null, replacedDrivers: [] });
    expect(host.querySelector("strong")?.textContent).toBe("Find an output for this input");
    expect(host.textContent).toContain("Light · Input (1 bit)");
  });
  it("keeps the accepted connection output-to-input when dragged backwards", () => {
    const assessment = assessConnection(project, circuit, { part: "sink", pin: "i" }, { part: "source", pin: "o" });
    render({ from: assessment.a, assessment, replacedDrivers: [] });
    expect(host.querySelector("strong")?.textContent).toBe("Release to connect");
    expect(host.querySelector(".cs-wire-preview-ports")?.textContent).toBe("Power · Output (1 bit) → Light · Input (1 bit)");
    expect(host.querySelector("[data-wire-target]")?.getAttribute("data-wire-target")).toBe("source:o");
  });
  it("identifies a grabbed input wire end separately from its fixed output anchor", () => {
    const from = resolveConnectionPort(project, circuit, { part: "source", pin: "o" });
    const held = resolveConnectionPort(project, circuit, { part: "sink", pin: "i" });
    render({ from, assessment: null, replacedDrivers: [], reattach: { held } });
    expect(host.querySelector("strong")?.textContent).toBe("Move input end");
    expect(host.querySelector(".cs-wire-preview-ports")?.textContent).toBe("Light · Input (1 bit)");
    expect(host.textContent).toContain("Fixed: Power · Output (1 bit)");
    expect(host.textContent).toContain("Find an input for this output");
  });
  it("identifies a grabbed output wire end separately from its fixed input anchor", () => {
    const from = resolveConnectionPort(project, circuit, { part: "sink", pin: "i" });
    const held = resolveConnectionPort(project, circuit, { part: "source", pin: "o" });
    render({ from, assessment: null, replacedDrivers: [], reattach: { held } });
    expect(host.querySelector("strong")?.textContent).toBe("Move output end");
    expect(host.querySelector(".cs-wire-preview-ports")?.textContent).toBe("Power · Output (1 bit)");
    expect(host.textContent).toContain("Fixed: Light · Input (1 bit)");
    expect(host.textContent).toContain("Find an output for this input");
  });
});
