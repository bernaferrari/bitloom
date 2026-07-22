import type { Point } from "@circuit-studio/core";

export type PinDirection = "in" | "out" | "inout";

export type PinDef = Readonly<{
  id: string;
  name: string;
  direction: PinDirection;
  /** Offset from component origin in world units. */
  offset: Point;
}>;

export type ComponentDef = Readonly<{
  typeId: string;
  name: string;
  family: "gates" | "wiring" | "io" | "memory" | "plexers" | "arith" | "ttl" | "hdl" | string;
  width: number;
  height: number;
  pins: readonly PinDef[];
  /** Short accessible description. */
  description: string;
}>;
