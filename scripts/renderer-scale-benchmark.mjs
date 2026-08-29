import { performance } from "node:perf_hooks";
import { SceneSpatialIndex, viewportWorldBounds } from "../packages/renderer/dist/spatialIndex.js";

const ITERATIONS = 500;
const QUERY_P95_BUDGET_MS = 5;

function percentile(samples, fraction) {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))];
}

function makeScene(count) {
  return {
    gridSize: 20,
    components: Array.from({ length: count }, (_, index) => ({
      id: `c${index}`,
      typeId: "C-BUF",
      x: (index % 100) * 120,
      y: Math.floor(index / 100) * 80,
      width: 48,
      height: 32,
      label: `BUF ${index}`,
    })),
    wires: [],
  };
}

const results = [];
for (const count of [1_000, 5_000, 10_000]) {
  const scene = makeScene(count);
  const buildStart = performance.now();
  const index = new SceneSpatialIndex(scene);
  const buildMs = performance.now() - buildStart;
  const documentHeight = Math.ceil(count / 100) * 80;
  const viewport = viewportWorldBounds(
    { x: 4_000, y: Math.max(0, documentHeight / 2 - 450), zoom: 1 },
    1_440,
    900,
  );
  for (let warm = 0; warm < 50; warm++) index.query(viewport);
  const samples = [];
  let visible = 0;
  for (let iteration = 0; iteration < ITERATIONS; iteration++) {
    const start = performance.now();
    visible = index.query(viewport).components.length;
    samples.push(performance.now() - start);
  }
  if (visible > 2_000)
    throw new Error(`${count}-object query returned ${visible} visible components`);
  const p95 = percentile(samples, 0.95);
  if (p95 > QUERY_P95_BUDGET_MS) {
    throw new Error(
      `${count}-object spatial query p95 ${p95.toFixed(3)}ms exceeded ${QUERY_P95_BUDGET_MS}ms`,
    );
  }
  results.push({
    objects: count,
    buildMs: Number(buildMs.toFixed(3)),
    medianQueryMs: Number(percentile(samples, 0.5).toFixed(3)),
    p95QueryMs: Number(p95.toFixed(3)),
    visible,
  });
}

console.table(results);
console.log(
  JSON.stringify(
    {
      runtime: process.version,
      platform: `${process.platform}/${process.arch}`,
      iterations: ITERATIONS,
      queryP95BudgetMs: QUERY_P95_BUDGET_MS,
      results,
    },
    null,
    2,
  ),
);
