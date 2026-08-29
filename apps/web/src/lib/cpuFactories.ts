export type FactoryBlock = {
  typeId: string;
  x: number;
  y: number;
  label: string;
  /** Optional code for C-CODE blocks */
  code?: string;
  layerId?: string;
};
export type FactoryWire = { points: { x: number; y: number }[]; label?: string; layerId?: string };

export type CpuFactory = {
  id: string;
  title: string;
  blurb: string;
  requiresResearch: string;
  blocks: FactoryBlock[];
  wires: FactoryWire[];
  /** Simple CPI model when this factory is the active core story */
  cpiModel?: { baseCpi: number; hazardPenalty: number; label: string };
};

/** RV32I single-cycle teaching sheet — only catalog-backed parts. */
export const RV32I_SINGLE: CpuFactory = {
  id: "rv32i-single",
  title: "RV32I single-cycle",
  blurb: "PC · instruction · regfile story · ALU bit · writeback — one flat sheet you can open.",
  requiresResearch: "riscv-base",
  cpiModel: { baseCpi: 1, hazardPenalty: 0, label: "single-cycle CPI≈1" },
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "RV32I single-cycle (nest ALU inside)" },
    { typeId: "C-CLOCK", x: 100, y: 120, label: "CLK" },
    { typeId: "C-REGISTER", x: 200, y: 120, label: "PC" },
    {
      typeId: "C-CODE",
      x: 340,
      y: 100,
      label: "IMem/Decode",
      code: "def imem(pc) -> (inst):\n  inst = pc\n",
    },
    {
      typeId: "C-CODE",
      x: 520,
      y: 100,
      label: "RegFile",
      code: "def rf(rs1, rs2) -> (a, b):\n  a = rs1\n  b = rs2\n",
    },
    // Nestable 1-bit ALU as real gates (openable)
    { typeId: "C-INPUT", x: 700, y: 80, label: "A" },
    { typeId: "C-INPUT", x: 700, y: 160, label: "B" },
    { typeId: "C-XOR", x: 860, y: 80, label: "Sum" },
    { typeId: "C-AND", x: 860, y: 160, label: "Carry" },
    { typeId: "C-OUTPUT", x: 1020, y: 80, label: "Sum" },
    { typeId: "C-OUTPUT", x: 1020, y: 160, label: "Carry" },
    { typeId: "C-REGISTER", x: 1020, y: 260, label: "WB" },
    { typeId: "C-PROBE", x: 900, y: 40, label: "ALU" },
    { typeId: "C-NOTE", x: 200, y: 280, label: "Efficiency: CPI≈1 · open XOR/AND = Block rung" },
  ],
  wires: [
    {
      points: [
        { x: 140, y: 140 },
        { x: 200, y: 140 },
      ],
      label: "clk",
    },
    {
      points: [
        { x: 260, y: 140 },
        { x: 340, y: 140 },
      ],
      label: "pc",
    },
    {
      points: [
        { x: 480, y: 140 },
        { x: 520, y: 140 },
      ],
      label: "inst",
    },
    {
      points: [
        { x: 728, y: 94 },
        { x: 860, y: 92 },
      ],
      label: "A",
    },
    {
      points: [
        { x: 728, y: 174 },
        { x: 860, y: 172 },
      ],
      label: "B",
    },
    {
      points: [
        { x: 728, y: 94 },
        { x: 860, y: 172 },
      ],
      label: "A",
    },
    {
      points: [
        { x: 728, y: 174 },
        { x: 860, y: 92 },
      ],
      label: "B",
    },
    {
      points: [
        { x: 908, y: 100 },
        { x: 1020, y: 94 },
      ],
      label: "Sum",
    },
    {
      points: [
        { x: 908, y: 180 },
        { x: 1020, y: 174 },
      ],
      label: "Carry",
    },
  ],
};

export const RV32I_PIPE5: CpuFactory = {
  id: "rv32i-pipe5",
  title: "RV32I 5-stage pipe",
  blurb: "IF–ID–EX–MEM–WB stations. Hazards cost CPI.",
  requiresResearch: "riscv-pipe",
  cpiModel: { baseCpi: 1.0, hazardPenalty: 0.4, label: "pipe CPI≈1.0–1.4 w/ hazards" },
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "RV32I pipeline — hazard tax is the game" },
    { typeId: "C-CLOCK", x: 100, y: 300, label: "CLK" },
    { typeId: "C-REGISTER", x: 140, y: 140, label: "IF" },
    { typeId: "C-REGISTER", x: 320, y: 140, label: "ID" },
    { typeId: "C-REGISTER", x: 500, y: 140, label: "EX" },
    { typeId: "C-REGISTER", x: 680, y: 140, label: "MEM" },
    { typeId: "C-REGISTER", x: 860, y: 140, label: "WB" },
    { typeId: "C-XOR", x: 500, y: 240, label: "ALU" },
    { typeId: "C-PROBE", x: 560, y: 220, label: "hazard?" },
    { typeId: "C-NOTE", x: 140, y: 320, label: "Forwarding lab later · CPI rises on stall" },
  ],
  wires: [
    {
      points: [
        { x: 200, y: 160 },
        { x: 320, y: 160 },
      ],
    },
    {
      points: [
        { x: 380, y: 160 },
        { x: 500, y: 160 },
      ],
    },
    {
      points: [
        { x: 560, y: 160 },
        { x: 680, y: 160 },
      ],
    },
    {
      points: [
        { x: 740, y: 160 },
        { x: 860, y: 160 },
      ],
    },
  ],
};

export const CPU_FACTORIES: CpuFactory[] = [RV32I_SINGLE, RV32I_PIPE5];
export function factoryById(id: string) {
  return CPU_FACTORIES.find((f) => f.id === id);
}
