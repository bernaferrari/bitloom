import { pristineCpuBoard, withCpuReturns } from "../game/cpuPath";
import { hasGateClue } from "../game/clueCircuit";
import { wiringGuide, returnPath } from "./machineLesson";
import { updateConsole } from "./consoleSession";
import type { Level } from "../game/levels";
import { chipOutlines, buildLevelProject, carryOver, type LevelLayout } from "../game/runner";
import { placeReference, referenceWidth, sketchWidth } from "../game/solutions";
import { editor, loadProject, setView } from "./editor";
import { getProgress, loadStored } from "./storage";
import { isArcLevel } from "../game/blueprintArc";
import { arcStartBoard } from "../game/blueprintGoals";

/**
 * A puzzle starts with its switches and lights just far enough apart for the reference circuit plus a
 * little breathing room, so Fit can stage it: the circuit fills the free board instead of sitting tiny
 * in a sea of paper. Chosen once, when the puzzle is first built; a saved puzzle keeps its own layout.
 * Very wide solutions (a whole datapath) keep the default board.
 */
const MAX_STAGED_GAP = 16;
const MAX_SKETCH_GAP = 130;

function stagedLevelLayout(level: Level): LevelLayout {
  const bare = buildLevelProject(level);
  const sketch = sketchWidth(level, {
    ...bare,
    circuits: { ...bare.circuits, ...chipOutlines(level, bare) },
  });
  // Puzzles with a picture hint get room for it, so the picture lines up with the pins.
  // A phone keeps the narrow board, with switches a finger can hit, and shows the picture below it.
  if (sketch !== null && (typeof innerWidth !== "number" || innerWidth >= 600))
    return { gap: Math.min(MAX_SKETCH_GAP, Math.max(16, sketch + 10)) };
  if (level.frame || level.cpu || level.carry) return {};
  if ([...level.inputs, ...level.outputs].some((io) => (io.bits ?? 1) > 1)) return {};
  const width = referenceWidth(level.id);
  if (width === null || width > 40) return {};
  // By puzzle 3 the parts bar holds your own chips, so the NAND-only reference overstates the room you
  // need: cap it, and the board stays big enough to read (a switch ≥ 110 px on a laptop).
  return { gap: Math.min(MAX_STAGED_GAP, Math.max(6, width + 4)) };
}

export function startLevel(level: Level, machine = false, parents: string[] = []) {
  returnPath.set({ ids: withCpuReturns(level, parents) });
  const current = editor.get();
  const preferredView =
    current.screen === "editor" && current.project.levelId ? current.view : "2d";
  wiringGuide.set({ enabled: false });
  if (machine) updateConsole({ last: level.id });
  const stored = loadStored(`p_level_${level.id}`);
  // Leave three wire runs between the two columns of earned chips. Stored boards keep their layout.
  const layout =
    machine && hasGateClue(level.id)
      ? { gap: level.id === "and" || level.id === "or" ? 25 : 28 }
      : stagedLevelLayout(level);
  const fresh = buildLevelProject(level, layout);
  const inherit =
    stored &&
    level.cpu &&
    level.carry &&
    getProgress()[level.carry] &&
    pristineCpuBoard(stored, fresh);
  if (stored && !inherit) {
    // keep the player's work but refresh unlocked chips
    const circuits = {
      ...fresh.circuits,
      ...Object.fromEntries(
        Object.entries(stored.circuits).filter(([id]) => id === stored.main || !fresh.circuits[id]),
      ),
    };
    loadProject({ ...stored, circuits }, { machine });
  } else {
    const start = level.carry ? carryOver(level, fresh) : fresh;
    // The blueprint arc starts from a board that is already set up: the gates to pack, or your chip lined up with its pins.
    loadProject(
      isArcLevel(level.id)
        ? arcStartBoard(level.id, start, (p) =>
            placeReference(level, p.circuits[p.main]!, p, "full", "n_"),
          )
        : start,
      { machine },
    );
  }
  if (preferredView === "iso" || preferredView === "3d") setView(preferredView);
  editor.set({ levelPanel: true, running: false, bottom: null });
}
