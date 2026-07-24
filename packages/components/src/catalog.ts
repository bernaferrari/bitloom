import type { ComponentDef } from "./types";

const gate = (
  typeId: string,
  name: string,
  description: string,
): ComponentDef => ({
  typeId,
  name,
  family: "gates",
  width: 48,
  height: 40,
  description,
  pins: [
    { id: "a", name: "A", direction: "in", offset: { x: 0, y: 12 } },
    { id: "b", name: "B", direction: "in", offset: { x: 0, y: 28 } },
    { id: "y", name: "Y", direction: "out", offset: { x: 48, y: 20 } },
  ],
});

export const P0_CATALOG: readonly ComponentDef[] = [
  {
    typeId: "C-INPUT",
    name: "Input",
    family: "io",
    width: 28,
    height: 28,
    description: "Interactive input pin",
    pins: [{ id: "y", name: "Y", direction: "out", offset: { x: 28, y: 14 } }],
  },
  {
    typeId: "C-OUTPUT",
    name: "Output",
    family: "io",
    width: 28,
    height: 28,
    description: "Output probe",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 14 } }],
  },
  {
    typeId: "C-NOT",
    name: "NOT",
    family: "gates",
    width: 40,
    height: 28,
    description: "Inverter",
    pins: [
      { id: "a", name: "A", direction: "in", offset: { x: 0, y: 14 } },
      { id: "y", name: "Y", direction: "out", offset: { x: 40, y: 14 } },
    ],
  },
  gate("C-AND", "AND", "AND gate"),
  gate("C-NAND", "NAND", "NAND gate"),
  gate("C-NOR", "NOR", "NOR gate"),
  gate("C-OR", "OR", "OR gate"),
  {
    typeId: "C-XOR",
    name: "XOR",
    family: "gates",
    width: 48,
    height: 40,
    description: "XOR gate",
    pins: [
      { id: "a", name: "A", direction: "in", offset: { x: 0, y: 12 } },
      { id: "b", name: "B", direction: "in", offset: { x: 0, y: 28 } },
      { id: "y", name: "Y", direction: "out", offset: { x: 48, y: 20 } },
    ],
  },
  {
    typeId: "C-XNOR",
    name: "XNOR",
    family: "gates",
    width: 48,
    height: 40,
    description: "XNOR equality gate (EQ, A==B, not-XOR)",
    pins: [
      { id: "a", name: "A", direction: "in", offset: { x: 0, y: 12 } },
      { id: "b", name: "B", direction: "in", offset: { x: 0, y: 28 } },
      { id: "y", name: "Y", direction: "out", offset: { x: 48, y: 20 } },
    ],
  },
  {
    typeId: "C-MUX2",
    name: "2:1 Mux",
    family: "gates",
    width: 52,
    height: 44,
    description: "Y = S ? B : A",
    pins: [
      { id: "a", name: "A", direction: "in", offset: { x: 0, y: 10 } },
      { id: "b", name: "B", direction: "in", offset: { x: 0, y: 22 } },
      { id: "s", name: "S", direction: "in", offset: { x: 0, y: 34 } },
      { id: "y", name: "Y", direction: "out", offset: { x: 52, y: 22 } },
    ],
  },
  {
    typeId: "C-LED",
    name: "LED",
    family: "debug",
    width: 28,
    height: 28,
    description: "Glow lamp — loadless instrument",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 14 } }],
  },
  {
    typeId: "C-VIA",
    name: "Via",
    family: "debug",
    width: 24,
    height: 24,
    description: "Through-hole via — couples nets across floors",
    pins: [{ id: "a", name: "A", direction: "inout", offset: { x: 12, y: 12 } }],
  },
  {
    typeId: "C-PROBE",
    name: "Probe",
    family: "debug",
    width: 36,
    height: 28,
    description: "Loadless net tap — shows live value (instrument)",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 14 } }],
  },
  {
    typeId: "C-HEXDIG",
    name: "Hex digit",
    family: "debug",
    width: 40,
    height: 44,
    description: "4-bit hex display D3..D0 (instrument)",
    pins: [
      { id: "d3", name: "D3", direction: "in", offset: { x: 0, y: 8 } },
      { id: "d2", name: "D2", direction: "in", offset: { x: 0, y: 18 } },
      { id: "d1", name: "D1", direction: "in", offset: { x: 0, y: 28 } },
      { id: "d0", name: "D0", direction: "in", offset: { x: 0, y: 38 } },
    ],
  },
  {
    typeId: "C-SEVEN_SEG",
    name: "7-segment",
    family: "debug",
    width: 44,
    height: 56,
    description: "Seven-segment a–g display (instrument)",
    pins: [
      { id: "a", name: "a", direction: "in", offset: { x: 0, y: 6 } },
      { id: "b", name: "b", direction: "in", offset: { x: 0, y: 14 } },
      { id: "c", name: "c", direction: "in", offset: { x: 0, y: 22 } },
      { id: "d", name: "d", direction: "in", offset: { x: 0, y: 30 } },
      { id: "e", name: "e", direction: "in", offset: { x: 0, y: 38 } },
      { id: "f", name: "f", direction: "in", offset: { x: 0, y: 46 } },
      { id: "g", name: "g", direction: "in", offset: { x: 0, y: 54 } },
    ],
  },
  {
    typeId: "C-BITBAR",
    name: "Bit bar",
    family: "debug",
    width: 72,
    height: 28,
    description: "4-bit strip of dots (instrument)",
    pins: [
      { id: "b3", name: "B3", direction: "in", offset: { x: 0, y: 7 } },
      { id: "b2", name: "B2", direction: "in", offset: { x: 0, y: 13 } },
      { id: "b1", name: "B1", direction: "in", offset: { x: 0, y: 19 } },
      { id: "b0", name: "B0", direction: "in", offset: { x: 0, y: 25 } },
    ],
  },
  {
    typeId: "C-SCOPE",
    name: "Scope",
    family: "debug",
    width: 80,
    height: 40,
    description: "Tiny sparkline of a net (instrument)",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 20 } }],
  },
  {
    typeId: "C-ASSERT",
    name: "Assert (expect 1)",
    family: "debug",
    width: 48,
    height: 32,
    description: "Verification lamp on Living Device — green when A==1 (expect high); red = FAIL ≠1",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 16 } }],
  },
  {
    typeId: "C-LABEL",
    name: "Label plate",
    family: "debug",
    width: 72,
    height: 32,
    description: "Floating name + live value (instrument)",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 16 } }],
  },

  {
    typeId: "C-CLOCK",
    name: "Clock",
    family: "io",
    width: 36,
    height: 36,
    description: "Periodic clock source",
    pins: [{ id: "y", name: "Y", direction: "out", offset: { x: 36, y: 18 } }],
  },
  {
    typeId: "C-REGISTER",
    name: "Register",
    family: "io",
    width: 56,
    height: 40,
    description: "Edge-triggered bit register",
    pins: [
      { id: "d", name: "D", direction: "in", offset: { x: 0, y: 12 } },
      { id: "clk", name: "CLK", direction: "in", offset: { x: 0, y: 28 } },
      { id: "q", name: "Q", direction: "out", offset: { x: 56, y: 20 } },
    ],
  },
  {
    typeId: "C-NOTE",
    name: "Note",
    family: "debug",
    width: 120,
    height: 36,
    description: "Teaching annotation — not simulated",
    pins: [],
  },
  {
    typeId: "C-CODE",
    name: "Code block",
    family: "hdl",
    width: 140,
    height: 72,
    description: "Editable function block — ports follow the code",
    pins: [
      { id: "a", name: "a", direction: "in", offset: { x: 0, y: 24 } },
      { id: "b", name: "b", direction: "in", offset: { x: 0, y: 48 } },
      { id: "y", name: "y", direction: "out", offset: { x: 140, y: 36 } },
    ],
  },
  {
    typeId: "C-SPEAKER",
    name: "Speaker",
    family: "io",
    width: 36,
    height: 36,
    description: "Pulse Studio speaker — tones on rising edges (instrument)",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 18 } }],
  },
  {
    typeId: "C-PIXEL",
    name: "Pixel",
    family: "io",
    width: 32,
    height: 32,
    description: "Single luminous pixel for Pulse Studio displays",
    pins: [{ id: "a", name: "A", direction: "in", offset: { x: 0, y: 16 } }],
  },

  {
    typeId: "C-CONTRACT",
    name: "Contract frame",
    family: "debug",
    width: 640,
    height: 400,
    description: "Bounded commission region — mission checks scope to parts inside",
    pins: [],
  },

] as const;

const byId = new Map(P0_CATALOG.map((c) => [c.typeId, c]));

export function getComponentDef(typeId: string): ComponentDef | undefined {
  return byId.get(typeId);
}

export function listPalette(): readonly ComponentDef[] {
  return P0_CATALOG;
}

/** Debug instruments never count toward construction budget. */
export const INSTRUMENT_TYPE_IDS = new Set([
  "C-LED",
  "C-PROBE",
  "C-HEXDIG",
  "C-SEVEN_SEG",
  "C-BITBAR",
  "C-SCOPE",
  "C-ASSERT",
  "C-LABEL",
  "C-SPEAKER",
  "C-PIXEL",
  "C-CONTRACT",
]);

export function isInstrumentType(typeId: string): boolean {
  return INSTRUMENT_TYPE_IDS.has(typeId) || typeId.startsWith("C-DBG_");
}
