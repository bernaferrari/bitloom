/** Grid unit in schematic pixels. All part geometry is expressed in grid units. */
export const G = 10;

export type Rot = 0 | 1 | 2 | 3;
export type Side = "l" | "r" | "t" | "b";

export interface Vec {
  x: number;
  y: number;
}

export interface PinRef {
  part: string;
  pin: string;
}

export interface Part {
  id: string;
  kind: string;
  /** Top-left corner in grid units (before rotation the body occupies w × h). */
  x: number;
  y: number;
  rot: Rot;
  label?: string;
  props: Record<string, number | string | boolean>;
  /** Locked parts belong to a level and cannot be moved or deleted. */
  locked?: boolean;
}

/** A wire always flows from an output pin (driver) to an input pin (reader). */
export interface Wire {
  id: string;
  from: PinRef;
  to: PinRef;
  /**
   * Manual route (FigJam-style): the corners of the wire between its two pins, in grid units.
   * Absent = auto-routed. The first and last corners slide with their pins; if the pins move so the
   * route would double back into a part, the wire falls back to auto-routing (the waypoints are kept,
   * so moving the part back restores them). Double-click a wire to clear it.
   */
  via?: Vec[];
  /** Tag colour (src/model/wireTags.ts): a coloured sleeve near both ends. Never a signal colour. */
  tag?: import("./wireTags").WireTag;
  /** A name printed on the wire like a cable marker ("carry", "addr[3:0]"); the net's name in Verilog. */
  label?: string;
}

export interface Note {
  compact?: boolean;
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

export interface Circuit {
  id: string;
  name: string;
  parts: Part[];
  wires: Wire[];
  notes: Note[];
  /** Chip definitions carry an accent colour shown on their body. */
  color?: string;
  /** Set when this circuit can be placed inside other circuits. */
  isChip?: boolean;
  /** Short mnemonic printed on the chip body. */
  glyph?: string;
  /** Larger package with an illustrated face and live output. */
  face?: "code"|"bank"|"math"|"memory";
  /** Appearance-only boundary order. IDs retain their logical identity in every placed instance. */
  design?: import("./portLayout").PackageDesign;
  pinOrder?: { inputs: string[]; outputs: string[] };
  /** Purposeful overview artwork; independent of editable names and logic behavior. */
  machineRole?: "scan" | "color";
  /** A chip's history: each time its inside changes, every instance upgrades and a version is recorded. */
  versions?: ChipVersion[];
}

export interface ChipVersion {
  v: number;
  at: number;
  gates: number;
  /** Slowest path through the chip, in picoseconds. */
  ps: number;
  /** Silicon area, in µm². */
  um2: number;
}

export interface Project {
  computerPath?: import("../campaign/path").Journal;
  id: string;
  name: string;
  main: string;
  circuits: Record<string, Circuit>;
  /** Present when the project is a campaign level attempt. */
  levelId?: string;
  /** The persistent research workshop: its palette is limited to researched parts. */
  workshop?: boolean;
  /** A separate exploration copy. It must never advance campaign or workshop progress. */
  sandbox?: boolean;
  /** Optional, resumable guidance attached to a real editable graphics machine. */
  pictureActivity?: {
    version: 1;
    compute: string;
    shader: string;
    display: string;
    stage: "predict" | "edit" | "observe" | "create" | "finished";
    prediction?: "fewer" | "same" | "more";
    baseline?: string;
    origin?: string;
  };
  updatedAt: number;
  /** An explicit prototype realization; electrical edits require mapping review before export. */
  nandRealization?: import("./nandPackage").NandRealization;
}

export type ViewMode = "2d" | "iso" | "3d" | "pcb";
