import type { Logic } from "./logic";

export type CircuitPart = {
  id: string;
  typeId: string;
  label?: string | undefined;
  x?: number;
  y?: number;
  pins?: Record<string, string>;
  variant?: string | undefined;
  refCircuitId?: string | undefined;
  code?: string | undefined;
};

export type CircuitLibEntry = {
  id: string;
  name: string;
  inputs: string[];
  outputs: string[];
  parts?: CircuitPart[];
};
