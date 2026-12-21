import { readDone } from "../course/progress";
import { TOPICS } from "../course/syllabus";
import { getProgress } from "../state/storage";
import { LEVELS } from "./levels";
import type { BuildRoute } from "./buildProjects";

const key = "logigood:lab:v1";
export const price = { sum: 1, speed: 2, cpu: 3 } as const;

// Derive income from proof of completion, including old saves. A lab that
// points to a campaign board is the same achievement as solving that board.
export function earnedCredits(progress = getProgress(), done = readDone()) {
  const earned = new Set(
    LEVELS.filter((level) => progress[level.id]).map((level) => level.id),
  );
  for (const topic of TOPICS)
    for (const section of topic.sections) {
      const id = topic.id + "/" + section.id;
      if (section.widget && done?.[id] === true)
        earned.add(section.lab?.level ?? id);
    }
  return earned.size;
}
export function labState(income = earnedCredits()) {
  const tools = new Set<BuildRoute>();
  let balance = income;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(saved))
      for (const id of saved) {
        if (typeof id !== "string" || !Object.hasOwn(price, id)) continue;
        const tool = id as BuildRoute;
        if (tools.has(tool) || balance < price[tool]) continue;
        tools.add(tool);
        balance -= price[tool];
      }
  } catch {
    /* No purchased tools yet. */
  }
  return { tools, balance };
}
export const labBalance = () => labState().balance;
export function installTool(id: BuildRoute) {
  const { tools, balance } = labState();
  if (tools.has(id) || balance < price[id]) return false;
  try {
    localStorage.setItem(key, JSON.stringify([...tools, id]));
    return true;
  } catch {
    return false;
  }
}

// Two nibbles plus a third adder to inject carry. Only the final display
// combines their outputs, so every bit passes through the selected design.
export function addByte(
  add: (a: number, b: number) => number,
  a: number,
  b: number,
) {
  const low = add(a & 15, b & 15);
  const high = add(a >> 4, b >> 4);
  const carry = low >> 4;
  const upper = add(high & 15, carry);
  return { carry, value: (low & 15) + (upper << 4) + ((high >> 4) << 8) };
}
