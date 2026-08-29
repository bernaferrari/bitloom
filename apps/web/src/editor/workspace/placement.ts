import { getComponentDef } from "@signal-foundry/components";
import { defaultCodeBlockSource } from "@signal-foundry/simulator-js";
import { nextPortLabel } from "../document/componentGeometry";

export type PlacementComponent = Readonly<{ typeId: string }>;
export type PlacementModule = Readonly<{ ref: string; name: string }>;
export type PlacementOptions = Readonly<{
  label?: string;
  refCircuitId?: string;
  code?: string;
  layerId: string;
}>;

export type PlacementPlan = Readonly<{
  typeId: string;
  options: PlacementOptions;
  definitionName: string;
  error?: "create-circuit-first";
}>;

export type PlacementPlanInput = Readonly<{
  typeId: string;
  components: readonly PlacementComponent[];
  layerId: string;
  noteLabel: string;
  armedModule?: PlacementModule | null;
  otherCircuit?: Readonly<{ id: string; name: string }> | null;
}>;

/** Derive pointer-placement fields without coupling the canvas handler to catalog quirks. */
export function createPlacementPlan(input: PlacementPlanInput): PlacementPlan {
  const { typeId, components } = input;
  const label =
    typeId === "C-INPUT"
      ? nextPortLabel("C-INPUT", components)
      : typeId === "C-OUTPUT"
        ? nextPortLabel("C-OUTPUT", components)
        : typeId === "C-TUNNEL"
          ? "net"
          : typeId === "C-ROM4"
            ? "1010"
            : typeId === "C-BIT_CONST"
              ? "1"
              : typeId === "C-BUS_CONST"
                ? "1010"
                : typeId === "C-PULL"
                  ? "up"
                  : typeId === "C-NOTE"
                    ? input.noteLabel
                    : typeId === "C-BUS4"
                      ? "A"
                      : typeId === "C-DIP8"
                        ? "FF"
                        : undefined;
  const options: { label?: string; refCircuitId?: string; code?: string; layerId: string } = {
    layerId: input.layerId,
    ...(label ? { label } : {}),
  };
  if (typeId === "C-CODE") {
    options.label = options.label || "block";
    options.code = defaultCodeBlockSource();
  }
  if (typeId === "C-SUBCIRCUIT") {
    const armed = input.armedModule;
    const other = input.otherCircuit;
    if (!armed && !other) {
      return {
        typeId,
        options,
        definitionName: getComponentDef(typeId)?.name ?? typeId,
        error: "create-circuit-first",
      };
    }
    options.refCircuitId = armed?.ref ?? other!.id;
    options.label = options.label || armed?.name || other!.name;
  }
  return {
    typeId,
    options,
    definitionName: getComponentDef(typeId)?.name ?? typeId,
  };
}
