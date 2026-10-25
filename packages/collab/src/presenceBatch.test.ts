import { afterEach, expect, it, vi } from "vitest";
import { batchPresence } from "./presenceBatch";
afterEach(() => vi.useRealTimers());
it("keeps a minute of 60Hz presence below the server message budget and publishes the latest state", () => {
  vi.useFakeTimers(); let cursor = 0; const seen: number[] = [];
  const batch = batchPresence(() => seen.push(cursor));
  for (let i = 0; i < 3600; i++) { cursor = i; batch.schedule(); vi.advanceTimersByTime(1000 / 60); }
  batch.flush();
  expect(seen.length).toBeLessThanOrEqual(601);
  expect(seen.length).toBeGreaterThan(400);
  expect(seen.length + Math.ceil(60_000 / 150)).toBeLessThan(1200);
  expect(seen.at(-1)).toBe(3599);
});
it("cancels pending presence when a room is destroyed", () => {
  vi.useFakeTimers(); const publish = vi.fn(), batch = batchPresence(publish);
  batch.schedule(); batch.cancel(); vi.advanceTimersByTime(200); expect(publish).not.toHaveBeenCalled();
});
