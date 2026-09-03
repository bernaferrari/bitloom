import { workspacePolicyFromMetadata } from "../lib/experience";
import type { AtomicEditorCommand, EditorCommand } from "./document/commands";

export function workspaceAllowsComponentType(
  typeId: string,
  metadata: Readonly<Record<string, string>> | null | undefined,
): boolean {
  const componentTypes = workspacePolicyFromMetadata(metadata).allowedComponentTypes;
  return componentTypes === null || componentTypes.includes(typeId);
}

function atomicCommandAllowed(
  command: AtomicEditorCommand,
  allowed: ReadonlySet<string>,
): boolean {
  if (command.type === "component.place") return allowed.has(command.typeId);
  if (command.type === "component.update" && command.fields.typeId)
    return allowed.has(command.fields.typeId);
  return true;
}

/** Assignment policy is enforced at the mutation seam, not only in the palette. */
export function workspaceCommandAllowed(
  command: EditorCommand,
  metadata: Readonly<Record<string, string>> | null | undefined,
): boolean {
  const componentTypes = workspacePolicyFromMetadata(metadata).allowedComponentTypes;
  if (componentTypes === null) return true;
  const allowed = new Set(componentTypes);
  return command.type === "batch"
    ? command.commands.every((nested) => atomicCommandAllowed(nested, allowed))
    : atomicCommandAllowed(command, allowed);
}
