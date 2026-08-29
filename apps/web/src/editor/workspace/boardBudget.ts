export type BudgetComponent = Readonly<{ typeId: string; x: number; y: number }>;
export type BudgetWire = Readonly<{ points: readonly number[] }>;

export type BoardBudget = Readonly<{
  parts: number;
  wires: number;
  gates: number;
  area: number;
  delay: number;
}>;

const AREA: Readonly<Record<string, number>> = {
  "C-NOT": 1,
  "C-NAND": 2,
  "C-NOR": 2,
  "C-AND": 3,
  "C-OR": 3,
  "C-XOR": 4,
  "C-XNOR": 4,
  "C-REGISTER": 6,
};

const DELAY: Readonly<Record<string, number>> = {
  "C-NOT": 1,
  "C-NAND": 1,
  "C-NOR": 1,
  "C-AND": 2,
  "C-OR": 2,
  "C-XOR": 3,
  "C-XNOR": 3,
  "C-REGISTER": 2,
};

const CELL_SIZE = 64;

export function calculateBoardBudget(
  components: readonly BudgetComponent[],
  wires: readonly BudgetWire[],
  isGate: (typeId: string) => boolean,
): BoardBudget {
  const gates = components
    .filter((component) => isGate(component.typeId))
    .map((component, sourceIndex) => ({ ...component, sourceIndex }))
    .sort((left, right) => left.x - right.x || left.sourceIndex - right.sourceIndex);
  const spatial = new Map<string, number[]>();
  const key = (x: number, y: number) => `${x}:${y}`;

  for (let index = 0; index < gates.length; index += 1) {
    const gate = gates[index]!;
    const minCellX = Math.floor((gate.x - 4) / CELL_SIZE);
    const maxCellX = Math.floor((gate.x + 48) / CELL_SIZE);
    const minCellY = Math.floor((gate.y - 4) / CELL_SIZE);
    const maxCellY = Math.floor((gate.y + 40) / CELL_SIZE);
    for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
      for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
        const bucketKey = key(cellX, cellY);
        const bucket = spatial.get(bucketKey) ?? [];
        bucket.push(index);
        spatial.set(bucketKey, bucket);
      }
    }
  }

  const predecessors = Array.from({ length: gates.length }, () => new Set<number>());
  for (const wire of wires) {
    const hits = new Set<number>();
    for (let pointIndex = 0; pointIndex + 1 < wire.points.length; pointIndex += 2) {
      const x = Number(wire.points[pointIndex]) || 0;
      const y = Number(wire.points[pointIndex + 1]) || 0;
      for (const gateIndex of spatial.get(
        key(Math.floor(x / CELL_SIZE), Math.floor(y / CELL_SIZE)),
      ) ?? []) {
        const gate = gates[gateIndex]!;
        if (x >= gate.x - 4 && x <= gate.x + 48 && y >= gate.y - 4 && y <= gate.y + 40) {
          hits.add(gateIndex);
        }
      }
    }
    const connected = [...hits].sort((left, right) => left - right);
    for (let target = 1; target < connected.length; target += 1) {
      for (let source = 0; source < target; source += 1) {
        predecessors[connected[target]!]!.add(connected[source]!);
      }
    }
  }

  const best = gates.map((gate) => DELAY[gate.typeId] ?? 1);
  for (let index = 0; index < gates.length; index += 1) {
    for (const predecessor of predecessors[index]!) {
      best[index] = Math.max(best[index]!, best[predecessor]! + (DELAY[gates[index]!.typeId] ?? 1));
    }
  }

  return {
    parts: components.length,
    wires: wires.length,
    gates: gates.length,
    area: gates.reduce((sum, gate) => sum + (AREA[gate.typeId] ?? 2), 0),
    delay: best.length > 0 ? Math.max(...best) : 0,
  };
}
