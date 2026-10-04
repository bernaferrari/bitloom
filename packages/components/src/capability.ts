import { P0_CATALOG } from "./catalog";
import { isPackedArithmeticType } from "./packedArithmeticCatalog";

export type ComponentSimulationCapability =
  | "scalar-v1"
  | "packed-v2"
  | "structural-only"
  | "unsupported";

const STRUCTURAL_ONLY = new Set(["C-NOTE", "C-CONTRACT"]);
const PACKED =
  /^(?:C-BUS(?:1|4|8)-(?:INPUT|OUTPUT|NOT|AND|OR|XOR)|C-BUS8-(?:SPLIT4|CONCAT4|MUX|ADD|SUB|EQ|LT|REGISTER|COUNTER|RAM16))$/;
const SCALAR = new Set([
  "C-INPUT",
  "C-OUTPUT",
  "C-NOT",
  "C-AND",
  "C-NAND",
  "C-NOR",
  "C-OR",
  "C-XOR",
  "C-XNOR",
  "C-MUX2",
  "C-LED",
  "C-VIA",
  "C-PROBE",
  "C-HEXDIG",
  "C-SEVEN_SEG",
  "C-BITBAR",
  "C-SCOPE",
  "C-ASSERT",
  "C-LABEL",
  "C-CLOCK",
  "C-REGISTER",
  "C-CODE",
  "C-SPEAKER",
  "C-PIXEL",
  "C-BUF",
  "C-TRI",
  "C-PULL",
  "C-DEMUX12",
  "C-DECODER24",
  "C-HALFADD",
  "C-ADDER",
  "C-DFF",
  "C-TFF",
  "C-JKFF",
  "C-LATCH",
  "C-SR",
  "C-COUNTER",
  "C-SHIFTREG4",
  "C-ROM4",
  "C-RAM8",
  "C-DEMUX",
  "C-COMPARATOR",
  "C-ODDPARITY",
]);

export function componentSimulationCapability(typeId: string): ComponentSimulationCapability {
  if (PACKED.test(typeId) || isPackedArithmeticType(typeId)) return "packed-v2";
  if (SCALAR.has(typeId)) return "scalar-v1";
  if (STRUCTURAL_ONLY.has(typeId)) return "structural-only";
  return "unsupported";
}

export function productionSimulationCapabilityMatrix(): Readonly<
  Record<string, ComponentSimulationCapability>
> {
  return Object.fromEntries(
    P0_CATALOG.map((component) => [
      component.typeId,
      componentSimulationCapability(component.typeId),
    ]),
  );
}
