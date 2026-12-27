import { goalMet, type Check } from "./checks";
import { isStage, stages, type Feedback, type PathProject, type Stage } from "./path";

export const FEEDBACK_LIMIT = 1500;

export function hasFeedbackTarget(p: PathProject, target: Feedback["target"]) {
  if (target === "forwarding") return !!p.computerPath.processor?.forwarding;
  return target === "processor" ? !!p.computerPath.processor : !!p.circuits[target];
}

// Feedback is an optional part of the v1 computer journal. Keep one plain-text exchange only.
export function readFeedback(p: PathProject, value: unknown): Feedback {
  const note = value as Partial<Feedback> | null;
  if (
    !note ||
    (!isStage(note.target) && note.target !== "processor" && note.target !== "forwarding") ||
    !hasFeedbackTarget(p, note.target) ||
    typeof note.comment !== "string" ||
    !note.comment.trim() ||
    note.comment.length > FEEDBACK_LIMIT ||
    typeof note.response !== "string" ||
    note.response.length > FEEDBACK_LIMIT
  ) {
    throw Error("feedback");
  }
  return { target: note.target, comment: note.comment, response: note.response };
}

export function addFeedback(p: PathProject, incoming: Feedback): PathProject {
  const note = readFeedback(p, incoming);
  const old = p.computerPath.feedback;
  // Importing the same note twice must not discard a reply already drafted here.
  if (old?.target === note.target && old.comment === note.comment && old.response) return p;
  return { ...p, computerPath: { ...p.computerPath, feedback: note } };
}

export function focusFeedback(p: PathProject, checks: Map<Stage, Check>): PathProject {
  const journal = p.computerPath;
  const target =
    journal.feedback?.target ?? (journal.processor?.forwarding ? "forwarding" : undefined);
  if (!target) return p;
  if (target !== "processor" && target !== "forwarding")
    return {
      ...p,
      computerPath: { ...journal, current: target, inProcessor: false, inForwarding: false },
    };

  // Recheck the submitted wiring and the local activity goals. Neither a note nor a
  // submitted completion flag grants access to the processor on a broken computer.
  const blocked = stages.find((id) => !checks.get(id)?.pass || !goalMet(p, id));
  return {
    ...p,
    computerPath: {
      ...journal,
      current: blocked ?? "computer",
      finished: !blocked,
      inProcessor: !blocked,
      inForwarding: !blocked && target === "forwarding",
    },
  };
}
