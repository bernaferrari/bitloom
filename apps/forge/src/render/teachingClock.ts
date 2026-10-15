/** A quarter-second is the most a stalled frame may skip through an explanation. */
export const TEACHING_FRAME_CAP_MS = 250;

/** Presentation time only. Engine propagation and factory production keep their own clocks. */
export class TeachingClock {
  private elapsed = 0;
  private lastFrame: number | null = null;

  get now() { return this.elapsed; }

  advance(frameTime: number) {
    if (this.lastFrame !== null)
      this.elapsed += Math.min(TEACHING_FRAME_CAP_MS, Math.max(0, frameTime - this.lastFrame));
    this.lastFrame = Math.max(this.lastFrame ?? frameTime, frameTime);
    return this.elapsed;
  }

  /** Start observing again without counting time when no explanatory frames were drawn. */
  rebase(frameTime: number) { this.lastFrame = frameTime; }

  /** A hidden/unfocused/rebuilt trace gets a fresh baseline in the same timestamp domain. */
  reset(frameTime: number) {
    this.elapsed = 0;
    this.lastFrame = frameTime;
    return this.elapsed;
  }
}
