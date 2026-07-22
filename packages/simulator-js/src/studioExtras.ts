import type { Logic } from "./logic";

export type CircuitPart = {
  id: string;
  typeId: string;
  label?: string;
  x?: number;
  y?: number;
  pins?: Record<string, string>;
};

export type CircuitLibEntry = {
  id: string;
  name: string;
  inputs: string[];
  outputs: string[];
  parts?: CircuitPart[];
};
