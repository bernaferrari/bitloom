import type { ComponentDef } from "./types";

const operations = [
  ["MUL", "Multiply", "Unsigned A × B; the low eight product bits wrap at 256", false],
  ["DIV", "Divide", "Unsigned A ÷ B rounded down; division by zero gives an unknown result", false],
  ["NEG", "Negate", "Two's complement −A; the eight-bit result wraps at 256", true],
  [
    "SHL",
    "Shift left",
    "Shift A left by B bits with zero fill; counts of eight or more give zero",
    false,
  ],
  [
    "SHR",
    "Shift right",
    "Shift A right by B bits with zero fill; counts of eight or more give zero",
    false,
  ],
  [
    "SAR",
    "Signed shift right",
    "Shift A right by B bits, copying the sign bit into empty positions",
    false,
  ],
  [
    "POPCOUNT",
    "Count ones",
    "Count the set bits in A; the eight-bit result ranges from zero to eight",
    true,
  ],
] as const;

export const PACKED_ARITHMETIC_CATALOG: readonly ComponentDef[] = operations.map(
  ([op, name, description, unary]) => ({
    typeId: `C-BUS8-${op}`,
    name: `${name} [7:0]`,
    description,
    family: "arith",
    width: 88,
    height: unary ? 32 : 44,
    pins: [
      {
        id: "a",
        name: "A[7:0]",
        direction: "in",
        bitWidth: 8,
        offset: { x: 0, y: unary ? 16 : 12 },
      },
      ...(unary
        ? []
        : [
            {
              id: "b",
              name: "B[7:0]",
              direction: "in" as const,
              bitWidth: 8,
              offset: { x: 0, y: 32 },
            },
          ]),
      {
        id: "y",
        name: "Y[7:0]",
        direction: "out",
        bitWidth: 8,
        offset: { x: 88, y: unary ? 16 : 22 },
      },
    ],
  }),
);

const arithmeticTypes = new Set(PACKED_ARITHMETIC_CATALOG.map((part) => part.typeId));

export function isPackedArithmeticType(typeId: string): boolean {
  return arithmeticTypes.has(typeId);
}
