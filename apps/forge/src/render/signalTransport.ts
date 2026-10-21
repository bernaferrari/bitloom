/** Distance phase for illustrative signal carriers. All arguments use the route's own units.
 * An adjoining route starts at offset + length, so a carrier crosses their shared endpoint
 * without restarting. This is presentation time, independently of simulator propagation.
 */
export function conveyorPhase(now: number, speed: number, gap: number, offset = 0): number {
  if (!(gap > 0) || !(speed > 0) || !Number.isFinite(now + speed + gap + offset)) return 0;
  const phase = (now * speed / 1000 - offset) % gap;
  return phase < 0 ? phase + gap : phase;
}
